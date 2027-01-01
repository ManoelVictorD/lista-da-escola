# Lista da Escola

Jogo de montar a lista escolar com orçamento: a mesma lista custa de R$ 247,32 a R$ 631,25. Item a item, aceite, questione a escola ou troque de loja, e veja a economia crescer.

**Demo:** https://manoelvictord.github.io/lista-da-escola/

## A dor

A lista escolar mistura item individual com material de uso coletivo indevido, marca imposta e preço que varia quase R$ 400 pelo mesmo conjunto. A família compra o kit fechado na papelaria indicada sem conferir item nem preço, e ainda paga limpeza e higiene que já estão na mensalidade.

Fonte e data: Procon-RJ, pesquisa de dezembro/2026 repercutida em 30/12/2026 (mesma lista de 23 itens: R$ 247,32 nos menores preços e R$ 631,25 nos maiores); Lei 12.886/2013, que veda exigir material de uso coletivo e marca específica.

## O que faz

Jogo em três tamanhos de lista (6, 12 e 18 itens). Cada item aparece com preço da loja indicada e da outra loja, natureza do item e pergunta-chave. Antes de decidir, marque as conferências: comparou preço, conferiu uso coletivo, conferiu marca imposta. Decida aceitar, questionar a escola ou trocar de loja, leia a regra explicada com a lei citada e some pontos e economia em reais. Placar, patente, revisão item a item, busca de itens e histórico da sessão. Preços por item são de treino, fictícios e declarados como tal; os totais da fonte são os reais citados. 100% local, sem conta, sem coleta e sem senha.

## Como usar

Abra a demo, escolha o tamanho da lista e decida item a item com toque ou teclado (1, 2, 3, P pausa, Enter avança).

## Limites honestos

Treino didático: não substitui a lista oficial da sua escola nem orientação jurídica do caso concreto. Preço real varia por cidade e loja; confira sempre em pelo menos duas lojas. Fatos conferidos em 01/01/2027; frescor até 31/01/2027, com gate que falha ao vencer.

Ferramenta educativa e gratuita, sem vínculo com Procon-RJ, escola ou papelaria. Não coleta dados e não pede senha.

## Segurança

Baseline de segurança do programa aplicada integralmente: CSP restritiva, sem innerHTML com dado externo, testes unitários, fuzz, mutação quando aplicável, gate visual com console silencioso e axe, CodeQL, Semgrep, gitleaks, trufflehog, Scorecard, SBOM e proteção da branch main com checks obrigatórios. Modelo de ameaças em `THREAT-MODEL.md`.

Tripwire de deteccao (A49): https://canarytokens.com/images/terms/static/fsvtdfy6lym34lgom152c2qne/index.html

## Licença

MIT. Autor: Manoel Victor Duarte.

## Matriz de testes (A65)

A matriz de camadas de teste deste jogo está em `docs/MATRIZ-TESTES.md`:
unidade, interface, cobertura com ratchet, mutação, fuzz, propriedade,
acessibilidade com axe, regressão visual, console silencioso, matriz de
aparelhos, performance, frescor, lint e tipos, SAST, segredo, dependência,
DAST, supply chain, adversarial, E2E e rollback, cada camada com
ferramenta real e comando. Camada sem superfície (contrato de dados,
falha de rede, API sombra, firmware e HIL) está marcada N/A com o motivo
na própria matriz, sem GAP escondido.
