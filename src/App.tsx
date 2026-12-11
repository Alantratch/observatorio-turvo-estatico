import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { ArrowDownToLine, ArrowRight, MapPin, Menu, X, ExternalLink } from 'lucide-react';
import {modules, navigationGroups, type ModuleId} from './modules/catalog';
import {formatCollectionDate, loadData} from './lib/data';
import type {Dataset} from './lib/types';
import {OverviewAnswers, OverviewIntro} from './components/OverviewAnswers';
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
export function App() {
 const [active,setActive]=useState<ModuleId>(route),[data,setData]=useState<Dataset>(),[error,setError]=useState(''),[retry,setRetry]=useState(0),[open,setOpen]=useState(false);
 const menuButton=useRef<HTMLButtonElement>(null);
 const closeButton=useRef<HTMLButtonElement>(null);
 const sideMenu=useRef<HTMLElement>(null);
 const mainContent=useRef<HTMLElement>(null);
 const menuWasOpen=useRef(false);
 const isPlainClick=(event:MouseEvent<HTMLAnchorElement>)=>
  event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey;
 const jumpToContent=(event:MouseEvent<HTMLAnchorElement>)=>{
  if(!isPlainClick(event))return;
  event.preventDefault();
  mainContent.current?.focus({preventScroll:true});
  mainContent.current?.scrollIntoView({block:'start',behavior:'instant'});
 };
 const handleMenuKeys=(event:KeyboardEvent<HTMLElement>)=>{
  if(!open)return;
  if(event.key==='Escape'){
   event.preventDefault();
   event.stopPropagation();
   setOpen(false);
   return;
  }
  if(event.key!=='Tab')return;
  const lastLink=sideMenu.current?.querySelector<HTMLAnchorElement>('nav .nav-group:last-child a:last-child');
  const first=closeButton.current;
  if(event.shiftKey&&event.target===first&&lastLink){
   event.preventDefault();
   lastLink.focus();
  }else if(!event.shiftKey&&event.target===lastLink&&first){
   event.preventDefault();
   first.focus();
  }
 };
 const navigateFromMenu=(event:MouseEvent<HTMLAnchorElement>)=>{
  if(!open||!isPlainClick(event))return;
  // Native fragment navigation can reset focus after we close the drawer.
  event.preventDefault();
  const hash=event.currentTarget.hash;
  if(location.hash!==hash)window.history.pushState(null,'',hash);
  setActive(route());
  setOpen(false);
 };
 useEffect(()=>{const update=()=>{setActive(route());setOpen(false);};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);
 useLayoutEffect(()=>{
  if(open){
   closeButton.current?.focus();
  }else if(menuWasOpen.current){
   const trigger=menuButton.current;
   const target=trigger?.getClientRects().length?trigger:sideMenu.current?.querySelector<HTMLElement>('.brand');
   target?.focus({preventScroll:true});
  }
  menuWasOpen.current=open;
 },[open]);
 useEffect(()=>{
  const mobile=window.matchMedia('(max-width: 760px)');
  const syncSize=()=>{if(!mobile.matches)setOpen(false);};
  mobile.addEventListener('change',syncSize);
  return()=>mobile.removeEventListener('change',syncSize);
 },[]);
 useEffect(()=>{const controller=new AbortController(); setError('');setData(undefined);loadData(controller.signal).then(setData).catch(e=>{if(e.name!=='AbortError')setError(e.message);});return()=>controller.abort();},[retry]);
 const current=modules.find(m=>m[0]===active)!;
 const moduleStatus=data?.moduleStatus?.[active];
 return <div className="app"><a className="skip" href="#content" onClick={jumpToContent} inert={open||undefined}>Pular para o conteúdo</a><aside ref={sideMenu} id="module-sidebar" className={open?'sidebar open':'sidebar'} role={open?'dialog':undefined} aria-modal={open||undefined} aria-label={open?'Navegação do Observatório':undefined} onKeyDown={handleMenuKeys}>{open&&<button type="button" ref={closeButton} className="drawer-close" aria-label="Fechar navegação" onClick={()=>setOpen(false)}><X aria-hidden="true" size={20}/></button>}<a className="brand" href="#overview" onClick={navigateFromMenu}><img className="brand-logo" src={`${import.meta.env.BASE_URL}branding/turvo-brand-160.png`} alt="" width={160} height={160}/><span>OBSERVATÓRIO MUNICIPAL<strong className="brand-territory">Turvo / PR</strong></span></a><div className="side-label">EXPLORAR O MUNICÍPIO</div><nav aria-label="Módulos do observatório">{navigationGroups.map(group=><div className="nav-group" key={group.title}><h2 className="nav-group-title">{group.title}</h2>{group.modules.map(id=>{const index=modules.findIndex(([moduleId])=>moduleId===id);const label=modules[index][1];return <a href={`#${id}`} key={id} className={active===id?'selected':''} onClick={navigateFromMenu} aria-current={active===id?'page':undefined}><span className="nav-number">{String(index+1).padStart(2,'0')}</span>{label}{active===id&&<ArrowRight size={15}/>}</a>;})}</div>)}</nav><div className="side-foot"><span className="dot"/> Dados públicos, conhecimento aberto<p>Projeto independente · Código aberto<br/>Município IBGE 4127965</p></div></aside>{open&&<button type="button" className="overlay" tabIndex={-1} aria-hidden="true" onClick={()=>setOpen(false)}/>}<div className="main" inert={open||undefined}><header className="topbar"><button ref={menuButton} className="menu-button" onClick={()=>setOpen(!open)} aria-label={open?'Fechar navegação':'Abrir navegação'} aria-expanded={open} aria-controls="module-sidebar">{open?<X/>:<Menu/>}</button><span><MapPin size={15}/> <strong className="topbar-city">Turvo, Paraná</strong> <span className="desktop">/ Região de Guarapuava</span></span><a href={`${import.meta.env.BASE_URL}data/indicators.json`} download><ArrowDownToLine size={15}/> Baixar dados</a></header><main ref={mainContent} id="content" tabIndex={-1}>{active==='overview'?<OverviewIntro/>:<><div className="breadcrumb">Observatório Municipal <span>/</span> {current[1]}</div><section className="page-title"><div><span className="eyebrow">TERRITÓRIO EM NÚMEROS</span><h1>{current[1]}</h1><p>{current[2]}. Informação aberta para entender e acompanhar Turvo.</p>{moduleStatus&&active!=='catalog'&&active!=='about'&&!(active==='economy'&&moduleStatus.collectionFailed)&&<p className="module-status" role="status">{moduleStatus.status==='available'?<>Última coleta validada: {typeof moduleStatus.lastCollectedAt==='string'?formatCollectionDate(moduleStatus.lastCollectedAt):'data não disponível'}.{moduleStatus.lastAttemptedAt&&<> Última tentativa registrada: {formatCollectionDate(moduleStatus.lastAttemptedAt)}.</>}{moduleStatus.collectionFailed&&active!=='economy'?' Atualização incompleta: confira os dados validados.':''}</>:'Em construção · ainda não há uma coleta validada para esta área.'}</p>}</div><span className="location-pill"><MapPin size={15}/> Turvo / PR</span></section></>}{error?<section className="panel" role="alert"><h2>Os dados não carregaram</h2><p>{error}</p><button onClick={()=>setRetry(x=>x+1)}>Tentar novamente</button></section>:!data?<div role="status" className="loading">Carregando indicadores…<div className="skeleton"/></div>:<>
 {active==='overview'&&<OverviewAnswers/>}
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
