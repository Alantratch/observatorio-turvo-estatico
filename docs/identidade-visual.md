# Identidade visual do Observatório de Turvo

**Royal Sapphire** é a paleta de interface, inspirada na referência visual recebida em 04/12/2026.

| Tom | Uso |
| --- | --- |
| `#091747` | Abertura, títulos e contraste principal |
| `#0D2C8E` | Ênfase em Turvo e elementos de identidade |
| `#1746A2` | Links e ações em superfícies claras |
| `#3B82F6` | Acentos gráficos e decoração |
| `#7DB2FF` | Acentos e contornos sobre fundos escuros |
| `#E6F0FF` | Seleção e fundos de destaque |

Os tokens ficam em `src/sapphire.css`. Em comparações por município, **Turvo/PR** (IBGE `4127965`) recebe a cor principal; outros municípios usam um azul acinzentado. Use o código IBGE, não o nome nem a ordem da série. Tabelas destacam a linha com preenchimento e marca lateral, mantendo nome e valores legíveis. Cores de alerta e legendas que distinguem categorias, como as classes de cobertura da terra, não devem mudar de significado para seguir a identidade.

O brasão do Município não é recolorido. O contorno da capa deriva da malha de Turvo que já está versionada no Observatório.

## Interface e acessibilidade

A interface web aplica as orientações de [hierarquia](https://developer.apple.com/design/human-interface-guidelines/design-principles), [tipografia](https://developer.apple.com/design/human-interface-guidelines/typography) e [uso de cor](https://developer.apple.com/design/human-interface-guidelines/color) das Apple Human Interface Guidelines:

- Use Public Sans com fallback do sistema, destaque o título e mantenha áreas de conteúdo calmas. Painéis estáticos não parecem botões: não se movem ao passar o mouse ou pressioná-los.
- Use uma barra única para saltar entre seções da mesma página (`ModuleSectionNav`). A seção em foco é marcada com texto e sublinhado, o foco do teclado acompanha o salto e o componente respeita a preferência por movimento reduzido.
- Use a superfície clara da paleta para avisos informativos. Informe o que ocorreu e qual dado continua válido. Deixe detalhes técnicos em um controle expansível. Reserve a cor de erro para situações que impedem o uso, sem depender só da cor.
- Preserve cores com significado nas legendas dos mapas. O amarelo decorativo não faz parte da interface Royal Sapphire.

## Tipografia: Public Sans

O Observatório usa [Public Sans](https://github.com/uswds/public-sans), do U.S. Web Design System, distribuída sob a [SIL Open Font License](../public/fonts/OFL-Public-Sans.txt). A família variável atende a títulos, navegação, gráficos e tabelas. O build serve os arquivos WOFF2 junto com o site; uma fonte de sistema assume se o arquivo ainda não carregou.

Use pesos fortes para títulos, peso regular para textos e 14 px ou mais em células e legendas de tabelas. Reserve algarismos tabulares para valores comparáveis. Em telas pequenas, mantenha tabelas largas no próprio contêiner com rolagem horizontal.

### Escala compartilhada

- Texto corrido: 16 px (1 rem) como referência mínima.
- Fontes, notas, tabelas e controles: 14 px (0,875 rem) ou mais.
- Rótulos densos dos eixos de gráficos: 12 px, com tabela ou descrição legível como alternativa.
- Títulos de seção: 22–28 px; títulos de módulo e capa mantêm hierarquia responsiva.
- Controles principais de toque: 44 × 44 px; campos de formulário no celular: 16 px.
- Em telas até 440 px, priorize uma coluna de indicadores e preserve a rolagem no contêiner das tabelas, sem ocultar conteúdo.

Os tokens e regras compartilhadas ficam em `src/typography.css`. Não use uma família de fonte diferente nos módulos.

### Validação no navegador

Com o build ou a prévia disponível, execute o roteiro `scripts/check-responsive.mjs` com Playwright instalado localmente (sem alterar o lockfile):

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/check-responsive.mjs https://preview-public-sans.observatorio-turvo-estatico.pages.dev/
```

O roteiro verifica a fonte carregada, largura do documento, tamanhos de células visíveis, navegação mobile e erros de execução nas rotas. Resultados automatizados não substituem a comparação visual e testes de contraste.
