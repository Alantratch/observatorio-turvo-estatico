import holds from './publication-holds.json';

export function publicationHold(id: string) {
  return Object.hasOwn(holds, id) ? holds[id as keyof typeof holds] : undefined;
}
