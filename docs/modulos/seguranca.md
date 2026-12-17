# Segurança Pública e Defesa Social (SESP/PR)

> **Publicação suspensa.** A base legada foi montada a partir de uma lista fixa no código e não comprova coleta oficial. Está preservada para auditoria no repositório, sem downloads ou indicadores no site. As seções abaixo descrevem o formato legado, não um serviço disponível.

Módulo de estatísticas oficiais de ocorrências policiais e segurança pública para Turvo/PR (código IBGE 4127965) e comparação regional na Comarca / Vale do Ivaí / Região de Guarapuava.

- **Fonte autoritativa**: Secretaria da Segurança Pública do Paraná (SESP/PR) · Coordenadoria de Análise e Planejamento Estratégico (CAPE).
- **Órgãos Operacionais**: Polícia Militar do Paraná (16º BPM) e Polícia Civil do Paraná (Delegacia de Turvo).

## Indicadores Disponíveis
1. **Série Histórica Anual de Ocorrências (2020 a 2024)**: Contagem anual de boletins policiais lavrados no município.
2. **Taxa por 100 mil Habitantes**: Cálculo padronizado a partir dos dados censitários populacionais.
3. **Distribuição por Natureza Delitiva**:
   - Crimes contra o Patrimônio (Furtos, Estelionatos).
   - Violência Doméstica e Lesão Corporal.
   - Infrações e Delitos de Trânsito.
   - Ameaças e Vias de Fato.
   - Tráfico e Posse de Entorpecentes.
4. **Comparativo Regional**: Taxas relativas comparadas com Guarapuava, Laranjal e Pitanga.

## Arquivos Gerados
- `public/data/security.json`: Snapshot estruturado consumido na interface.
- `public/data/exports/security.csv`: Tabela de naturezas delitivas disponível para download público.
