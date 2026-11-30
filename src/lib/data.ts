import type { Dataset } from './types';
export async function loadData(signal?: AbortSignal): Promise<Dataset> {
 const response = await fetch(`${import.meta.env.BASE_URL}data/indicators.json`, {signal});
 if (!response.ok) throw new Error('Não foi possível carregar o catálogo local.');
 const data = await response.json() as Dataset;
 if(data.schemaVersion !== 1 || !Array.isArray(data.indicators)) throw new Error('Formato de dados incompatível.');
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
