# Dicionário de dados (ESP-06)

## Itens de treino (`src/core/casos.ts`)

18 itens, 6 por decisão, treino didático montado a partir da pesquisa do Procon-RJ (dezembro/2026, repercutida em 30/12/2026) e da Lei 12.886/2013. Os totais da fonte são R$ 247,32 e R$ 631,25 para a mesma lista de 23 itens; os preços por item são fictícios, de treino e declarados como tal.

| Campo | Tipo | Significado |
|---|---|---|
| `id` | texto kebab-case | Identificador estável do item |
| `local` | texto | Natureza e loja do item, como item coletivo ou papelaria indicada |
| `titulo` | texto | Nome curto do item |
| `cenario` | texto | Descrição do item em linguagem simples |
| `combinado` | texto | Preço ou condição na loja indicada |
| `visor` | texto | Preço em outra loja ou uso real do item |
| `cartao` | texto | Natureza resumida: individual, coletivo, marca imposta ou kit fechado |
| `decisao` | `pagar`, `conferir` ou `recusar` | Gabarito interno: aceitar, questionar a escola ou trocar de loja |
| `sinal` | texto | Explicação da regra, com a lei quando houver |
| `oQueFazer` | texto | Conduta recomendada no item |
| `perguntaChave` | texto | Pergunta para decidir o próximo item sozinho |
| `economiaCentavos` | inteiro maior ou igual a zero | Economia do acerto, em centavos |

Fonte com nome, data, atualização e validade em `FONTE` no mesmo arquivo; o frescor reprova o CI quando a validade vence (31/01/2027), para o jogo nunca ensinar preço ou regra velhos em silêncio.

## Histórico local (`src/core/historico.ts`)

Só na sessão do navegador, chave `lista-da-escola:historico:v1`, no máximo 20 registros, apagável pela interface. Nenhum dado sai do aparelho.

| Campo | Tipo | Significado |
|---|---|---|
| `data` | texto ISO | Quando a lista terminou |
| `nivel` | texto até 40 caracteres | Lista curta, completa ou treino livre |
| `acertos` | inteiro | Decisões certas da lista |
| `total` | inteiro de 1 a 100 | Itens jogados na lista |
| `percentual` | inteiro de 0 a 100 | Acerto percentual da lista |

Leitura valida campo a campo: registro adulterado ou antigo é descartado com aviso, nunca quebra a tela nem entra no placar.

## Passada ESP-01 a ESP-07, dados (ESP-06)

Grão declarado: uma linha por item no catálogo e uma linha por lista concluída no histórico local. Camada semântica: acerto, conferência, economia e patente têm definição única neste dicionário; placar, revisão e histórico leem a mesma definição. Dimensão de variação lenta tipo 2: N/A por superfície inexistente, sem armazém analítico nem dimensão histórica; item corrigido entra com fonte e validade novas no catálogo versionado.

Contrato de dados: campo novo ou renomeado atualiza este dicionário e o teste de contrato na mesma passada; divergência entre dado e definição reprova no CI onde há suíte de contrato.
