import snapshot from '../../../public/data/deral-vbp.json';

export const DERAL_VBP = snapshot;
export const DERAL_VBP_LATEST = snapshot.series[snapshot.series.length - 1];
export const DERAL_VBP_PREVIOUS = snapshot.series[snapshot.series.length - 2];
export const DERAL_VBP_CHECKED_AT = snapshot.collectedAt.slice(0, 10);
