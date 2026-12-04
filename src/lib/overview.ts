import type {Dataset, Indicator, ModuleStatus} from './types';

interface OverviewAnswer {
  topic: string;
  question: string;
  answer: string;
  href: string;
  linkText: string;
  indicator?: Indicator;
  status?: ModuleStatus;
}

const number = new Intl.NumberFormat('pt-BR');
const quantity = (value: number, singular: string, plural: string) =>
  `${number.format(value)} ${value === 1 ? singular : plural}`;

export function overviewAnswers(data: Dataset): OverviewAnswer[] {
  const get = (id: string, module: string) => data.indicators.find(item =>
    item.id === id && item.module === module && item.status === 'real'
    && item.municipalityCode === data.municipality.code && Number.isSafeInteger(item.value)
    && (module === 'employment' || Number(item.value) >= 0) && Boolean(item.reference.trim()),
  );
  const employment = get('caged-balance', 'employment');
  const education = get('basic-education-enrolments', 'education');
  const health = get('health-establishments', 'health');
  const balance = employment?.value;
  return [
    {
      topic: 'Trabalho e emprego', question: 'Turvo ganhou ou perdeu empregos formais?',
      answer: balance == null ? 'Sem saldo mensal validado.' : balance === 0
        ? 'Saldo zero: admissões e desligamentos se igualaram no mês.'
        : `Turvo ${balance > 0 ? 'ganhou' : 'perdeu'} ${quantity(Math.abs(balance), 'vínculo formal', 'vínculos formais')} no saldo do mês.`,
      href: '#employment', linkText: 'Ver dados de trabalho', indicator: employment, status: data.moduleStatus?.employment,
    },
    {
      topic: 'Educação', question: 'Quantas matrículas há na educação básica?',
      answer: education?.value == null ? 'Sem total de matrículas validado.'
        : `O Censo Escolar registrou ${quantity(education.value, 'matrícula', 'matrículas')} em Turvo.`,
      href: '#education', linkText: 'Ver dados de educação', indicator: education, status: data.moduleStatus?.education,
    },
    {
      topic: 'Saúde', question: 'Onde consultar a rede de saúde?',
      answer: health?.value == null ? 'Consulte o módulo Saúde para ver os dados disponíveis.'
        : `O cadastro registra ${quantity(health.value, 'estabelecimento de saúde ativo', 'estabelecimentos de saúde ativos')} no município. Veja a lista, que inclui unidades públicas e privadas.`,
      href: '#health', linkText: 'Ver unidades de saúde', indicator: health, status: data.moduleStatus?.health,
    },
  ];
}
