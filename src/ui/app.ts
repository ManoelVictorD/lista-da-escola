// Interface do jogo: folha de caderno pautado sobre a folha da
// papelaria. Capa lateral com a marca e as seções, calculadora como
// objeto central, item impresso na folha da lista, conferências
// marcáveis no papel e decisão nas três teclas físicas.
// Acessível por teclado e toque. Estados: carregando (no HTML),
// início, jogando, retorno, pausa, fim, vazio (busca e histórico) e
// erro (histórico ilegível, com recuperação).

import { CASOS, FONTE, ROTULOS, type Decisao } from "../core/casos";
import {
  avancar,
  casoAtual,
  criarPartida,
  filtrarCasos,
  patente,
  placar,
  responder,
  veredito,
  type Nivel,
  type Partida,
} from "../core/jogo";
import {
  adicionarRegistro,
  CHAVE_HISTORICO,
  type Registro,
} from "../core/historico";
import { botao, el, limpar } from "./dom";

type Secao = "jogar" | "casos" | "historico";
type Fase = "inicio" | "jogando" | "retorno" | "pausa" | "fim";

const DECISOES: Decisao[] = ["pagar", "conferir", "recusar"];
const CONFERENCIAS = [
  "Comparei o preço em outra loja",
  "Conferi se o item é de uso coletivo",
  "Conferi se há marca imposta",
] as const;
const DICAS: Record<Decisao, string> = {
  pagar: "Item individual no menor preço conferido: aceite e risque da lista.",
  conferir: "Uso coletivo ou marca imposta: questione a escola citando a Lei 12.886/2013.",
  recusar: "Mesmo item bem mais barato fora: troque de loja e guarde a diferença.",
};
const TURNOS: { nivel: Nivel; nome: string; detalhe: string }[] = [
  { nivel: "curto", nome: "Lista curta · 6 itens", detalhe: "Um giro rápido pela papelaria" },
  { nivel: "completo", nome: "Lista completa · 12 itens", detalhe: "A lista inteira, com patente e economia" },
  { nivel: "treino", nome: "Treino livre · 18 itens, sem placar salvo", detalhe: "Todos os itens, sem registro" },
];

function iconeCalculadora(): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 48 64");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "marca-icone");
  const formas: [string, Record<string, string>][] = [
    ["rect", { x: "6", y: "4", width: "36", height: "56", rx: "7" }],
    ["rect", { x: "12", y: "11", width: "24", height: "13", rx: "2", class: "marca-icone-visor" }],
    ["circle", { cx: "16", cy: "33", r: "2.6" }],
    ["circle", { cx: "24", cy: "33", r: "2.6" }],
    ["circle", { cx: "32", cy: "33", r: "2.6" }],
    ["circle", { cx: "16", cy: "42", r: "2.6" }],
    ["circle", { cx: "24", cy: "42", r: "2.6" }],
    ["circle", { cx: "32", cy: "42", r: "2.6" }],
    ["rect", { x: "12", y: "50", width: "24", height: "5", rx: "2.5", class: "marca-icone-tecla" }],
  ];
  for (const [tag, atributos] of formas) {
    const forma = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [nome, valor] of Object.entries(atributos)) forma.setAttribute(nome, valor);
    svg.append(forma);
  }
  return svg;
}

export function montarApp(raiz: HTMLElement): void {
  let secao: Secao = "jogar";
  let fase: Fase = "inicio";
  let partida: Partida | null = null;
  let ultimoRetorno: { certa: boolean; decisaoCerta: Decisao; pontos: number } | null = null;
  let conferencias = [false, false, false];
  let busca = "";
  let filtro: Decisao | "todas" = "todas";
  let avisoHistorico: string | null = null;

  raiz.dataset.estado = "pronto";
  raiz.setAttribute("aria-busy", "false");
  limpar(raiz);

  // Trilho lateral: marca, carimbo, indice de seções e fonte. Sem
  // caixa de herói: a folha do caixa é o palco, o capa só orienta.
  const capa = el("aside", "capa");
  const marca = el("div", "marca");
  marca.append(
    iconeCalculadora(),
    el("p", "marca-lista", "Treino local · volta às aulas sem pagar a mais"),
  );
  const titulo = el("h1", "marca-nome", "Lista da Escola");
  const chamada = el(
    "p",
    "marca-chamada",
    "A mesma lista custa de R$ 247,32 a R$ 631,25. Item a item, decida: aceitar, questionar a escola ou trocar de loja.",
  );
  const carimbo = el("p", "selo-local", "Sem cadastro, 100% local");

  const indice = el("nav", "indice");
  indice.setAttribute("aria-label", "Seções do jogo");
  const botoesSecao = new Map<Secao, HTMLButtonElement>();
  const secoes: [Secao, string, string][] = [
    ["jogar", "01", "Jogar"],
    ["casos", "02", "Itens e fonte"],
    ["historico", "03", "Meu histórico"],
  ];
  for (const [id, numero, rotulo] of secoes) {
    const b = botao("indice-item", "", () => {
      secao = id;
      desenhar();
    });
    b.append(el("span", "indice-numero", numero), el("span", "indice-rotulo", rotulo));
    botoesSecao.set(id, b);
    indice.append(b);
  }

  const fonte = el(
    "p",
    "capa-fonte",
    `Fonte: ${FONTE.nome}, ${FONTE.data}: mesma lista de 23 itens entre R$ 247,32 e R$ 631,25. Preços por item são de treino, fictícios.`,
  );
  const rodape = el("footer", "capa-rodape");
  rodape.append(
    el(
      "p",
      "",
      "Treino didático, 100% local: nenhuma resposta sai deste navegador. Item coletivo questionado por escrito vale mais que discussão no balcão.",
    ),
  );
  capa.append(marca, titulo, chamada, carimbo, indice, fonte, rodape);

  const palco = el("main", "palco");
  palco.id = "conteudo";
  palco.tabIndex = -1;

  raiz.append(capa, palco);

  // Histórico só na sessão, em memória: placar de partida não é
  // persistido em claro no navegador (alerta CodeQL de 2026-12-31).
  // Registro antigo gravado por versão anterior é apagado na abertura.
  const registrosSessao: Registro[] = [];
  try { registrosSessao.length = 0; window.localStorage.removeItem(CHAVE_HISTORICO); } catch { /* sem armazenamento */ }
  function lerRegistros(): Registro[] {
    // Registro antigo em claro nunca volta: apaga tambem ao abrir o
    // historico, nao so na abertura do app.
    try { window.localStorage.removeItem(CHAVE_HISTORICO); } catch { /* sem armazenamento */ }
    return [...registrosSessao];
  }

  function salvarRegistro(registro: Registro): void {
    const atualizados = adicionarRegistro(registrosSessao, registro);
    registrosSessao.length = 0;
    registrosSessao.push(...atualizados);
  }

  function comecar(nivel: Nivel): void {
    partida = criarPartida(nivel, Date.now() % 2147483647);
    fase = "jogando";
    ultimoRetorno = null;
    conferencias = [false, false, false];
    desenhar();
  }

  function decidir(decisao: Decisao): void {
    if (!partida || fase !== "jogando") return;
    const feitas = conferencias.filter(Boolean).length;
    const retorno = responder(partida, decisao, feitas);
    ultimoRetorno = {
      certa: retorno.certa,
      decisaoCerta: retorno.decisaoCerta,
      pontos: retorno.pontos,
    };
    fase = "retorno";
    desenhar();
  }

  function proximo(): void {
    if (!partida) return;
    conferencias = [false, false, false];
    if (avancar(partida)) {
      fase = "jogando";
    } else {
      fase = "fim";
      const p = placar(partida);
      if (partida.nivel !== "treino") {
        salvarRegistro({
          data: new Date().toISOString(),
          nivel: partida.nivel,
          acertos: p.acertos,
          total: p.total,
          percentual: p.percentual,
        });
      }
    }
    desenhar();
  }

  // Terminal desenhado: corpo, tela e teclado físico decorativo. Na
  // cena, a tela mostra o placar; no inicio, as três decisões.
  function calculadora(linhasTela: { rotulo: string; valor: string }[]): HTMLElement {
    const corpo = el("div", "calculadora");
    const tela = el("div", "calc-tela");
    for (const linha of linhasTela) {
      const item = el("p", "calc-linha");
      item.append(el("span", "calc-rotulo", linha.rotulo), el("strong", "calc-valor", linha.valor));
      tela.append(item);
    }
    const teclado = el("div", "calc-teclado");
    teclado.setAttribute("aria-hidden", "true");
    for (const tecla of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"]) {
      teclado.append(el("span", "calc-tecla", tecla));
    }
    const faixa = el("div", "calc-faixa");
    faixa.setAttribute("aria-hidden", "true");
    faixa.append(
      el("span", "calc-led calc-led-pagar"),
      el("span", "calc-led calc-led-conferir"),
      el("span", "calc-led calc-led-recusar"),
    );
    corpo.append(tela, teclado, faixa);
    return corpo;
  }

  function desenharInicio(): void {
    const folha = el("section", "folha");
    const colunaTerminal = el("div", "folha-calculadora");
    const folhaLista = el("article", "folha-lista folha-inicio");
    folhaLista.append(
      el("p", "folha-cabeca", "Folha da lista · via da família"),
      el("h2", "folha-titulo", "Como funciona o treino da lista"),
      el(
        "p",
        "folha-texto",
        "Cada item da lista aparece com preço da loja indicada e da outra loja. Marque as conferências que fez (preço, uso coletivo e marca valem pontos), decida e leia a regra explicada em linguagem simples.",
      ),
    );
    const linhas = el("ul", "folha-linhas");
    for (const decisao of DECISOES) {
      const item = el("li", `folha-linha folha-linha-${decisao}`);
      item.append(el("strong", "", ROTULOS[decisao]), el("span", "", DICAS[decisao]));
      linhas.append(item);
    }
    folhaLista.append(linhas, el("p", "folha-pe", "Confira antes de pagar. Guarde esta folha."));
    colunaTerminal.append(
      folhaLista,
      calculadora(
        DECISOES.map((decisao, indice) => ({
          rotulo: `Tecla ${indice + 1}`,
          valor: ROTULOS[decisao],
        })),
      ),
    );

    const tamanhos = el("div", "tamanhos");
    tamanhos.append(
      el("h2", "tamanhos-titulo", "Escolha o tamanho da lista"),
      el("p", "tamanhos-texto", "Escolha um cupom e comece. O item aparece na folha, a decisão sai nas teclas."),
    );
    for (const turno of TURNOS) {
      const cupom = botao(
        `etiqueta-preco${turno.nivel === "completo" ? " etiqueta-destaque" : ""}`,
        "",
        () => comecar(turno.nivel),
      );
      cupom.append(
        el("span", "etiqueta-nome", turno.nome),
        el("span", "etiqueta-detalhe", turno.detalhe),
        el("span", "etiqueta-codigo", "||||| || ||||| | ||||"),
      );
      tamanhos.append(cupom);
    }
    tamanhos.append(
      el(
        "p",
        "tamanhos-teclado",
        "Teclado: 1 aceitar o item, 2 questionar a escola, 3 trocar de loja, P pausa, Enter avança. Toque e leitor de tela funcionam em tudo.",
      ),
    );
    folha.append(colunaTerminal, tamanhos);
    palco.append(folha);
  }

  function desenharPlacar(): HTMLElement {
    const visor = el("div", "placar-lista");
    if (!partida) return visor;
    const p = placar(partida);
    const progresso = el("progress", "placar-progresso");
    progresso.max = partida.casos.length;
    progresso.value = partida.respostas.length;
    progresso.setAttribute(
      "aria-label",
      `Progresso: ${partida.respostas.length} de ${partida.casos.length} itens`,
    );
    visor.append(
      el("span", "placar-item", `Item ${Math.min(partida.indice + 1, partida.casos.length)} de ${partida.casos.length}`),
      el("span", "placar-item", `Acertos: ${p.acertos}`),
      el("span", "placar-item", `Sequência: ${partida.sequencia}`),
      el("span", "placar-item", `Pontos: ${p.pontos}`),
      el("span", "placar-item", `Economia: R$ ${(p.economiaCentavos / 100).toFixed(2).replace(".", ",")}`),
      progresso,
    );
    return visor;
  }

  function desenharJogo(): void {
    if (!partida) return desenharInicio();
    const caso = casoAtual(partida);
    if (!caso) return desenharFim();
    palco.append(desenharPlacar());

    const folha = el("section", "folha folha-item");
    const colunaTerminal = el("div", "folha-calculadora");
    const folhaLista = el("article", "folha-lista folha-item");
    folhaLista.append(
      el("p", "folha-cabeca", `Item · ${caso.local}`),
      el("h2", "folha-titulo", caso.titulo),
      el("p", "folha-texto", caso.cenario),
    );
    const dados = el("dl", "folha-dados");
    for (const [termo, valor] of [
      ["Preço na loja indicada", caso.combinado],
      ["Natureza do item", caso.cartao],
    ] as const) {
      const linha = el("div", "folha-dado");
      linha.append(el("dt", "", termo), el("dd", "", valor));
      dados.append(linha);
    }
    folhaLista.append(
      dados,
      el("p", "folha-pergunta", `Pergunta-chave: ${caso.perguntaChave}`),
    );
    const aparelho = calculadora([{ rotulo: "Outra loja / uso", valor: caso.visor }]);
    aparelho.setAttribute("aria-label", "Preço em outra loja ou uso do item");
    colunaTerminal.append(folhaLista, aparelho);

    const lado = el("div", "folha-lado");
    const caixaConferencias = el("fieldset", "confere-folha");
    caixaConferencias.append(el("legend", "", "Antes de decidir, confira (vale pontos)"));
    CONFERENCIAS.forEach((rotulo, indice) => {
      const item = el("label", "confere-linha");
      const marca = el("input", "");
      marca.type = "checkbox";
      marca.checked = conferencias[indice] ?? false;
      marca.disabled = fase !== "jogando";
      marca.addEventListener("change", () => {
        conferencias[indice] = marca.checked;
      });
      item.append(marca, el("span", "", rotulo));
      caixaConferencias.append(item);
    });
    lado.append(caixaConferencias);
    const teclas = el("div", "botoes-decisao");
    DECISOES.forEach((decisao, indice) => {
      const b = botao(`botao-decisao tecla-${decisao}`, "", () => decidir(decisao));
      b.append(
        el("span", "botao-numero", String(indice + 1)),
        el("span", "botao-nome", ROTULOS[decisao]),
      );
      b.disabled = fase !== "jogando";
      if (fase === "retorno" && ultimoRetorno?.decisaoCerta === decisao) {
        b.classList.add("botao-certo");
      }
      teclas.append(b);
    });
    lado.append(
      botao("botao-pausa", fase === "pausa" ? "Retomar" : "Pausar (P)", () => {
        fase = fase === "pausa" ? "jogando" : "pausa";
        desenhar();
      }),
    );
    folha.append(colunaTerminal, lado);
    palco.append(folha, el("p", "botoes-rotulo", "Sua decisão neste item"), teclas);

    if (fase === "pausa") {
      const aviso = el("section", "recado recado-pausa");
      aviso.setAttribute("role", "status");
      aviso.append(
        el("h2", "", "Sessão pausada"),
        el("p", "", "O item espera. Retome quando quiser, nada foi perdido."),
        botao("etiqueta-preco etiqueta-destaque", "Retomar a sessão", () => {
          fase = "jogando";
          desenhar();
        }),
      );
      palco.append(aviso);
    }

    if (fase === "retorno" && ultimoRetorno) {
      const retorno = el(
        "section",
        `recado ${ultimoRetorno.certa ? "recado-certo" : "recado-errado"}`,
      );
      retorno.setAttribute("role", "status");
      retorno.append(
        el(
          "h2",
          "",
          ultimoRetorno.certa
            ? `Decisão certa. Você fez ${ultimoRetorno.pontos} pontos neste item.`
            : `Decisão trocada: era ${ROTULOS[ultimoRetorno.decisaoCerta]}.`,
        ),
        el("p", "", `O sinal: ${caso.sinal}`),
        el("p", "", `O que fazer: ${caso.oQueFazer}`),
        botao(
          "etiqueta-preco etiqueta-destaque",
          partida.indice + 1 >= partida.casos.length ? "Fechar a lista" : "Próximo item",
          proximo,
        ),
      );
      palco.append(retorno);
    }
  }

  function desenharFim(): void {
    if (!partida) return desenharInicio();
    const p = placar(partida);
    const folhaLista = el("section", "folha-lista folha-fim");
    folhaLista.append(
      el("p", "folha-cabeca", "Folha final da lista · via da família"),
      el("h2", "folha-titulo", "Lista fechada"),
      el("p", "fim-placar", `${p.acertos} de ${p.total} acertos (${p.percentual}%)`),
      el("p", "fim-patente", `Patente: ${patente(p)} · ${p.pontos} de ${p.pontosMaximos} pontos`),
      el("p", "", veredito(p)),
      el("p", "", `Melhor sequência: ${p.melhorSequencia} decisões certas seguidas.`),
      el("p", "fim-economia", `Economia total do treino: R$ ${(p.economiaCentavos / 100).toFixed(2).replace(".", ",")} em itens questionados ou trocados de loja.`),
    );
    const tabela = el("ul", "fim-decisoes");
    for (const decisao of DECISOES) {
      const linha = p.porDecisao[decisao];
      tabela.append(el("li", "", `${ROTULOS[decisao]}: ${linha.acertos} de ${linha.total}`));
    }
    folhaLista.append(tabela);
    const revisao = el("div", "revisao");
    revisao.append(el("h3", "", "Revisão item a item"));
    for (const resposta of partida.respostas) {
      const caso = partida.casos.find((c) => c.id === resposta.casoId);
      if (!caso) continue;
      const item = el("article", `revisao-item ${resposta.certa ? "ok" : "troca"}`);
      item.append(
        el("h4", "", `${caso.titulo} · ${ROTULOS[caso.decisao]}`),
        el("p", "", caso.sinal),
      );
      revisao.append(item);
    }
    folhaLista.append(
      revisao,
      botao("etiqueta-preco etiqueta-destaque", "Nova lista completa", () => comecar("completo")),
      botao("etiqueta-preco", "Voltar ao início", () => {
        fase = "inicio";
        partida = null;
        desenhar();
      }),
    );
    palco.append(folhaLista);
  }

  function desenharCasos(): void {
    const caderno = el("section", "caderno-itens");
    caderno.append(
      el("p", "folha-cabeca", "Caderno dos itens"),
      el("h2", "caderno-titulo", "Itens e fonte"),
      el("p", "", FONTE.resumo),
      el(
        "p",
        "",
        "Os 18 itens são treino didático montado a partir da pesquisa e da lei citadas, com preços fictícios por item. O treino é reconhecer uso coletivo, marca imposta e preço dobrado antes de decidir.",
      ),
    );
    const buscaInput = el("input", "caderno-busca");
    buscaInput.type = "search";
    buscaInput.placeholder = "Buscar item, por exemplo: caderno";
    buscaInput.value = busca;
    buscaInput.setAttribute("aria-label", "Buscar item");
    buscaInput.addEventListener("input", () => {
      busca = buscaInput.value;
      desenhar();
      const novo = palco.querySelector<HTMLInputElement>(".caderno-busca");
      novo?.focus();
      novo?.setSelectionRange(novo.value.length, novo.value.length);
    });
    const seletor = el("select", "caderno-filtro");
    seletor.setAttribute("aria-label", "Filtrar por decisão");
    for (const [valor, rotulo] of [
      ["todas", "Todas as decisões"],
      ["pagar", "Aceitar o item"],
      ["conferir", "Questionar a escola"],
      ["recusar", "Trocar de loja"],
    ] as [Decisao | "todas", string][]) {
      const opcao = el("option", "", rotulo);
      opcao.value = valor;
      opcao.selected = filtro === valor;
      seletor.append(opcao);
    }
    seletor.addEventListener("change", () => {
      filtro = seletor.value as Decisao | "todas";
      desenhar();
    });
    const ferramentas = el("div", "caderno-ferramentas");
    ferramentas.append(buscaInput, seletor);
    caderno.append(ferramentas);

    const achados = filtrarCasos(busca, filtro, CASOS);
    if (achados.length === 0) {
      const vazio = el("div", "caderno-vazio");
      vazio.setAttribute("role", "status");
      vazio.append(
        el("p", "", "Nenhum item encontrado com essa busca."),
        botao("etiqueta-preco", "Limpar a busca", () => {
          busca = "";
          filtro = "todas";
          desenhar();
        }),
      );
      caderno.append(vazio);
    } else {
      const lista = el("div", "caderno-linhas");
      for (const caso of achados) {
        const linha = el("article", `linha-item linha-${caso.decisao}`);
        const texto = el("div", "linha-texto");
        texto.append(
          el("p", "linha-local", caso.local),
          el("h3", "", caso.titulo),
          el("p", "", caso.cenario),
          el("p", "", caso.sinal),
        );
        linha.append(texto, el("p", `selo-decisao carimbo-${caso.decisao}`, ROTULOS[caso.decisao]));
        lista.append(linha);
      }
      caderno.append(lista);
    }
    palco.append(caderno);
  }

  function desenharHistorico(): void {
    const registros = lerRegistros();
    const caderno = el("section", "caderno-itens");
    caderno.append(
      el("p", "folha-cabeca", "Caderno do treino"),
      el("h2", "caderno-titulo", "Meu histórico nesta sessão"),
    );
    if (avisoHistorico) {
      const erro = el("div", "caderno-erro");
      erro.setAttribute("role", "alert");
      erro.append(
        el("p", "", avisoHistorico),
        botao("etiqueta-preco", "Apagar e recomeçar o histórico", () => {
          try {
            registrosSessao.length = 0; window.localStorage.removeItem(CHAVE_HISTORICO);
          } catch {
            // Sem acesso ao armazenamento, a tela segue utilizável.
          }
          avisoHistorico = null;
          desenhar();
        }),
      );
      caderno.append(erro);
    }
    if (registros.length === 0) {
      const vazio = el("div", "caderno-vazio");
      vazio.setAttribute("role", "status");
      vazio.append(
        el("p", "", "Nenhuma lista registrada ainda. Jogue uma lista curta ou completa e o resultado aparece aqui."),
        botao("etiqueta-preco etiqueta-destaque", "Jogar agora", () => {
          secao = "jogar";
          desenhar();
        }),
      );
      caderno.append(vazio);
    } else {
      const lista = el("ul", "caderno-historico");
      for (const registro of registros) {
        const data = new Date(registro.data).toLocaleDateString("pt-BR");
        lista.append(
          el(
            "li",
            "",
            `${data} · sessão ${registro.nivel}: ${registro.acertos} de ${registro.total} (${registro.percentual}%)`,
          ),
        );
      }
      caderno.append(
        lista,
        botao("botao-pausa", "Apagar o histórico", () => {
          try {
            registrosSessao.length = 0; window.localStorage.removeItem(CHAVE_HISTORICO);
          } catch {
            avisoHistorico = "O navegador bloqueou a limpeza do histórico.";
          }
          desenhar();
        }),
      );
    }
    palco.append(caderno);
  }

  function desenhar(): void {
    for (const [id, b] of botoesSecao) {
      b.classList.toggle("indice-item-ativa", id === secao);
      b.setAttribute("aria-current", id === secao ? "page" : "false");
    }
    limpar(palco);
    if (secao === "casos") return desenharCasos();
    if (secao === "historico") return desenharHistorico();
    if (fase === "inicio") return desenharInicio();
    if (fase === "fim") return desenharFim();
    return desenharJogo();
  }

  document.addEventListener("keydown", (evento) => {
    if (secao !== "jogar") return;
    const alvo = evento.target as HTMLElement | null;
    if (alvo && (alvo.tagName === "INPUT" || alvo.tagName === "SELECT")) return;
    if (evento.key === "1") decidir("pagar");
    else if (evento.key === "2") decidir("conferir");
    else if (evento.key === "3") decidir("recusar");
    else if (evento.key.toLowerCase() === "p" && partida) {
      fase = fase === "pausa" ? "jogando" : "pausa";
      desenhar();
    } else if (evento.key === "Enter" && fase === "retorno") proximo();
  });

  desenhar();
}
