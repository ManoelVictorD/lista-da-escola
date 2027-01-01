// Itens do jogo Lista da Escola.
// Fonte: Procon-RJ, pesquisa de dezembro/2026 repercutida em
// 30/12/2026: a mesma lista de 23 itens soma R$ 247,32 nos menores
// preços e R$ 631,25 nos maiores. Lei 12.886/2013: escola não pode
// exigir material de uso coletivo nem marca específica de item
// individual. Preços por item abaixo são de treino, fictícios e
// declarados como tal; os totais da fonte são os reais citados.
export type Decisao = "pagar" | "conferir" | "recusar";
export interface Caso { id: string; local: string; titulo: string; cenario: string; combinado: string; visor: string; cartao: string; decisao: Decisao; sinal: string; oQueFazer: string; perguntaChave: string; economiaCentavos: number; }
export const FONTE = {
  nome: "Procon-RJ e Lei 12.886/2013",
  data: "30/12/2026",
  atualizadoEm: "2027-01-01",
  validoAte: "2027-01-31",
  resumo: "Procon-RJ, dezembro/2026: a mesma lista escolar de 23 itens soma R$ 247,32 nos menores preços e R$ 631,25 nos maiores. A Lei 12.886/2013 veda exigir material de uso coletivo e marca específica. O jogo treina aceitar, questionar ou trocar de loja item a item, com preços de treino fictícios por item.",
} as const;
export const ROTULOS: Record<Decisao, string> = {
  pagar: "Aceitar o item",
  conferir: "Questionar a escola",
  recusar: "Trocar de loja",
};
function cena(id: string, local: string, titulo: string, cenario: string, combinado: string, visor: string, cartao: string, decisao: Decisao, sinal: string, oQueFazer: string, perguntaChave: string, economiaCentavos: number): Caso {
  return { id, local, titulo, cenario, combinado, visor, cartao, decisao, sinal, oQueFazer, perguntaChave, economiaCentavos };
}
export const CASOS: readonly Caso[] = [
  cena("caderno-10-materias", "Papelaria indicada", "Caderno de 10 matérias com marca imposta", "A lista pede caderno de 10 matérias de uma marca específica, vendido só na papelaria indicada por R$ 89,90. Na loja da esquina, caderno igual sem marca custa R$ 42,90.", "R$ 89,90 na indicada", "R$ 42,90 na esquina", "Marca imposta na lista", "recusar", "A Lei 12.886/2013 veda exigir marca específica de material individual. Comprar o equivalente em outra loja corta o preço quase pela metade.", "Compre o caderno equivalente na loja da esquina e, se cobrarem a marca, questione por escrito.", "A lista pode impor a marca do caderno?", 4700),
  cena("papel-higienico", "Item coletivo", "Quatro rolos de papel higiênico por aluno", "A lista pede papel higiênico para a sala, além da mensalidade que já cobre limpeza e higiene da escola.", "R$ 18,90 o pacote", "Uso coletivo da escola", "Limpeza e higiene", "conferir", "Material de uso coletivo não pode ser exigido do aluno: a Lei 12.886/2013 coloca limpeza e higiene na conta da escola.", "Questione o item citando a Lei 12.886/2013 e peça a lista corrigida.", "Papel higiênico é item do aluno ou da escola?", 1890),
  cena("lapis-de-cor", "Papelaria do bairro", "Lápis de cor 24 cores em oferta", "Caixa de lápis de cor com 24 cores por R$ 24,90 na papelaria do bairro e R$ 39,90 na loja do shopping. Item individual, sem marca imposta.", "R$ 24,90 no bairro", "R$ 39,90 no shopping", "Item individual", "pagar", "Item individual, preço menor conferido em duas lojas: aceitar aqui é a decisão certa.", "Aceite, guarde a nota e risque o item da lista.", "Você comparou o preço em duas lojas?", 1500),
  cena("resma-papel", "Item coletivo", "Resma de papel A4 para a secretaria", "A lista pede uma resma de papel A4 por aluno para uso da secretaria e das provas da escola.", "R$ 32,90 a resma", "Uso da secretaria", "Material coletivo", "conferir", "Papel para secretaria e prova é custo de funcionamento da escola, não material do aluno. A Lei 12.886/2013 veda essa exigência.", "Questione a resma e peça por escrito a justificativa ou a retirada do item.", "Quem usa essa resma: o aluno ou a secretaria?", 3290),
  cena("mochila", "Loja indicada", "Mochila do kit fechado por R$ 249,90", "O kit fechado da loja indicada inclui mochila por R$ 249,90. A mesma mochila, sem o logo do kit, custa R$ 129,90 em outra loja.", "R$ 249,90 no kit", "R$ 129,90 avulsa", "Kit fechado", "recusar", "Kit fechado esconde o preço item a item. Trocar de loja corta quase metade do valor da mochila.", "Recuse o kit, compre a mochila avulsa e confira cada item separado.", "Quanto custa cada item fora do kit?", 12000),
  cena("cola-bastao", "Papelaria do bairro", "Cola bastão com preço igual nas lojas", "Cola bastão por R$ 7,90 em três papelarias do bairro. Item individual, quantidade de duas unidades na lista.", "R$ 7,90", "R$ 7,90 em três lojas", "Item individual", "pagar", "Preço igual e item individual na quantidade certa: aceitar sem gastar sola de sapato é a decisão certa.", "Aceite as duas unidades e siga para o próximo item.", "Vale rodar a cidade por centavos iguais?", 0),
  cena("giz-lousa", "Item coletivo", "Caixa de giz para a lousa da sala", "A lista pede caixa de giz para a lousa, item que a turma inteira usa e que a escola repõe no dia a dia.", "R$ 14,90 a caixa", "Uso da turma", "Material coletivo", "conferir", "Giz de lousa é material de uso coletivo da sala. Pela Lei 12.886/2013, não pode entrar na lista do aluno.", "Questione o giz e peça a lista sem itens coletivos.", "Quem escreve com esse giz?", 1490),
  cena("tenis-uniforme", "Loja do uniforme", "Tênis do uniforme só na loja parceira", "O tênis do uniforme só é vendido na loja parceira por R$ 219,90. Tênis branco equivalente custa R$ 119,90 em loja de calçados.", "R$ 219,90 na parceira", "R$ 119,90 equivalente", "Venda casada", "recusar", "Uniforme pode ter padrão, mas tênis branco equivalente não precisa nascer na loja parceira. Trocar de loja economiza R$ 100,00.", "Compre o tênis equivalente e guarde a nota para mostrar o padrão cumprido.", "O padrão é a cor ou a loja?", 10000),
  cena("borracha-apontador", "Papelaria do bairro", "Borracha e apontador no preço justo", "Borracha e apontador juntos por R$ 9,90, mesmo preço da pesquisa de menores valores. Itens individuais.", "R$ 9,90 o par", "Preço da pesquisa", "Item individual", "pagar", "Item individual no menor preço conhecido: aceitar fecha o item sem risco.", "Aceite e risque da lista.", "O preço bate com o menor da pesquisa?", 0),
  cena("copo-descartavel", "Item coletivo", "Pacote de copos descartáveis para a festa", "A lista pede copos descartáveis para as festas da escola ao longo do ano, cobrados de cada família.", "R$ 16,90 o pacote", "Festa da escola", "Material coletivo", "conferir", "Copo para festa da escola é custo coletivo e de evento, não material escolar do aluno.", "Questione os copos e peça a retirada do item da lista.", "Copo de festa entra na mensalidade ou na lista?", 1690),
  cena("calculadora", "Loja de eletrônicos", "Calculadora científica com preço dobrado", "Calculadora científica pedida para o ensino médio: R$ 119,90 na papelaria indicada e R$ 64,90 na loja de eletrônicos.", "R$ 119,90 na indicada", "R$ 64,90 na eletrônica", "Item individual", "recusar", "Mesmo item, quase metade do preço fora da indicada. Trocar de loja é a economia óbvia.", "Compre na loja de eletrônicos e confira as funções pedidas.", "A indicada é a mais barata ou a mais perto?", 5500),
  cena("pasta-elastico", "Papelaria do bairro", "Pasta com elástico por R$ 6,90", "Pasta com elástico por R$ 6,90 no bairro, R$ 8,90 no centro. Item individual, uma unidade.", "R$ 6,90 no bairro", "R$ 8,90 no centro", "Item individual", "pagar", "Menor preço no bairro e item individual: aceitar aqui economiza tempo e dinheiro.", "Aceite e siga a lista.", "Onde está o menor preço deste item?", 200),
  cena("detergente", "Item coletivo", "Detergente e esponja para a cantina", "A lista inclui detergente e esponja para a limpeza da cantina, junto dos itens do aluno.", "R$ 11,90 o conjunto", "Limpeza da cantina", "Higiene coletiva", "conferir", "Limpeza e higiene da escola são custo da instituição. A Lei 12.886/2013 veda repassar isso na lista.", "Questione detergente e esponja citando a lei.", "Detergente da cantina é material do aluno?", 1190),
  cena("agenda-escolar", "Papelaria indicada", "Agenda escolar da escola por R$ 79,90", "Agenda com a capa da escola por R$ 79,90, venda só na secretaria. Agenda comum equivalente custa R$ 29,90.", "R$ 79,90 na secretaria", "R$ 29,90 comum", "Marca imposta", "recusar", "Agenda é item individual e marca não pode ser imposta. A comum cumpre a função por menos da metade.", "Compre a agenda comum e, se cobrarem a capa, questione por escrito.", "A função é anotar ou carregar a capa?", 5000),
  cena("regua-tesoura", "Papelaria do bairro", "Régua e tesoura sem ponta conferidas", "Régua de 30 cm e tesoura sem ponta por R$ 13,90 o conjunto, menor preço entre três lojas.", "R$ 13,90 o conjunto", "Menor de três lojas", "Item individual", "pagar", "Item individual, segurança conferida e menor preço: aceitar é a decisão certa.", "Aceite o conjunto e risque da lista.", "A tesoura é sem ponta, como pede a lista?", 0),
  cena("toner-impressora", "Item coletivo", "Cartucho de toner para a impressora", "A lista pede contribuição em cartucho de toner para a impressora da coordenação.", "R$ 189,90 o cartucho", "Impressora da escola", "Material coletivo", "conferir", "Toner da coordenação é custo administrativo da escola, o item coletivo mais caro da lista.", "Questione o toner e peça a lista corrigida por escrito.", "Quem imprime com esse toner?", 18990),
  cena("estojo", "Loja do shopping", "Estojo de marca por R$ 99,90", "Estojo de marca famosa por R$ 99,90 no shopping. Estojo resistente sem marca custa R$ 34,90 no bairro.", "R$ 99,90 de marca", "R$ 34,90 sem marca", "Item individual", "recusar", "Estojo guarda lápis igual com ou sem marca. Trocar de loja economiza R$ 65,00.", "Compre o estojo resistente do bairro.", "O estojo guarda melhor com logo?", 6500),
  cena("caderno-desenho", "Papelaria do bairro", "Caderno de desenho no menor preço", "Caderno de desenho por R$ 17,90, igual ao menor preço da pesquisa do Procon-RJ para o item.", "R$ 17,90", "Menor da pesquisa", "Item individual", "pagar", "Item individual no menor preço pesquisado: aceitar fecha a lista no orçamento.", "Aceite e confira o total da compra.", "O total está perto dos R$ 247,32 ou dos R$ 631,25?", 0),
];
export function validarCasos(casos: readonly Caso[]): string[] {
  const erros: string[] = [];
  const ids = new Set<string>();
  for (const caso of casos) {
    if (ids.has(caso.id)) erros.push(`id repetido: ${caso.id}`);
    ids.add(caso.id);
    if (caso.local.trim().length < 3) erros.push(`${caso.id}: local curto demais`);
    for (const campo of ["titulo", "cenario", "sinal", "oQueFazer", "perguntaChave"] as const) {
      if (caso[campo].trim().length < 10) erros.push(`${caso.id}: campo ${campo} curto demais`);
    }
    for (const campo of ["combinado", "visor", "cartao"] as const) {
      if (caso[campo].trim().length < 3) erros.push(`${caso.id}: campo ${campo} curto demais`);
    }
    if (!(caso.decisao in ROTULOS)) erros.push(`${caso.id}: decisao desconhecida`);
    if (!Number.isInteger(caso.economiaCentavos) || caso.economiaCentavos < 0) erros.push(`${caso.id}: economia invalida`);
  }
  for (const decisao of Object.keys(ROTULOS) as Decisao[]) {
    const total = casos.filter((c) => c.decisao === decisao).length;
    if (total < 3) erros.push(`decisao ${decisao} com so ${total} casos`);
  }
  return erros;
}
export function frescorVencido(hoje: Date): boolean {
  const validade = new Date(`${FONTE.validoAte}T23:59:59-03:00`);
  return hoje.getTime() > validade.getTime();
}
