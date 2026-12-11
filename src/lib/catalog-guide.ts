import type {Indicator} from './types';

export const themeDatasets = [
  {id:'population', title:'População', file:'population.json', method:'populacao', source:'IBGE', description:'Moradores, idade, domicílios e distribuição urbana e rural.', terms:'moradores habitantes censo demografia'},
  {id:'economy', title:'Economia e PIB', file:'economy.json', method:'economia', source:'IBGE', description:'Produção econômica, PIB por habitante e participação dos setores.', terms:'renda pib produção'},
  {id:'finance', title:'Finanças públicas', file:'finances.json', method:'financas', source:'Tesouro Nacional / SICONFI', description:'Receitas e despesas informadas nas contas anuais do município.', terms:'orçamento gastos arrecadação'},
  {id:'procurement', title:'Contratações públicas', file:'procurement.json', method:'contratacoes', source:'PNCP e Portal da Transparência de Turvo', description:'Compras, licitações e contratos reunidos no módulo.', terms:'contrato licitação compra'},
  {id:'employment', title:'Trabalho e emprego', file:'employment.json', method:'trabalho-emprego', source:'Ministério do Trabalho e Emprego / Novo CAGED e RAIS', description:'Admissões e desligamentos no mês e estoque anual de vínculos formais.', terms:'vaga emprego salário trabalho'},
  {id:'education', title:'Educação', file:'education.json', method:'educacao', source:'INEP', description:'Matrículas, escolas e resultados de aprendizagem.', terms:'escola aluno censo alfabetização ideb'},
  {id:'health', title:'Saúde', file:'health.json', method:'saude', source:'Ministério da Saúde / CNES', description:'Cadastro de unidades, tipos de atendimento e estrutura registrada.', terms:'hospital unidade ubs posto'},
  {id:'social', title:'Assistência social', file:'social.json', method:'assistencia-social', source:'Ministério do Desenvolvimento e Assistência Social (MDS)', description:'Rede de atendimento e números agregados sobre famílias e benefícios.', terms:'cras creas bolsa família cadúnico'},
  {id:'security', title:'Segurança pública', file:'security.json', method:'seguranca', source:'Secretaria da Segurança Pública do Paraná', description:'Ocorrências registradas e comparações disponíveis no módulo.', terms:'crime ocorrência polícia'},
  {id:'environment', title:'Meio ambiente', file:'environment.json', method:'meio-ambiente', source:'MapBiomas, INPE, ANA, IBGE e CNUC', description:'Cobertura da terra, focos de calor, estações e áreas protegidas.', terms:'vegetação floresta rios fogo água'},
  {id:'agriculture', title:'Agropecuária', file:'agriculture.json', method:'agropecuaria', source:'IBGE e SEAB/DERAL', description:'Lavouras, rebanhos, produção rural e Valor Bruto da Produção (VBP).', terms:'lavoura agricultura leite bovinos produção rural vbp deral soja erva-mate'},
] as const;

export const normalizeCatalogText = (text: string) => text
  .normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();

export function filterPublicIndicators(items: Indicator[], query: string, module: string) {
  const words = normalizeCatalogText(query).split(/\s+/).filter(Boolean);
  return items.filter(item => {
    if (item.status === 'mock' || (module !== 'all' && item.module !== module)) return false;
    const theme = themeDatasets.find(group => group.id === item.module);
    const searchable = normalizeCatalogText([
      item.title, item.source, item.agency, item.reference, item.unit, theme?.title, theme?.terms,
    ].join(' '));
    return words.every(word => searchable.includes(word));
  });
}
