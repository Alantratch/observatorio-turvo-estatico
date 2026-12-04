import {ArrowRight} from 'lucide-react';
import {formatCollectionDate, formatReference} from '../lib/data';
import {overviewAnswers} from '../lib/overview';
import type {Dataset} from '../lib/types';
import './overview.css';

export function OverviewAnswers({data}: {data: Dataset}) {
  return <section className="overview-answers" aria-labelledby="overview-answers-title">
    <header>
      <div>
        <h2 id="overview-answers-title">O que mudou em Turvo?</h2>
        <p>Veja o que os dados dizem sobre trabalho, educação e saúde no município.</p>
      </div>
      <a href="#catalog">Explorar catálogo de dados <ArrowRight size={16} aria-hidden="true"/></a>
    </header>
    <div className="overview-answers-grid">
      {overviewAnswers(data).map(({topic, question, answer, href, linkText, indicator, status}) =>
        <article className="overview-answer" key={href}>
          <span className="overview-answer-topic">{topic}</span>
          <h3>{question}</h3>
          <p>{answer}</p>
          <dl>
            {indicator && <>
              <div><dt>Dados de</dt><dd>{formatReference(indicator.reference)}</dd></div>
              <div><dt>Coletados em</dt><dd>{formatCollectionDate(indicator.collectedAt)}</dd></div>
              <div><dt>Fonte</dt><dd>{indicator.agency}</dd></div>
            </>}
            {status?.lastAttemptedAt && <div><dt>Tentativa registrada</dt><dd>{formatCollectionDate(status.lastAttemptedAt)}</dd></div>}
          </dl>
          {status?.collectionFailed && <p className="overview-answer-notice">
            Uma coleta recente falhou. Quando disponíveis, exibimos os últimos dados validados.
          </p>}
          <a href={href}>{linkText} <ArrowRight size={16} aria-hidden="true"/></a>
        </article>,
      )}
    </div>
  </section>;
}
