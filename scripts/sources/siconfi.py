"""Coletor SICONFI (Tesouro Nacional / Dados Abertos) para Finanças Públicas Municipais.

Consulta a API de Dados Abertos do Tesouro Nacional (DCA - Declaração de Contas Anuais):
- DCA-Anexo I-C: Receitas Orçamentárias Realizadas (Correntes, Tributárias, Transferências, Capital).
- DCA-Anexo I-D: Despesas Orçamentárias por Natureza Econômica (Pessoal, Custeio/Correntes, Investimentos).
- DCA-Anexo I-E: Despesas Liquidadas por Função de Governo (Saúde, Educação, Urbanismo, Administração, etc.).
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote
from urllib.error import URLError
from urllib.request import Request, urlopen

BASE_URL = 'https://apidatalake.tesouro.gov.br/ords/siconfi/tt'
UA = 'ObservatorioTurvo/0.4 (municipal finances statistics; public data)'
TURVO_CODE = '4127965'
PEERS = {
    '4127965': 'Turvo',
    '4109401': 'Guarapuava',
    '4113254': 'Laranjal',
    '4119608': 'Pitanga',
}
YEARS = [2021, 2022, 2023, 2024]


def fetch_dca_anexo(an_exercicio: int, id_ente: str, no_anexo: str, timeout: int = 20) -> list[dict]:
    url = f'{BASE_URL}/dca?an_exercicio={an_exercicio}&id_ente={id_ente}&no_anexo={quote(no_anexo)}'
    req = Request(url, headers={'User-Agent': UA, 'Accept': 'application/json'})
    with urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            raise URLError(f'SICONFI retornou HTTP {resp.status}')
        data = json.loads(resp.read().decode('utf-8'))
        return data.get('items', [])


def extract_finances_data(ente_code: str = TURVO_CODE, years: list[int] | None = None) -> dict:
    if years is None:
        years = YEARS

    series_receitas_totais = []
    series_receitas_correntes = []
    series_receitas_capital = []
    series_despesas_totais = []
    series_pessoal = []
    series_investimentos = []
    funcoes_por_ano = {}

    for year in sorted(years):
        anexo_c = fetch_dca_anexo(year, ente_code, 'DCA-Anexo I-C')
        anexo_d = fetch_dca_anexo(year, ente_code, 'DCA-Anexo I-D')
        anexo_e = fetch_dca_anexo(year, ente_code, 'DCA-Anexo I-E')

        # Receitas
        for item in anexo_c:
            coluna = item.get('coluna')
            conta = item.get('conta', '')
            valor = float(item.get('valor') or 0.0)
            if coluna == 'Receitas Brutas Realizadas':
                if 'TOTAL DAS RECEITAS' in conta:
                    series_receitas_totais.append({'period': str(year), 'value': valor})
                elif '1.0.0.0.00.0.0 - Receitas Correntes' in conta:
                    series_receitas_correntes.append({'period': str(year), 'value': valor})
                elif '2.0.0.0.00.0.0 - Receitas de Capital' in conta:
                    series_receitas_capital.append({'period': str(year), 'value': valor})

        # Despesas por Natureza Econômica
        for item in anexo_d:
            coluna = item.get('coluna')
            conta = item.get('conta', '')
            valor = float(item.get('valor') or 0.0)
            if coluna == 'Despesas Liquidadas':
                if conta == 'Total Geral da Despesa':
                    series_despesas_totais.append({'period': str(year), 'value': valor})
                elif '3.1.00.00.00' in conta and 'Pessoal e Encargos' in conta:
                    series_pessoal.append({'period': str(year), 'value': valor})
                elif '4.4.00.00.00' in conta and 'Investimentos' in conta:
                    series_investimentos.append({'period': str(year), 'value': valor})

        # Despesas por Função
        funcoes = {}
        for item in anexo_e:
            if item.get('coluna') == 'Despesas Liquidadas':
                conta = item.get('conta', '')
                if len(conta) > 4 and conta[:2].isdigit() and conta[2:5] == ' - ':
                    nome = conta[5:].strip()
                    funcoes[nome] = float(item.get('valor') or 0.0)
        if funcoes:
            funcoes_por_ano[str(year)] = funcoes

    latest_year = str(max(years))
    latest_rec = next((x['value'] for x in series_receitas_totais if x['period'] == latest_year), None)
    latest_desp = next((x['value'] for x in series_despesas_totais if x['period'] == latest_year), None)
    latest_pessoal = next((x['value'] for x in series_pessoal if x['period'] == latest_year), None)
    latest_invest = next((x['value'] for x in series_investimentos if x['period'] == latest_year), None)

    indice_pessoal = round((latest_pessoal / latest_rec * 100), 2) if (latest_pessoal and latest_rec) else None
    indice_invest = round((latest_invest / latest_rec * 100), 2) if (latest_invest and latest_rec) else None

    return {
        'municipalityCode': ente_code,
        'latestYear': latest_year,
        'summary': {
            'receitasRealizadas': latest_rec,
            'despesasLiquidadas': latest_desp,
            'despesasPessoal': latest_pessoal,
            'investimentos': latest_invest,
            'indicePessoalReceitaPct': indice_pessoal,
            'indiceInvestimentoReceitaPct': indice_invest,
        },
        'series': {
            'receitasTotais': series_receitas_totais,
            'receitasCorrentes': series_receitas_correntes,
            'receitasCapital': series_receitas_capital,
            'despesasTotais': series_despesas_totais,
            'despesasPessoal': series_pessoal,
            'investimentos': series_investimentos,
        },
        'funcoesPorAno': funcoes_por_ano,
    }


def fetch_peers_finances(year: int = 2024) -> dict[str, dict]:
    comparison = {}
    for code, name in PEERS.items():
        try:
            anexo_c = fetch_dca_anexo(year, code, 'DCA-Anexo I-C')
            anexo_d = fetch_dca_anexo(year, code, 'DCA-Anexo I-D')
            rec = next((float(x['valor']) for x in anexo_c if x.get('coluna') == 'Receitas Brutas Realizadas' and 'TOTAL DAS RECEITAS' in x.get('conta', '')), None)
            desp = next((float(x['valor']) for x in anexo_d if x.get('coluna') == 'Despesas Liquidadas' and x.get('conta') == 'Total Geral da Despesa'), None)
            pessoal = next((float(x['valor']) for x in anexo_d if x.get('coluna') == 'Despesas Liquidadas' and '3.1.00.00.00' in x.get('conta', '') and 'Pessoal e Encargos' in x.get('conta', '')), None)
            invest = next((float(x['valor']) for x in anexo_d if x.get('coluna') == 'Despesas Liquidadas' and '4.4.00.00.00' in x.get('conta', '') and 'Investimentos' in x.get('conta', '')), None)
            comparison[code] = {
                'name': name,
                'year': str(year),
                'receitas': rec,
                'despesas': desp,
                'pessoal': pessoal,
                'investimentos': invest,
                'indicePessoalPct': round(pessoal / rec * 100, 2) if (pessoal and rec) else None,
                'indiceInvestimentoPct': round(invest / rec * 100, 2) if (invest and rec) else None,
            }
        except Exception as e:
            comparison[code] = {'name': name, 'error': str(e)}
    return comparison
