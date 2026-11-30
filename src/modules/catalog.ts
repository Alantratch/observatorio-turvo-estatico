export const modules = [
 ['overview','Visão Geral','Um retrato do município'],
 ['population','População','Pessoas, território e transformações'],
 ['economy','Economia / PIB','A dimensão da economia local'],
 ['finance','Finanças Públicas','Receitas, despesas e responsabilidade fiscal (SICONFI)'],
 ['procurement','Contratações Públicas','Licitações, compras diretas e contratos (PNCP)'],
 ['employment','Trabalho e Emprego','RAIS e Novo CAGED'],
 ['education','Educação','Acesso, matrículas e aprendizagem'],
 ['health','Saúde','Rede de atendimento e saúde pública'],
 ['social','Assistência Social','Proteção social, benefícios e vulnerabilidade'],
 ['security','Segurança Pública','Estatísticas regionais e defesa social (SESP/PR)'],
 ['environment','Meio Ambiente','Cobertura vegetal, água, clima e território'],
 ['agriculture','Agropecuária','Produção rural e uso do território'],
 ['catalog','Catálogo de Dados','Fontes abertas e dados para reutilização'],
 ['about','Sobre / Metodologia','Como os dados chegam até você'],
] as const;
export type ModuleId = typeof modules[number][0];
