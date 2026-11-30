# Finanças Públicas (SICONFI / Tesouro Nacional)

Módulo estático com dados oficiais da **Secretaria do Tesouro Nacional (STN)** através do **SICONFI** (Sistema de Informações Contábeis e Fiscais do Setor Público Brasileiro).

- **Município de Turvo / PR**: Código IBGE `4127965`.
- **Fonte autoritativa**: Declaração de Contas Anuais (DCA) transmitida à STN.
- **Período**: 2021 a 2024.
- **Comparações**: Guarapuava (4109401), Pitanga (4119608) e Laranjal (4113254).

## Anexos Consultados na API do Tesouro
1. **DCA-Anexo I-C (Receitas Orçamentárias Realizadas)**:
   - Receita Orçamentária Bruta Total realizada no exercício.
   - Receitas Correntes e Transferências Correntes (FPM, ICMS, IPVA, FUNDEB).
   - Receitas de Capital e Operações de Crédito.
2. **DCA-Anexo I-D (Despesas Orçamentárias por Natureza Econômica)**:
   - Despesa Total Liquidada.
   - Pessoal e Encargos Sociais (Grupo 3.1).
   - Investimentos em Obras e Bens de Capital (Grupo 4.4).
3. **DCA-Anexo I-E (Despesas Liquidadas por Função de Governo)**:
   - Abertura de gastos públicos por função: Saúde, Educação, Urbanismo, Administração, Assistência Social, Agricultura, etc.

## Snapshots Gerados
- `public/data/finances.json`: Estrutura normalizada com resumos executivos, séries temporais e matriz de despesas por função.
