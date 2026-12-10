import {ArrowRight, ArrowUpRight, GraduationCap, Mountain, Sprout} from 'lucide-react';
import {overviewHighlights} from '../lib/overview';
import {themeGroups, modules} from '../modules/catalog';
import './overview.css';

const highlightIcons = {salto: Mountain, 'erva-mate': Sprout, alfabetizacao: GraduationCap};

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

export function OverviewAnswers() {
  return <>
    <section className="turvo-brief" aria-labelledby="turvo-brief-title">
      <header>
        <h2 id="turvo-brief-title">Turvo em foco</h2>
        <p>Da Serra da Esperança à sala de aula, três fatos que contam a história de Turvo.</p>
      </header>
      <div className="turvo-highlights">
        {overviewHighlights.map(({id, topic, headline, description, reference, href, linkText, sourceName, sourceUrl}) => {
          const featured = id === 'salto';
          const Icon = highlightIcons[id as keyof typeof highlightIcons];
          return <article className={featured ? 'turvo-highlight turvo-highlight-feature' : 'turvo-highlight'} key={id}>
            {featured && <figure className="turvo-salto">
              <img src={`${import.meta.env.BASE_URL}branding/salto-sao-francisco.webp`} width={960} height={720}
                loading="lazy" decoding="async" alt="Salto São Francisco caindo de um paredão cercado de mata"/>
              <figcaption>
                Foto: <a href="https://commons.wikimedia.org/wiki/File:Salto_S%C3%A3o_Francisco_Prudent%C3%B3polis_1.jpg">O Bicho Geográfico</a>
                {' · '}<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
                {' · '}Redimensionada
              </figcaption>
            </figure>}
            <div className="turvo-highlight-copy">
              <p className="turvo-highlight-topic"><Icon size={18} strokeWidth={1.75} aria-hidden="true"/> {topic}</p>
              <h3>{headline}</h3>
              <p className="turvo-highlight-description">{description}</p>
              <p className="turvo-highlight-source">
                {reference && <>{reference} · </>}Fonte: <a href={sourceUrl}>{sourceName}</a>
              </p>
              <a className="turvo-highlight-link" href={href}>{linkText} <ArrowUpRight size={15} aria-hidden="true"/></a>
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
