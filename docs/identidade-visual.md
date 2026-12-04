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

- Use a fonte do sistema, destaque o título e mantenha áreas de conteúdo calmas. Painéis estáticos não parecem botões: não se movem ao passar o mouse ou pressioná-los.
- Use uma barra única para saltar entre seções da mesma página (`ModuleSectionNav`). A seção em foco é marcada com texto e sublinhado, o foco do teclado acompanha o salto e o componente respeita a preferência por movimento reduzido.
- Use a superfície clara da paleta para avisos informativos. Informe o que ocorreu e qual dado continua válido. Deixe detalhes técnicos em um controle expansível. Reserve a cor de erro para situações que impedem o uso, sem depender só da cor.
- Preserve cores com significado nas legendas dos mapas. O amarelo decorativo não faz parte da interface Royal Sapphire.
