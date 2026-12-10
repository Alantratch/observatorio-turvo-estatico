interface OverviewHighlight {
  id: string;
  topic: string;
  headline: string;
  description: string;
  reference?: string;
  href: string;
  linkText: string;
  sourceName: string;
  sourceUrl: string;
}

export const overviewHighlights: readonly OverviewHighlight[] = [
  {
    id: 'salto',
    topic: 'Patrimônio natural',
    headline: '196 m de queda d’água',
    description: 'O Salto São Francisco, apontado pelo IAT como a maior cachoeira do Sul do Brasil, fica na divisa de Turvo, Guarapuava e Prudentópolis.',
    href: '#environment',
    linkText: 'Explorar meio ambiente',
    sourceName: 'IAT',
    sourceUrl: 'https://www.iat.pr.gov.br/Noticia/Da-maior-mais-aquatica-um-tour-sobre-curiosidades-das-Unidades-de-Conservacao',
  },
  {
    id: 'erva-mate',
    topic: 'Produção local',
    headline: 'R$ 31,7 milhões em erva-mate',
    description: 'Esse foi o valor da produção de erva-mate cultivada em Turvo, segundo a Produção Agrícola Municipal do IBGE.',
    reference: 'Dados de 2025',
    href: '#agriculture',
    linkText: 'Explorar agropecuária',
    sourceName: 'IBGE',
    sourceUrl: 'https://www.ibge.gov.br/explica/producao-agropecuaria/erva-mate-cultivo/pr',
  },
  {
    id: 'alfabetizacao',
    topic: 'Educação',
    headline: 'Selo Ouro na alfabetização',
    description: 'A rede municipal de Turvo recebeu do MEC a categoria mais alta do Selo Nacional Compromisso com a Alfabetização.',
    reference: 'Edição 2025 · Entregue em 2026',
    href: '#education',
    linkText: 'Explorar educação',
    sourceName: 'Prefeitura de Turvo',
    sourceUrl: 'https://www.turvo.pr.gov.br/noticias/marco-2026/turvo-conquista-selo-ouro-de-alfabetizacao-e-se-destaca-entre-as-melhores-redes-de-ensino-do-brasil',
  },
];
