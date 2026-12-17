import holds from '../src/lib/publication-holds.json' with { type: 'json' };
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const moduleSnapshots = {
  population: 'population.json', economy: 'economy.json', finance: 'finances.json',
  procurement: 'procurement.json', employment: 'employment.json', education: 'education.json',
  health: 'health.json', social: 'social.json', security: 'security.json',
  environment: 'environment.json', agriculture: 'agriculture.json',
};

export function summarizeModule(snapshot) {
  const sources = Array.isArray(snapshot?.sources) ? snapshot.sources : [];
  const dates = [snapshot?.collectedAt, snapshot?.collection?.lastSuccessAt, ...sources.map(source => source?.collectedAt)]
    .filter(value => typeof value === 'string' && Number.isFinite(Date.parse(value)));
  const lastCollectedAt = dates.reduce((latest, value) => !latest || Date.parse(value) > Date.parse(latest) ? value : latest, null);
  const attemptedAt = snapshot?.collection?.attemptedAt;
  const lastAttemptedAt = typeof attemptedAt === 'string' && Number.isFinite(Date.parse(attemptedAt)) ? attemptedAt : null;
  const hasContent = Boolean(snapshot?.collectedAt || sources.length || Object.keys(snapshot?.summary ?? {}).length);
  return {
    status: lastCollectedAt && hasContent ? 'available' : 'building',
    lastCollectedAt: lastCollectedAt && hasContent ? lastCollectedAt : null,
    lastAttemptedAt,
    collectionFailed: Array.isArray(snapshot?.collection?.failures) && snapshot.collection.failures.length > 0,
  };
}

export function buildModuleStatuses(dataDir) {
  return Object.fromEntries(Object.entries(moduleSnapshots).map(([id, file]) => {
    const path = resolve(dataDir, file);
    return [id, !Object.hasOwn(holds, id) && existsSync(path) ? summarizeModule(JSON.parse(readFileSync(path, 'utf8'))) : summarizeModule(null)];
  }));
}

const root = fileURLToPath(new URL('../', import.meta.url));
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(resolve(root, 'public/data/module-status.json'), JSON.stringify({ schemaVersion: 1, modules: buildModuleStatuses(resolve(root, 'public/data')) }, null, 2) + '\n');
}
