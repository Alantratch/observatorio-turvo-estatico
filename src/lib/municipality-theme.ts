/** The highlight is tied to Turvo/PR, not the first row or the name alone. */
const TURVO_PR = '4127965';

export function municipalityColor(ibgeCode: string | undefined): string {
  return ibgeCode === TURVO_PR ? 'var(--chart-turvo)' : 'var(--chart-peer)';
}

export function municipalityRow(ibgeCode: string | undefined): string | undefined {
  return ibgeCode === TURVO_PR ? 'municipality-turvo' : undefined;
}
