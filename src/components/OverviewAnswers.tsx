import {ArrowRight, ArrowUpRight, BriefcaseBusiness, GraduationCap, HeartPulse} from 'lucide-react';
import {formatCollectionDate, formatReference} from '../lib/data';
import {overviewAnswers} from '../lib/overview';
import {themeGroups, modules} from '../modules/catalog';
import type {Dataset} from '../lib/types';
import './overview.css';

const icons = [BriefcaseBusiness, GraduationCap, HeartPulse];
const measures = ['saldo de vínculos formais', 'matrículas na educação básica', 'estabelecimentos de saúde ativos'];
const number = new Intl.NumberFormat('pt-BR');

export function OverviewIntro() {
  return <header className="turvo-intro" aria-labelledby="turvo-home-title">
    <div className="turvo-intro-copy">
      <p className="turvo-kicker"><span/> Observatório municipal de Turvo · PR</p>
      <h1 id="turvo-home-title">Turvo em números<span>.</span></h1>
      <p className="turvo-intro-lead">Dados públicos para entender o município: do trabalho e da educação às contas públicas e ao meio ambiente.</p>
      <div className="turvo-intro-links">
        <a className="turvo-primary" href="#catalog">Explorar os dados <ArrowRight size={17} aria-hidden="true"/></a>
        <a className="turvo-secondary" href="#about">Como ler os números <ArrowUpRight size={15} aria-hidden="true"/></a>
      </div>
    </div>
    <figure className="turvo-boundary">
      <img src={`${import.meta.env.BASE_URL}branding/turvo-territorio.svg`} width={320} height={224} alt=""/>
      <figcaption><span>Limite municipal · IBGE</span><span>4127965</span></figcaption>
    </figure>
  </header>;
}

export function OverviewAnswers({data}: {data: Dataset}) {
  return <>
    <section className="turvo-brief" aria-labelledby="turvo-brief-title">
      <header>
        <h2 id="turvo-brief-title">Turvo em foco</h2>
        <p>Três indicadores, cada um com seu próprio período de referência.</p>
      </header>
      <div className="turvo-metrics">
        {overviewAnswers(data).map(({topic, answer, href, linkText, indicator, status}, index) => {
          const Icon = icons[index];
          const value = indicator?.value;
          const metric = value == null ? null : `${index===0 && value>0?'+':''}${number.format(value)}`;
          return <article className="turvo-metric" key={href}>
            <h3><Icon size={19} strokeWidth={1.75} aria-hidden="true"/> {topic}</h3>
            {metric===null?<p className="turvo-no-metric">{answer}</p>:<>
              <strong className="turvo-metric-value">{metric}</strong>
              <p className="turvo-metric-measure">{measures[index]}</p>
            </>}
            {indicator&&<p className="turvo-metric-period">Dados de <strong>{formatReference(indicator.reference)}</strong></p>}
            {status?.collectionFailed&&<p className="turvo-metric-notice">A última coleta registrada teve falhas. Exibimos o último dado validado quando disponível.</p>}
            <div className="turvo-metric-actions">
              <a href={href}>{linkText} <ArrowUpRight size={15} aria-hidden="true"/></a>
              {(indicator||status?.lastAttemptedAt)&&<details>
                <summary>Fonte e datas</summary>
                {indicator&&<p>{indicator.agency}<br/>Coletados em {formatCollectionDate(indicator.collectedAt)}</p>}
                {status?.lastAttemptedAt&&<p>Tentativa registrada: {formatCollectionDate(status.lastAttemptedAt)}</p>}
              </details>}
            </div>
          </article>;
        })}
      </div>
    </section>
    <section className="turvo-explore" aria-labelledby="turvo-explore-title">
      <header>
        <h2 id="turvo-explore-title">Explore por assunto</h2>
        <p>Abra um tema para ver os indicadores, as séries históricas e as fontes disponíveis.</p>
      </header>
      <div className="turvo-themes">
        {themeGroups.filter(group=>group.title!=='Dados e metodologia').map(group=><div className="turvo-theme" key={group.title}>
          <h3>{group.title}</h3>
          <ul>{group.modules.map(id=><li key={id}><a href={`#${id}`}>
            {modules.find(([moduleId])=>moduleId===id)?.[1]} <ArrowUpRight size={14} aria-hidden="true"/>
          </a></li>)}</ul>
        </div>)}
      </div>
    </section>
  </>;
}
