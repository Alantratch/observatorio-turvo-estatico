"""Download and validate SEAB/DERAL municipal VBP workbooks."""
import copy
import io
import math
import re
import shutil
import tempfile
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import Request, urlopen

from openpyxl import load_workbook

from scripts.common import atomic_write, read

ROOT = Path(__file__).resolve().parents[2]
PAGE_URL = 'https://www.agricultura.pr.gov.br/vbp'
CODE = '4127965'
START_YEAR = 2020
HEADERS = ('Código Município', 'Município', 'Código Cultura', 'Cultura', 'Unidade', 'Área (ha)',
           'Rebanho Estático', 'Abate / Comercialização', 'Peso', 'Produção', 'VBP')


class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.active = False; self.href = ''; self.label = ''; self.items = []

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            self.active = True; self.href = dict(attrs).get('href', ''); self.label = ''

    def handle_data(self, data):
        if self.active: self.label += data

    def handle_endtag(self, tag):
        if tag == 'a' and self.active:
            self.items.append((self.label.strip(), self.href)); self.active = False


def fetch(url):
    request = Request(url, headers={'User-Agent': 'ObservatorioMunicipalTurvo/1.0 (dados publicos)'})
    with urlopen(request, timeout=60) as response:
        return response.read()


def discover():
    parser = Links(); parser.feed(fetch(PAGE_URL).decode('utf-8', 'replace'))
    files = {}
    for label, href in parser.items:
        match = re.search(r'\b(20\d{2})\b', label)
        if match and '.xlsx' in href.lower() and re.search(r'VBP\s*20\d{2}', label, re.I):
            files[int(match.group(1))] = urljoin(PAGE_URL, href)
    if not files or max(files) < START_YEAR:
        raise ValueError('Página oficial não apresentou arquivos VBP reconhecíveis.')
    return files


def parse_workbook(content, year, url):
    book = load_workbook(io.BytesIO(content), read_only=True, data_only=True)
    sheet = next((s for s in book.worksheets if str(s.cell(1, 1).value or '').startswith(f'Valor Bruto da Produção {year}: dados definitivos')), None)
    if sheet is None:
        raise ValueError(f'Arquivo VBP {year} não declara dados definitivos.')
    rows = sheet.iter_rows(values_only=True)
    title = next(rows, None); raw_header = next(rows, None)
    header = [str(v or '').strip().replace('\n', '') for v in (raw_header or ())]
    indexes = {name: index for index, name in enumerate(header)}
    if not all(name in indexes for name in HEADERS):
        raise ValueError(f'Cabeçalho inesperado no VBP {year}: {header}')
    municipal = {}; products = {}; turvo_count = 0
    for row in rows:
        if not row or row[indexes['Código Município']] is None or row[indexes['VBP']] is None: continue
        raw_code = row[indexes['Código Município']]
        code = str(int(raw_code)) if isinstance(raw_code, (int, float)) else str(raw_code).strip()
        name = str(row[indexes['Município']] or '').strip()
        amount = float(row[indexes['VBP']])
        if not math.isfinite(amount) or amount < 0: raise ValueError(f'VBP {year}: valor monetário inválido.')
        municipal[code] = municipal.get(code, 0.0) + amount
        if code == CODE:
            turvo_count += 1
            culture_code = str(row[indexes['Código Cultura']]).strip() if row[indexes['Código Cultura']] is not None else ''
            culture = str(row[indexes['Cultura']] or '').strip()
            key = (culture_code, culture)
            group = str(row[indexes['Grupo']] or '') if 'Grupo' in indexes else ''
            item = products.setdefault(key, {'cultureCode': culture_code, 'name': culture, 'unit': str(row[indexes['Unidade']] or ''), 'areaHa': None, 'production': None, 'vbp': 0.0, 'group': group})
            for column, target in (('Área (ha)', 'areaHa'), ('Produção', 'production')):
                value = row[indexes[column]]
                if value is not None: item[target] = (item[target] or 0.0) + float(value)
            item['vbp'] += amount
        elif name.casefold() == 'turvo':
            # Name is a secondary consistency check, never used as the territorial key.
            continue
    if not turvo_count or CODE not in municipal: raise ValueError(f'VBP {year}: Turvo (4127965) ausente.')
    total = municipal[CODE]
    if not math.isclose(sum(p['vbp'] for p in products.values()), total, rel_tol=0, abs_tol=0.02):
        raise ValueError(f'VBP {year}: soma de produtos não confere com o total de Turvo.')
    state_total = sum(municipal.values())
    ordered = sorted(municipal.items(), key=lambda entry: (-entry[1], entry[0]))
    rank = next((index for index, (code, _) in enumerate(ordered, 1) if code == CODE), None)
    if not rank or not math.isfinite(state_total) or state_total <= total:
        raise ValueError(f'VBP {year}: total estadual ou classificação inválida.')
    # Newer workbooks include a separate official ranking. Compare when present.
    ranking = next((s for s in book.worksheets if 'ranking' in s.title.casefold()), None)
    if ranking:
        official = next((r for r in ranking.iter_rows(min_row=3, values_only=True) if str(r[1] or '').strip().casefold() == 'turvo'), None)
        if not official or not math.isclose(float(official[2]), total, rel_tol=0, abs_tol=0.02) or int(official[0]) != rank:
            raise ValueError(f'VBP {year}: total/rank não confere com a aba oficial de ranking.')
    for item in products.values(): item['sharePercent'] = item['vbp'] / total * 100
    products = sorted(products.values(), key=lambda p: (-p['vbp'], p['name']))
    return {'year': year, 'turvo': total, 'parana': state_total, 'rank': rank, 'municipalityCount': len(municipal),
            'productCount': len(products), 'url': url, 'publication': f'Arquivo definitivo VBP {year}', 'products': products}


def validate(data):
    if data.get('schemaVersion') != 1 or data.get('municipalityCode') != CODE or not data.get('series'):
        raise ValueError('Schema ou município DERAL inválido.')
    years = [int(x['year']) for x in data['series']]
    if years != sorted(set(years)): raise ValueError('Anos DERAL duplicados ou fora de ordem.')
    for entry in data['series']:
        if entry['turvo'] <= 0 or entry['parana'] <= entry['turvo'] or not entry['url'].startswith('https://'):
            raise ValueError('Totais ou proveniência DERAL inválidos.')
    latest = data['series'][-1]
    if not latest['products'] or not math.isclose(sum(p['vbp'] for p in latest['products']), latest['turvo'], rel_tol=0, abs_tol=.02):
        raise ValueError('Detalhamento de produtos não fecha com o VBP municipal.')
    for product in latest['products']:
        if not product['name'] or not product['cultureCode'] or not product['unit'] or product['vbp'] < 0 or not math.isclose(product['sharePercent'], product['vbp'] / latest['turvo'] * 100, abs_tol=1e-10):
            raise ValueError('Produto DERAL sem classificação, unidade ou valor coerente.')
    return data


def update_catalog(data, directory):
    catalog_path = Path(directory) / 'indicators.json'; catalog = read(catalog_path, None)
    if not catalog: return
    latest = data['series'][-1]
    catalog['indicators'] = [i for i in catalog['indicators'] if i['id'] != 'agriculture-deral-vbp']
    catalog['indicators'].append({'id': 'agriculture-deral-vbp', 'module': 'agriculture',
        'title': 'Valor Bruto da Produção agropecuária · SEAB/DERAL', 'value': latest['turvo'], 'unit': 'R$',
        'source': 'SEAB/DERAL · VBP definitivo', 'agency': 'SEAB/DERAL', 'reference': str(latest['year']),
        'url': latest['url'], 'collectedAt': data['collectedAt'], 'municipalityCode': CODE, 'status': 'real',
        'series': [{'period': str(p['year']), 'value': p['turvo']} for p in data['series']],
        'note': 'Valor nominal. Metodologia e cobertura próprias do DERAL; não equivale à PAM, ao VAB ou ao PIB.'})
    catalog['indicators'].sort(key=lambda i: (i['module'], i['id'])); atomic_write(Path(directory) / 'indicators.json', catalog)


def update(directory=None, offline=False):
    directory = Path(directory or ROOT / 'public/data')
    path = directory / 'deral-vbp.json'; previous = read(path, None)
    if offline:
        if previous is None: raise ValueError('Snapshot DERAL ainda não disponível.')
        return validate(previous)
    now = datetime.now(timezone.utc).isoformat()
    try:
        files = discover(); series = []
        for year in sorted(y for y in files if y >= START_YEAR):
            series.append(parse_workbook(fetch(files[year]), year, files[year]))
        data = validate({'schemaVersion': 1, 'municipalityCode': CODE, 'municipality': 'Turvo', 'state': 'PR',
                         'sourceUrl': PAGE_URL, 'collectedAt': now, 'series': series,
                         'methodology': 'Valores anuais nominais da SEAB/DERAL. O total municipal é a soma das linhas de produto; Paraná é a soma dos municípios listados na mesma planilha. Não somar ao valor da PAM, PPM, PEVS, VAB ou PIB.'})
        if previous:
            comparable = copy.deepcopy(data); old = copy.deepcopy(previous)
            comparable.pop('collectedAt', None); old.pop('collectedAt', None)
            if comparable == old:
                data['collectedAt'] = previous['collectedAt']
                print('DERAL VBP: arquivos verificados; nenhuma alteração.')
                return previous
        with tempfile.TemporaryDirectory(prefix='turvo-deral-vbp-') as temporary:
            stage = Path(temporary)
            if (directory / 'indicators.json').exists(): shutil.copyfile(directory / 'indicators.json', stage / 'indicators.json')
            atomic_write(stage / 'deral-vbp.json', data)
            update_catalog(data, stage)
            from scripts.modules.health import publish
            publish(stage, directory)
        latest = data['series'][-1]
        print(f'DERAL VBP: {latest["year"]}, {latest["productCount"]} produtos, total Turvo R$ {latest["turvo"]:,.2f}.')
        return data
    except Exception as exc:
        if previous is None: raise
        validate(previous)
        print(f'FALHA DERAL VBP: último snapshot definitivo preservado: {type(exc).__name__}: {exc}')
        raise
