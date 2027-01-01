# Operação da Lista da Escola

Jogo da lista escolar: cada item pede aceitar, questionar a escola ou trocar de loja, com placar de economia e explicação com fonte e lei. Operar aqui é manter a página, os itens e o histórico local de partidas, que fica só no navegador de quem joga.

## Subir itens e página

A página é construída com Vite e publicada no Pages. Item nova ou
placar ajustado só sobe com `npm test`, cobertura e gate visual
verdes, e a fonte citada no item com data. Build
quebrado não se força: a versão anterior continua no ar até a nova
passar inteira.

## Frescor da fonte

Monitoramento horário confere a página e o security.txt. Saúde da fonte também é validade: o gate de frescor reprova recorte vencido, porque preço e regra velhos mandam a família decidir errado na papelaria.

## Histórico que some ou quebra

O histórico de partidas é guardado localmente e lido com validação:
registro adulterado ou antigo vira lista vazia com aviso, nunca tela
quebrada. Se o relato for histórico sumindo, o diagnóstico confere
se o navegador bloqueou armazenamento e se a chave do histórico
mudou de versão sem migração. Nenhum histórico é enviado para
depuração; pede-se só o navegador e o passo que apagou.

## Reverter sem apagar partida

Rollback da página republica o commit anterior e não toca no
histórico guardado no navegador. Se a versão nova gravou registro
em formato que a anterior não lê, a leitura validada desitem o
registro e avisa, em vez de travar o jogo. Item com regra errada sai do ar na hora e volta corrigido com teste.

## Escalação e registro

Conselho de saúde errado é relato urgente pelo canal privado, com a
item e o dia do jogo nomeados. O mantenedor registra fonte
conferida, correção aplicada e validade renovada; relato comum de
jogabilidade vai por issue, sem dado de saúde de ninguém anexado.
