import { useEffect, useState } from 'react';
import { ArrowDownToLine, FileText, CheckCircle2, DollarSign, Layers } from 'lucide-react';

interface ProcurementSnapshot {
  schemaVersion: number;
  source: string;
  agency: string;
  url: string;
  collectedAt: string;
  summary: {
    totalContratosRegistrados: number;
    totalContratosAtivos: number;
    valorTotalContratado: number;
    modalidadePredominante: string;
  };
  distribuicaoModalidade: Array<{ modalidade: string; valor: number }>;
  contratos: Array<{
    numeroContrato: string;
    ano: number;
    modalidade: string;
    objeto: string;
    orgao: string;
    valorContratado: number;
    dataPublicacao: string;
    vigenciaInicio: string;
    vigenciaFim: string;
    situacao: string;
    fornecedor: string;
    cnpjFornecedor: string;
  }>;
}

function fmtCurrency(val: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
}

export default function ProcurementPage() {
  const [data, setData] = useState<ProcurementSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/procurement.json`)
      .then(res => {
        if (!res.ok) throw new Error('Não foi possível carregar os dados de compras.');
        return res.json();
      })
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div role="status" className="loading">Carregando Contratações Públicas…<div className="skeleton" /></div>;
  if (error || !data) return <div className="notice" role="alert">Falha ao carregar contratações: {error}</div>;

  const filteredContratos = data.contratos.filter(c =>
    `${c.objeto} ${c.fornecedor} ${c.modalidade} ${c.numeroContrato}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="procurement-page">
      <div className="cards">
        <div className="card">
          <div className="card-top">
            <span className="card-title">Valor Homologado</span>
            <DollarSign size={20} className="card-icon" />
          </div>
          <div className="card-value">{fmtCurrency(data.summary.valorTotalContratado)}</div>
          <div className="card-meta">Montante total contratado registrado</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Contratos Registrados</span>
            <FileText size={20} className="card-icon" />
          </div>
          <div className="card-value">{data.summary.totalContratosRegistrados}</div>
          <div className="card-meta">Base de licitações e contratações diretas</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Contratos Ativos</span>
            <CheckCircle2 size={20} className="card-icon" />
          </div>
          <div className="card-value">{data.summary.totalContratosAtivos}</div>
          <div className="card-meta">Contratos em execução no município</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Modalidade Principal</span>
            <Layers size={20} className="card-icon" />
          </div>
          <div className="card-value" style={{ fontSize: '1.2rem', marginTop: 4 }}>{data.summary.modalidadePredominante}</div>
          <div className="card-meta">Maior volume financeiro contratado</div>
        </div>
      </div>

      <section className="panel">
        <h2>Contratos e Licitações Públicas</h2>
        <p className="card-meta">Consulta detalhada de contratações, objetos, fornecedores e vigência.</p>
        
        <div style={{ marginTop: 12, marginBottom: 16 }}>
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por objeto, fornecedor ou modalidade…"
            aria-label="Buscar contratos"
            style={{ width: '100%', maxWidth: 400, padding: '8px 12px', borderRadius: 6, border: '1px solid #ccc' }}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Contrato</th>
                <th>Modalidade</th>
                <th>Objeto</th>
                <th>Fornecedor</th>
                <th>Valor</th>
                <th>Vigência</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              {filteredContratos.map(c => (
                <tr key={c.numeroContrato}>
                  <td><strong>{c.numeroContrato}</strong></td>
                  <td>{c.modalidade}</td>
                  <td>{c.objeto}</td>
                  <td>{c.fornecedor}</td>
                  <td>{fmtCurrency(c.valorContratado)}</td>
                  <td>{c.vigenciaInicio} a {c.vigenciaFim}</td>
                  <td>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: '0.8rem',
                      background: c.situacao === 'Ativo' ? '#dcfce7' : '#f3f4f6',
                      color: c.situacao === 'Ativo' ? '#166534' : '#4b5563',
                    }}>
                      {c.situacao}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ marginTop: 16 }}>
          <a href={`${import.meta.env.BASE_URL}data/exports/procurement.csv`} download className="download-button" style={{ marginRight: 12 }}>
            <ArrowDownToLine size={16} /> Baixar tabela em CSV
          </a>
          <a href={`${import.meta.env.BASE_URL}data/procurement.json`} download className="download-button">
            <ArrowDownToLine size={16} /> Baixar JSON completo
          </a>
        </p>
      </section>
    </div>
  );
}
