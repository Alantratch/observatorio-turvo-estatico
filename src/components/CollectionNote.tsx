import {Info} from 'lucide-react';

export function CollectionNote({validated, attempted, failures}: {
  validated: string;
  attempted: string;
  failures: readonly string[];
}) {
  if (!failures.length) return null;
  return <aside className="collection-note" role="note" aria-label="Situação da atualização">
    <Info size={18} aria-hidden="true"/>
    <div>
      <p><strong>Dados validados em {validated}.</strong> A atualização mais recente não foi concluída.</p>
      <details>
        <summary>Detalhes da tentativa de {attempted}</summary>
        <ul>{failures.map((message,i)=><li key={i}>{message}</li>)}</ul>
      </details>
    </div>
  </aside>;
}
