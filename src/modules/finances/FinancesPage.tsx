import { useEffect, useState } from 'react';
import { ArrowDownToLine, Landmark, TrendingUp, Users, DollarSign, Wallet } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface FinancesSnapshot {
  schemaVersion: number;
  source: string;
  agency: string;
  url: string;
  latestYear: string;
  summary: {
    receitasRealizadas: number;
    despesasLiquidadas: number;
    despesasPessoal: number;
    investimentos: number;
    indicePessoalReceitaPct: number;
    indiceInvestimentoReceitaPct: number;
  };
  series: {
    receitasTotais: Array<{ period: string; value: number }>;
    despesasTotais: Array<{ period: string; value: number }>;
    investimentos: Array<{ period: string; value: number }>;
  };
  funcoesPorAno: Record<string, Record<string, number>>;
  peersComparison: Record<string, {
    name: string;
    receitas: number;
    despesas: number;
    pessoal: number;
    investimentos: number;
    indicePessoalPct: number;
    indiceInvestimentoPct: number;
  }>;
}

function fmtCurrency(val: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(val);
}

export default function FinancesPage() {
  const [data, setData] = useState<FinancesSnapshot | null>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/finances.json`)
      .then(res => {
        if (!res.ok) throw new Error('Não foi possível carregar os dados financeiros.');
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

  if (loading) return <div role="status" className="loading">Carregando Finanças Públicas…<div className="skeleton" /></div>;
  if (error || !data) return <div className="notice" role="alert">Falha ao carregar finanças públicas: {error}</div>;

  const summary = data.summary;
  const funcoes2024 = data.funcoesPorAno[data.latestYear] || {};
  const funcoesChart = Object.entries(funcoes2024)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([nome, valor]) => ({
      nome,
      valor: Math.round(valor / 1_000_000 * 10) / 10,
    }));

  const serieEvolucao = data.series.receitasTotais.map(r => {
    const d = data.series.despesasTotais.find(x => x.period === r.period);
    const inv = data.series.investimentos.find(x => x.period === r.period);
    return {
      period: r.period,
      Receitas: Math.round(r.value / 1_000_000 * 10) / 10,
      Despesas: d ? Math.round(d.value / 1_000_000 * 10) / 10 : 0,
      Investimentos: inv ? Math.round(inv.value / 1_000_000 * 10) / 10 : 0,
    };
  });

  return (
    <div className="finances-page">
      <div className="cards">
        <div className="card">
          <div className="card-top">
            <span className="card-title">Receita Realizada ({data.latestYear})</span>
            <DollarSign size={20} className="card-icon" />
          </div>
          <div className="card-value">{fmtCurrency(summary.receitasRealizadas)}</div>
          <div className="card-meta">Total de receitas orçamentárias brutas · SICONFI DCA</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Despesa Liquidada ({data.latestYear})</span>
            <Wallet size={20} className="card-icon" />
          </div>
          <div className="card-value">{fmtCurrency(summary.despesasLiquidadas)}</div>
          <div className="card-meta">Execução orçamentária geral liquidada</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Despesa com Pessoal</span>
            <Users size={20} className="card-icon" />
          </div>
          <div className="card-value">{summary.indicePessoalReceitaPct}%</div>
          <div className="card-meta">{fmtCurrency(summary.despesasPessoal)} da receita arrecadada</div>
        </div>

        <div className="card">
          <div className="card-top">
            <span className="card-title">Investimentos Públicos</span>
            <TrendingUp size={20} className="card-icon" />
          </div>
          <div className="card-value">{summary.indiceInvestimentoReceitaPct}%</div>
          <div className="card-meta">{fmtCurrency(summary.investimentos)} aplicados em melhorias</div>
        </div>
      </div>

      <div className="chart-grid">
        <section className="panel">
          <h2>Evolução Orçamentária Anual (Milhões R$)</h2>
          <p className="card-meta">Valores históricos nominais declarados na DCA do Tesouro Nacional.</p>
          <div style={{ width: '100%', height: 280, marginTop: 16 }}>
            <ResponsiveContainer>
              <BarChart data={serieEvolucao} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="period" />
                <YAxis unit="M" />
                <Tooltip formatter={(value: any) => [`R$ ${value} mi`, '']} />
                <Bar dataKey="Receitas" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Despesas" fill="#dc2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Investimentos" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h2>Principais Despesas por Função de Governo (Milhões R$)</h2>
          <p className="card-meta">Abertura por áreas públicas no exercício de {data.latestYear}.</p>
          <div style={{ width: '100%', height: 280, marginTop: 16 }}>
            <ResponsiveContainer>
              <BarChart data={funcoesChart} layout="vertical" margin={{ top: 10, right: 20, left: 60, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" unit="M" />
                <YAxis type="category" dataKey="nome" tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: any) => [`R$ ${value} mi`, 'Valor Liquidado']} />
                <Bar dataKey="valor" fill="#0284c7" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="panel">
        <h2>Comparativo Regional das Finanças ({data.latestYear})</h2>
        <p className="card-meta">Valores declarados na DCA para Turvo e municípios comparáveis.</p>
        <div style={{ overflowX: 'auto', marginTop: 12 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Município</th>
                <th>Receita Realizada</th>
                <th>Despesa Liquidada</th>
                <th>Gasto Pessoal (%)</th>
                <th>Investimentos (%)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.peersComparison).map(([code, p]) => (
                <tr key={code} style={code === '4127965' ? { fontWeight: 'bold' } : undefined}>
                  <td>{p.name} {code === '4127965' ? '(Turvo)' : ''}</td>
                  <td>{p.receitas ? fmtCurrency(p.receitas) : '—'}</td>
                  <td>{p.despesas ? fmtCurrency(p.despesas) : '—'}</td>
                  <td>{p.indicePessoalPct !== undefined ? `${p.indicePessoalPct}%` : '—'}</td>
                  <td>{p.indiceInvestimentoPct !== undefined ? `${p.indiceInvestimentoPct}%` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 16 }}>
          <a href={`${import.meta.env.BASE_URL}data/finances.json`} download className="download-button">
            <ArrowDownToLine size={16} /> Baixar snapshot completo de Finanças em JSON
          </a>
        </p>
      </section>
    </div>
  );
}
