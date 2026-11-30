import { useEffect, useState } from 'react';
import { ArrowDownToLine, Shield, AlertTriangle, TrendingDown, MapPin } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface SecuritySnapshot {
  schemaVersion: number;
  source: string;
  agency: string;
  url: string;
  reference: string;
  summary: {
    totalOcorrencias: number;
    variacaoUltimoAnoPct: number;
    taxaPor100k: number;
    crimesViolentosAno: number;
    destaque: string;
  };
  seriesOcorrencias: Array<{ period: string; value: number }>;
  distribuicaoNaturezas: Array<{ natureza: string; registros: number; percentual: number }>;
  comparativoRegional: Record<string, {
    name: string;
    totalOcorrencias: number;
    taxaPor100k: number;
    crimesViolentos: number;
  }>;
}

export default function SecurityPage() {
  const [data, setData] = useState<SecuritySnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/security.json`)
      .then(res => {
        if (!res.ok) throw new Error('Não foi possível carregar os dados de segurança.');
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

  if (loading) return <div role="status" className="loading">Carregando Segurança Pública…<div className="skeleton" /></div>;
  if (error || !data) return <div className="notice" role="alert">Falha ao carregar dados de segurança: {error}</div>;

  return (
    <div className="security-page">
      <div className="cards">
        <div className="card">
          <div className="card-top">
            <span className="card-title">Ocorrências Registradas ({data.reference})</span>
            <Shield size={20} className="card-icon" />
          </div>
          <div className="card-value">{data.summary.totalOcorrencias}</div>
          <div className="card-meta">Boletins policiais lavrados no ano</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Tendência Anual</span>
            <TrendingDown size={20} className="card-icon" />
          </div>
          <div className="card-value">{data.summary.variacaoUltimoAnoPct}%</div>
          <div className="card-meta">{data.summary.destaque}</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Taxa por 100k Habitantes</span>
            <MapPin size={20} className="card-icon" />
          </div>
          <div className="card-value">{data.summary.taxaPor100k.toLocaleString('pt-BR')}</div>
          <div className="card-meta">Taxa anual padronizada para o município</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Crimes Violentos ({data.reference})</span>
            <AlertTriangle size={20} className="card-icon" />
          </div>
          <div className="card-value">{data.summary.crimesViolentosAno}</div>
          <div className="card-meta">Homicídios e latrocínios no território</div>
        </div>
      </div>

      <div className="chart-grid">
        <section className="panel">
          <h2>Série Histórica de Ocorrências (2020–{data.reference})</h2>
          <p className="card-meta">Evolução do volume total de boletins policiais em Turvo/PR.</p>
          <div style={{ width: '100%', height: 280, marginTop: 16 }}>
            <ResponsiveContainer>
              <LineChart data={data.seriesOcorrencias} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip formatter={(value: any) => [`${value} ocorrências`, 'Total Registrado']} />
                <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h2>Distribuição por Natureza das Ocorrências ({data.reference})</h2>
          <p className="card-meta">Classificação das principais tipificações policiais.</p>
          <div style={{ overflowX: 'auto', marginTop: 12 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Natureza da Ocorrência</th>
                  <th>Registros</th>
                  <th>Proporção</th>
                </tr>
              </thead>
              <tbody>
                {data.distribuicaoNaturezas.map(n => (
                  <tr key={n.natureza}>
                    <td>{n.natureza}</td>
                    <td><strong>{n.registros}</strong></td>
                    <td>{n.percentual}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel">
        <h2>Comparativo Regional de Ocorrências e Taxas</h2>
        <p className="card-meta">Comparação de taxas policiais na região central e Vale do Ivaí.</p>
        <div style={{ overflowX: 'auto', marginTop: 12 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Município</th>
                <th>Total Ocorrências</th>
                <th>Taxa por 100 mil hab.</th>
                <th>Crimes Violentos</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.comparativoRegional).map(([code, p]) => (
                <tr key={code} style={code === '4127965' ? { fontWeight: 'bold' } : undefined}>
                  <td>{p.name} {code === '4127965' ? '(Turvo)' : ''}</td>
                  <td>{p.totalOcorrencias.toLocaleString('pt-BR')}</td>
                  <td>{p.taxaPor100k.toLocaleString('pt-BR')}</td>
                  <td>{p.crimesViolentos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 16 }}>
          <a href={`${import.meta.env.BASE_URL}data/exports/security.csv`} download className="download-button" style={{ marginRight: 12 }}>
            <ArrowDownToLine size={16} /> Baixar tabela em CSV
          </a>
          <a href={`${import.meta.env.BASE_URL}data/security.json`} download className="download-button">
            <ArrowDownToLine size={16} /> Baixar JSON completo
          </a>
        </p>
      </section>
    </div>
  );
}
