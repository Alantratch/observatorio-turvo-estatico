import { publicationHold } from '../lib/publication-holds';
import {useState} from 'react';
import {ArrowDownToLine, ArrowRight, Search} from 'lucide-react';
import {filterPublicIndicators, themeDatasets} from '../lib/catalog-guide';
import {downloadIndicatorsCsv, format, formatCollectionDate, formatReference} from '../lib/data';
import type {Dataset} from '../lib/types';
import './data-guide.css';

const repo = 'https://github.com/Alantratch/observatorio-turvo-estatico';
const dataUrl = (file: string) => `${import.meta.env.BASE_URL}data/${file}`;
function publicSourceLink(value: string) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

export function DataCatalog({data}: {data: Dataset}) {
  const [query,setQuery] = useState('');
  const [theme,setTheme] = useState('all');
  const items = filterPublicIndicators(data.indicators,query,theme);
  const grouped = themeDatasets.filter(group => theme === 'all' || group.id === theme);
  return <div className="data-guide">
    <section className="panel" aria-labelledby="catalog-start">
      <h2 id="catalog-start">Encontre um número sobre Turvo</h2>
      <p>Busque um indicador, como matrículas ou empregos, ou escolha um tema. Para séries históricas, tabelas e outros dados, abra a página do tema.</p>
      <div className="catalog-controls">
        <label className="catalog-field">
          <span>O que você procura?</span>
          <span className="search"><Search size={18} aria-hidden="true"/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ex.: matrículas, saúde, CAGED"/></span>
        </label>
        <label className="catalog-field"><span>Tema</span><select value={theme} onChange={e=>setTheme(e.target.value)}>
          <option value="all">Todos os temas</option>
          {themeDatasets.map(group=><option value={group.id} key={group.id}>{group.title}</option>)}
        </select></label>
      </div>
      <p className="catalog-actions" role="status">{items.length===1?'1 indicador encontrado':`${items.length} indicadores encontrados`}.
        {' '}<a href="#about">Como ler os dados</a>
      </p>
      {items.length===0 && <p className="catalog-empty">Nenhum indicador resumido corresponde à busca. Tente outro termo ou consulte as bases temáticas abaixo.</p>}
      {items.length>0 && <div className="catalog-results">{items.map(item=>{
        const group=themeDatasets.find(group=>group.id===item.module);
        const source=publicSourceLink(item.url);
        return <article key={item.id}>
          <span className="catalog-topic">{group?.title ?? 'Indicador municipal'}</span>
          <h3>{item.title}</h3>
          <p className="catalog-value">{item.status==='real'&&item.value!==null
            ? <><strong>{format(item.value,item.unit)}</strong>{item.unit!=='R$'&&<> {item.unit}</>}</>
            : 'Dado indisponível'}</p>
          <p className="catalog-context">Dados de <strong>{item.reference?formatReference(item.reference):'período não informado'}</strong> · {item.agency}</p>
          <details><summary>Fonte, coleta e o que o número mede</summary>
            <p><strong>Fonte:</strong> {source?<a href={source}>{item.source}</a>:item.source}</p>
            <p><strong>Coletado em:</strong> {formatCollectionDate(item.collectedAt)}</p>
            {item.note&&<p>{item.note}</p>}{item.methodology&&item.methodology!==item.note&&<p>{item.methodology}</p>}
            {group&&<a href={`#${group.id}`}>Abrir tema: {group.title}</a>}
          </details>
        </article>;
      })}</div>}
      <div className="catalog-downloads">
        <button type="button" className="download-button" disabled={!items.length} onClick={()=>downloadIndicatorsCsv(items)}>
          <ArrowDownToLine size={15} aria-hidden="true"/> Baixar esta busca em CSV
        </button>
        <a href={dataUrl('indicators.json')} download>Baixar arquivo de indicadores em JSON</a>
      </div>
    </section>
    <section className="panel" aria-labelledby="catalog-bases">
      <h2 id="catalog-bases">Bases por tema</h2>
      <p>Os dados detalhados ficam separados por assunto. Alguns temas não têm um indicador resumido na busca acima.</p>
      <ul className="catalog-themes">{grouped.map(group=>{const hold=publicationHold(group.id);return <li key={group.id}>
        <h3><a href={`#${group.id}`}>{group.title} <ArrowRight size={15} aria-hidden="true"/></a></h3>
        {hold?<><p>Base do Observatório em validação.</p><a href={hold.url}>Consultar {hold.source}</a></>:<><p>{group.description} <strong>Fonte:</strong> {group.source}.</p><a href={dataUrl(group.file)} download>Baixar base de {group.title} (JSON)</a></>}
        {group.id==='agriculture'&&<p><a href={dataUrl('deral-vbp.json')} download>Baixar histórico e detalhamento do VBP SEAB/DERAL (JSON)</a></p>}
      </li>;})}</ul>
    </section>
  </div>;
}

export function DataMethodology() {
  return <div className="data-guide">
    <section className="panel prose" aria-labelledby="guide-reading">
      <h2 id="guide-reading">Como ler os dados do Observatório</h2>
      <p>Reunimos dados de órgãos públicos para ajudar você a entender Turvo/PR. O Observatório é um projeto independente, de código aberto, e não substitui o portal oficial da Prefeitura nem os registros da fonte original.</p>
      <dl className="guide-terms">
        <div><dt>Dados de</dt><dd>É o período a que o número se refere. As matrículas do Censo Escolar de 2025 descrevem aquele ano, mesmo que tenham sido coletadas no ano seguinte.</dd></div>
        <div><dt>Coletado em</dt><dd>É o dia em que o Observatório obteve o dado. A data da coleta não muda o período que o número descreve.</dd></div>
        <div><dt>Última tentativa registrada</dt><dd>Quando a fonte ou o módulo registra uma nova tentativa, mostramos a data disponível. Se a atualização falha, os últimos dados validados podem continuar no ar. Isso não significa que houve uma nova publicação da fonte.</dd></div>
        <div><dt>Indisponível</dt><dd>Não é zero. Pode significar que o dado não foi divulgado, não pôde ser validado ou está protegido para não expor pessoas.</dd></div>
      </dl>
      <a href="#catalog">Voltar ao Catálogo de Dados <ArrowRight size={15} aria-hidden="true"/></a>
    </section>
    <section className="panel prose" aria-labelledby="guide-limits">
      <h2 id="guide-limits">O que dá para concluir</h2>
      <ul>
        <li><strong>Emprego:</strong> o saldo do Novo CAGED é a diferença entre admissões e desligamentos formais no mês. Não é a taxa de desemprego nem uma contagem de pessoas. A RAIS mostra o estoque de vínculos em uma data de referência anual.</li>
        <li><strong>Saúde:</strong> o CNES descreve os estabelecimentos cadastrados. Consulte a unidade para confirmar horário e disponibilidade de atendimento.</li>
        <li><strong>Comparações:</strong> confira se os números medem a mesma coisa, com a mesma unidade e para o mesmo período. Os órgãos divulgam dados em ritmos diferentes.</li>
        <li><strong>Compras públicas:</strong> um valor registrado como contratado não informa, por si só, quanto já foi pago.</li>
      </ul>
      <p>O Observatório publica números agregados nas séries sobre pessoas e não disponibiliza microdados pessoais. Em caso de dúvida ou divergência, consulte a fonte indicada ao lado do número.</p>
    </section>
    <section className="panel" aria-labelledby="guide-sources">
      <h2 id="guide-sources">Fontes e critérios por tema</h2>
      <ul className="catalog-themes">{themeDatasets.map(group=><li key={group.id}>
        <h3><a href={`#${group.id}`}>{group.title}</a></h3>
        <p>{publicationHold(group.id) ? 'Base do Observatório em validação. Consulte a fonte oficial indicada na página do tema.' : `${group.source}. ${group.description}`}</p>
        <a href={`${repo}/blob/main/docs/modulos/${group.method}.md`}>Detalhes técnicos de {group.title} no GitHub</a>
      </li>)}</ul>
      <p><a href={repo}>Consultar código e documentação do Observatório no GitHub</a></p>
    </section>
  </div>;
}
