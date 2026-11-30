import type { Dataset, Indicator } from './types';
export async function loadData(signal?: AbortSignal): Promise<Dataset> {
 const [response, statusResponse] = await Promise.all([
  fetch(`${import.meta.env.BASE_URL}data/indicators.json`, {signal}),
  fetch(`${import.meta.env.BASE_URL}data/module-status.json`, {signal}).catch(() => null),
 ]);
 if (!response.ok) throw new Error('Não foi possível carregar o catálogo local.');
 const data = await response.json() as Dataset;
 if(data.schemaVersion !== 1 || !Array.isArray(data.indicators)) throw new Error('Formato de dados incompatível.');
 if (statusResponse?.ok) {
  try {
   const status = await statusResponse.json();
   if (status?.schemaVersion === 1 && status.modules && typeof status.modules === 'object') data.moduleStatus = status.modules;
  } catch { /* Metadados opcionais não podem impedir o carregamento do catálogo. */ }
 }
 return data;
}
export const format = (value: number | null, unit: string) => value === null ? '—' : new Intl.NumberFormat('pt-BR', {maximumFractionDigits: unit === 'pessoas' ? 0 : 2, ...(unit === 'R$' ? {style:'currency',currency:'BRL'} : {})}).format(value);
const months=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
export function formatReference(reference: string): string {
 const month=reference.match(/^(\d{4})-?(\d{2})$/);
 if(month){const index=Number(month[2])-1;return index>=0&&index<12?`${months[index]}/${month[1]}`:reference;}
 const date=reference.match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(date){const [,year,monthNumber,day]=date;const value=new Date(Date.UTC(Number(year),Number(monthNumber)-1,Number(day)));if(value.getUTCFullYear()===Number(year)&&value.getUTCMonth()===Number(monthNumber)-1&&value.getUTCDate()===Number(day))return `${day}/${monthNumber}/${year}`;}
 return reference;
}
export const formatCollectionDate=(value: string | null) => value ? formatReference(value.slice(0,10)) : 'Não coletado';
export function indicatorsCsv(items: Indicator[]): string {
 const rows=[['Indicador','Fonte','Órgão','Período','Coletado em','Valor','Unidade','Situação','Nota / limitação','Código IBGE','URL'],...items.map(i=>[i.title,i.source,i.agency,formatReference(i.reference),formatCollectionDate(i.collectedAt),i.value??'',i.unit,i.status,i.note??i.methodology??'',i.municipalityCode,i.url])];
 return '\uFEFF'+rows.map(row=>row.map(value=>{const text=String(value);const safe=typeof value==='string'&&/^\s*[=+\-@]/u.test(value)?`'${text}`:text;return `"${safe.replaceAll('"','""')}"`;}).join(';')).join('\r\n');
}
export function downloadIndicatorsCsv(items: Indicator[]): void {
 const url=URL.createObjectURL(new Blob([indicatorsCsv(items)],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download='observatorio-turvo-catalogo.csv';link.click();
 window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
