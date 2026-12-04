import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowRight, MapPin, Menu, X, ExternalLink } from 'lucide-react';
import {modules, navigationGroups, themeGroups, type ModuleId} from './modules/catalog';
import {formatCollectionDate, loadData} from './lib/data';
import type {Dataset} from './lib/types';
import {DataTable, IndicatorCard, SeriesChart} from './components/Indicators';
import {OverviewAnswers} from './components/OverviewAnswers';
import {DataCatalog, DataMethodology} from './components/DataGuide';
const EnvironmentPage = lazy(() => import('./modules/environment/EnvironmentPage'));
const SocialAssistancePage = lazy(() => import('./modules/social/SocialAssistancePage'));
const AgriculturePage = lazy(() => import('./modules/agriculture/AgriculturePage'));
const EconomyPage = lazy(() => import('./modules/economy/EconomyPage'));
const HealthPage = lazy(() => import('./modules/health/HealthPage'));
const EducationPage = lazy(() => import('./modules/education/EducationPage'));
const EmploymentPage = lazy(() => import('./modules/employment/EmploymentPage'));
const PopulationPage = lazy(() => import('./modules/population/PopulationPage'));
const FinancesPage = lazy(() => import('./modules/finances/FinancesPage'));
const ProcurementPage = lazy(() => import('./modules/procurement/ProcurementPage'));
const SecurityPage = lazy(() => import('./modules/security/SecurityPage'));
function route(): ModuleId { const id=location.hash==='#services'?'health':location.hash.slice(1); return modules.some(m=>m[0]===id) ? id as ModuleId : 'overview'; }
const overviewHighlightIds=['population-estimate','gdp','caged-balance','basic-education-enrolments','health-establishments'];
export function App() {
 const [active,setActive]=useState<ModuleId>(route),[data,setData]=useState<Dataset>(),[error,setError]=useState(''),[retry,setRetry]=useState(0),[open,setOpen]=useState(false);
 const menuButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const update=()=>{setActive(route());setOpen(false);};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);
 useEffect(()=>{if(!open)return;document.querySelector<HTMLElement>('.sidebar nav a')?.focus();const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);menuButton.current?.focus();}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[open]);
 useEffect(()=>{const controller=new AbortController(); setError('');setData(undefined);loadData(controller.signal).then(setData).catch(e=>{if(e.name!=='AbortError')setError(e.message);});return()=>controller.abort();},[retry]);
 const current=modules.find(m=>m[0]===active)!;
 const indicators=data?.indicators??[];const shown=indicators.filter(i=>active==='overview'?i.status==='real':i.module===active);
 const overviewHighlights=shown.filter(i=>overviewHighlightIds.includes(i.id)).sort((a,b)=>overviewHighlightIds.indexOf(a.id)-overviewHighlightIds.indexOf(b.id));
 const official=indicators.filter(i=>i.status==='real').length;
 const moduleStatus=data?.moduleStatus?.[active];
 return <div className="app"><a className="skip" href="#content">Pular para o conteúdo</a><aside className={open?'sidebar open':'sidebar'}><a className="brand" href="#overview" aria-label="Observatório de Turvo — Visão Geral"><img className="brand-logo" src={`${import.meta.env.BASE_URL}branding/turvo-logo.png`} alt="Prefeitura Municipal de Turvo" width={160} height={160}/><span>OBSERVATÓRIO MUNICIPAL</span></a><div className="side-label">EXPLORAR O MUNICÍPIO</div><nav aria-label="Módulos do observatório">{navigationGroups.map(group=><div className="nav-group" key={group.title}><h2 className="nav-group-title">{group.title}</h2>{group.modules.map(id=>{const index=modules.findIndex(([moduleId])=>moduleId===id);const label=modules[index][1];return <a href={`#${id}`} key={id} className={active===id?'selected':''} onClick={()=>{if(open){setOpen(false);menuButton.current?.focus();}}} aria-current={active===id?'page':undefined}><span className="nav-number">{String(index+1).padStart(2,'0')}</span>{label}{active===id&&<ArrowRight size={15}/>}</a>;})}</div>)}</nav><div className="side-foot"><span className="dot"/> Dados públicos, conhecimento aberto<p>Projeto independente · Código aberto<br/>Município IBGE 4127965</p></div></aside>{open&&<button className="overlay" aria-label="Fechar menu" onClick={()=>{setOpen(false);menuButton.current?.focus();}}/>}<div className="main"><header className="topbar"><button ref={menuButton} className="menu-button" onClick={()=>setOpen(!open)} aria-label={open?'Fechar navegação':'Abrir navegação'} aria-expanded={open}>{open?<X/>:<Menu/>}</button><span><MapPin size={15}/> Turvo, Paraná <span className="desktop">/ Região de Guarapuava</span></span><a href={`${import.meta.env.BASE_URL}data/indicators.json`} download><ArrowDownToLine size={15}/> Baixar dados</a></header><main id="content"><div className="breadcrumb">Observatório Municipal <span>/</span> {current[1]}</div><section className="page-title"><div><span className="eyebrow">TERRITÓRIO EM NÚMEROS</span><h1>{current[1]}</h1><p>{current[2]}. Informação aberta para entender e acompanhar Turvo.</p>{moduleStatus&&active!=='overview'&&active!=='catalog'&&active!=='about'&&<p className="module-status" role="status">{moduleStatus.status==='available'?<>Dados disponíveis · última coleta validada: {typeof moduleStatus.lastCollectedAt==='string'?formatCollectionDate(moduleStatus.lastCollectedAt):'data não disponível'}.{moduleStatus.lastAttemptedAt&&<> Última tentativa registrada: {formatCollectionDate(moduleStatus.lastAttemptedAt)}.</>}{moduleStatus.collectionFailed?' Uma coleta recente falhou; exibimos os últimos dados validados.':''}</>:'Em construção · ainda não há uma coleta validada para esta área.'}</p>}</div><span className="location-pill"><MapPin size={15}/> Turvo / PR</span></section>{error?<section className="panel" role="alert"><h2>Os dados não carregaram</h2><p>{error}</p><button onClick={()=>setRetry(x=>x+1)}>Tentar novamente</button></section>:!data?<div role="status" className="loading">Carregando indicadores…<div className="skeleton"/></div>:<>
 {active==='overview'&&<OverviewAnswers data={data}/>}
 {active==='overview'&&<div className="section-title"><h2>Indicadores em destaque</h2><span>{overviewHighlights.length} destaques · {official} indicadores oficiais no catálogo</span></div>}
 {active==='overview'&&<><div className="cards">{overviewHighlights.map(i=><IndicatorCard key={i.id} item={i}/>)}</div><section className="overview-themes" aria-labelledby="overview-themes-title"><div className="section-title"><h2 id="overview-themes-title">Explore por tema</h2><a href="#catalog">Ver catálogo completo <ArrowRight size={15}/></a></div><div className="theme-groups">{themeGroups.map(theme=><section className="theme-group" key={theme.title}><h3>{theme.title}</h3><div>{theme.modules.map(id=>{const item=modules.find(([moduleId])=>moduleId===id)!;return <a className="theme-link" href={`#${id}`} key={id}>{item[1]}<ArrowRight size={15}/></a>;})}</div></section>)}</div></section><div className="chart-grid">{overviewHighlights.filter(i=>i.series.length>1).slice(0,2).map(i=><SeriesChart key={i.id} item={i}/>)}</div>{overviewHighlights.length>0&&<section className="panel"><h2>Dados e referências dos destaques</h2><DataTable items={overviewHighlights}/></section>}<section className="panel next"><div><span className="eyebrow">EVOLUÇÃO DO MÓDULO</span><h2>Um observatório em construção</h2><p>Explore as áreas temáticas. Cada indicador mantém sua fonte e referência temporal oficial.</p></div><a href="#about">Conheça a metodologia <ArrowRight size={16}/></a></section></>}
 {active==='finance'&&<Suspense fallback={<div role="status">Carregando Finanças Públicas…</div>}><FinancesPage/></Suspense>}
 {active==='procurement'&&<Suspense fallback={<div role="status">Carregando Contratações Públicas…</div>}><ProcurementPage/></Suspense>}
 {active==='security'&&<Suspense fallback={<div role="status">Carregando Segurança Pública…</div>}><SecurityPage/></Suspense>}
 {active==='environment'&&<Suspense fallback={<div role="status">Carregando Meio Ambiente…</div>}><EnvironmentPage/></Suspense>}
 {active==='social'&&<Suspense fallback={<div role="status">Carregando Assistência Social…</div>}><SocialAssistancePage/></Suspense>}
 {active==='agriculture'&&<Suspense fallback={<div role="status">Carregando Agropecuária…</div>}><AgriculturePage/></Suspense>}
 {active==='health'&&<Suspense fallback={<div role="status">Carregando Saúde…</div>}><HealthPage/></Suspense>}
 {active==='education'&&<Suspense fallback={<div role="status">Carregando Educação…</div>}><EducationPage/></Suspense>}
 {active==='employment'&&<Suspense fallback={<div role="status">Carregando Trabalho e Emprego…</div>}><EmploymentPage/></Suspense>}
 {active==='economy'&&<Suspense fallback={<div role="status">Carregando módulo Economia…</div>}><EconomyPage/></Suspense>}
 {active==='population'&&<Suspense fallback={<div role="status">Carregando módulo População…</div>}><PopulationPage/></Suspense>}
 {active==='catalog'&&<DataCatalog data={data}/>}
 {active==='about'&&<DataMethodology/>}
 {data.collection.failures.length>0&&<div className="notice">Última tentativa com falhas em {data.collection.failures.length} consulta(s). Os últimos dados disponíveis foram preservados. Consulte o relatório no catálogo JSON.</div>}
 </>}<footer><span>Observatório de Turvo / PR <b>·</b> Informação pública, acesso livre.</span><a href="#about">Fontes e metodologia <ArrowUpIcon/></a></footer></main></div></div>;
}
function ArrowUpIcon(){return <ExternalLink size={13}/>;}
