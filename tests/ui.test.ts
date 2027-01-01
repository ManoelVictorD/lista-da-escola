import { beforeEach, describe, expect, it } from "vitest";
import { montarApp } from "../src/ui/app";

function montar(): HTMLElement {
  document.body.replaceChildren();
  const raiz = document.createElement("div");
  raiz.id = "app";
  raiz.dataset.estado = "carregando";
  raiz.setAttribute("aria-busy", "true");
  document.body.append(raiz);
  montarApp(raiz);
  return raiz;
}

function clicarPorTexto(raiz: HTMLElement, trecho: string): void {
  const botoes = [...raiz.querySelectorAll("button")];
  const alvo = botoes.find((b) => b.textContent?.includes(trecho));
  if (!alvo) throw new Error(`Botão não encontrado: ${trecho}`);
  alvo.click();
}

describe("interface", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("sai do carregando e mostra título, aviso e níveis", () => {
    const raiz = montar();
    expect(raiz.dataset.estado).toBe("pronto");
    expect(raiz.getAttribute("aria-busy")).toBe("false");
    expect(raiz.textContent).toContain("Lista da Escola");
    expect(raiz.textContent).toContain("Sem cadastro, 100% local");
    expect(raiz.textContent).toContain("Lista completa");
  });

  it("joga um item, confere, recebe retorno e avança", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    expect(raiz.textContent).toContain("Sua decisão neste item");
    expect(raiz.textContent).toContain("Outra loja / uso");
    const marcas = raiz.querySelectorAll<HTMLInputElement>(".confere-linha input");
    expect(marcas).toHaveLength(3);
    marcas[0]!.click();
    marcas[1]!.click();
    clicarPorTexto(raiz, "Questionar a escola");
    expect(raiz.textContent).toMatch(/Decisão (certa|trocada)/);
    expect(raiz.textContent).toContain("O sinal:");
    expect(raiz.textContent).toContain("O que fazer:");
    clicarPorTexto(raiz, "Próximo item");
    expect(raiz.textContent).toContain("Item 2 de 6");
  });

  it("pausa e retoma sem perder o item", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    clicarPorTexto(raiz, "Pausar");
    expect(raiz.textContent).toContain("Sessão pausada");
    clicarPorTexto(raiz, "Retomar a sessão");
    expect(raiz.textContent).toContain("Sua decisão neste item");
    expect(raiz.textContent).toContain("Outra loja / uso");
    const marcas = raiz.querySelectorAll<HTMLInputElement>(".confere-linha input");
    expect(marcas).toHaveLength(3);
    marcas[0]!.click();
    marcas[1]!.click();
  });

  it("teclado decide com 1, 2 e 3", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "2" }));
    expect(raiz.textContent).toMatch(/Decisão (certa|trocada)/);
  });

  it("aba de casos busca, filtra e mostra vazio com recuperação", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Itens e fonte");
    expect(raiz.textContent).toContain("Procon-RJ");
    const busca = raiz.querySelector<HTMLInputElement>(".caderno-busca")!;
    busca.value = "xyz-inexistente";
    busca.dispatchEvent(new Event("input", { bubbles: true }));
    expect(raiz.textContent).toContain("Nenhum item encontrado");
    clicarPorTexto(raiz, "Limpar a busca");
    expect(raiz.querySelectorAll(".linha-item")).toHaveLength(18);
  });

  it("histórico vazio convida a jogar e registro antigo em claro é apagado", () => {
    window.localStorage.setItem("lista-da-escola:historico:v1", "{quebrado");
    const raiz = montar();
    clicarPorTexto(raiz, "Meu histórico");
    expect(raiz.textContent).toContain("Nenhuma lista registrada");
    expect(window.localStorage.getItem("lista-da-escola:historico:v1")).toBeNull();
  });

  it("termina a lista curta, mostra lista fechada e salva histórico", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    for (let i = 0; i < 6; i += 1) {
      clicarPorTexto(raiz, "Aceitar o item");
      clicarPorTexto(raiz, i === 5 ? "Fechar a lista" : "Próximo item");
    }
    expect(raiz.textContent).toContain("Lista fechada");
    expect(raiz.textContent).toContain("Patente:");
    expect(raiz.textContent).toContain("Revisão item a item");
    clicarPorTexto(raiz, "Meu histórico");
    expect(raiz.textContent).toContain("sessão curto");
  });

  it("texto de item entra como texto, nunca como HTML", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Itens e fonte");
    expect(raiz.querySelectorAll("script")).toHaveLength(0);
    expect(raiz.innerHTML).not.toContain("onerror");
  });
});

describe("interface, caminhos restantes", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("treino livre termina sem salvar histórico e volta ao início", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Treino livre");
    for (let i = 0; i < 18; i += 1) {
      clicarPorTexto(raiz, "Trocar de loja");
      clicarPorTexto(raiz, i === 17 ? "Fechar a lista" : "Próximo item");
    }
    expect(raiz.textContent).toContain("Lista fechada");
    clicarPorTexto(raiz, "Meu histórico");
    expect(raiz.textContent).toContain("Nenhuma lista registrada");
    clicarPorTexto(raiz, "Jogar");
    clicarPorTexto(raiz, "Voltar ao início");
    expect(raiz.textContent).toContain("Como funciona o treino");
  });

  it("nova lista completa a partir da lista fechada", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    for (let i = 0; i < 6; i += 1) {
      clicarPorTexto(raiz, "Questionar a escola");
      clicarPorTexto(raiz, i === 5 ? "Fechar a lista" : "Próximo item");
    }
    clicarPorTexto(raiz, "Nova lista completa");
    expect(raiz.textContent).toContain("Item 1 de 12");
  });

  it("filtro por decisão e busca com resultado", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Itens e fonte");
    const seletor = raiz.querySelector<HTMLSelectElement>(".caderno-filtro")!;
    seletor.value = "conferir";
    seletor.dispatchEvent(new Event("change", { bubbles: true }));
    expect(raiz.querySelectorAll(".linha-item")).toHaveLength(6);
    const busca = raiz.querySelector<HTMLInputElement>(".caderno-busca")!;
    busca.value = "toner";
    busca.dispatchEvent(new Event("input", { bubbles: true }));
    expect(raiz.querySelectorAll(".linha-item")).toHaveLength(1);
  });

  it("Enter avança no retorno e P pausa e retoma", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "p" }));
    expect(raiz.textContent).toContain("Sessão pausada");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "p" }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "1" }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(raiz.textContent).toContain("Item 2 de 6");
  });

  it("apagar o histórico da sessão volta ao estado vazio", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    for (let i = 0; i < 6; i += 1) {
      clicarPorTexto(raiz, "Aceitar o item");
      clicarPorTexto(raiz, i === 5 ? "Fechar a lista" : "Próximo item");
    }
    clicarPorTexto(raiz, "Meu histórico");
    expect(raiz.textContent).toContain("sessão curto");
    clicarPorTexto(raiz, "Apagar o histórico");
    expect(raiz.textContent).toContain("Nenhuma lista registrada");
    expect(window.localStorage.getItem("lista-da-escola:historico:v1")).toBeNull();
  });

  it("limpeza bloqueada pelo navegador avisa e permite recomeçar", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    for (let i = 0; i < 6; i += 1) {
      clicarPorTexto(raiz, "Aceitar o item");
      clicarPorTexto(raiz, i === 5 ? "Fechar a lista" : "Próximo item");
    }
    clicarPorTexto(raiz, "Meu histórico");
    const original = Storage.prototype.removeItem;
    Storage.prototype.removeItem = () => {
      throw new Error("bloqueado");
    };
    try {
      clicarPorTexto(raiz, "Apagar o histórico");
      expect(raiz.textContent).toContain("bloqueou a limpeza");
      clicarPorTexto(raiz, "Apagar e recomeçar o histórico");
      expect(raiz.textContent).not.toContain("bloqueou a limpeza");
    } finally {
      Storage.prototype.removeItem = original;
    }
  });

  it("histórico da sessão não persiste placar em claro", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Meu histórico");
    expect(raiz.textContent).toContain("Meu histórico nesta sessão");
    expect(window.localStorage.getItem("lista-da-escola:historico:v1")).toBeNull();
  });
});

describe("regressão AUD-01 2026-12-22: arquétipo do alto-risco-ou-nao não volta", () => {
  it("sem caixa de herói, abas, grade de vereditos nem botões de sessão do molde antigo", () => {
    const raiz = montar();
    // Esqueleto reprovado (semelhança 0,8485): header em caixa com selo
    // no topo, abas, "Como funciona" em 3 cartões e 3 botões de sessão.
    expect(raiz.querySelector("header")).toBeNull();
    for (const classe of ["cabecalho", "faixa", "selo-lei", "abas", "aba", "painel", "regras", "regra", "niveis", "nivel", "teclado"]) {
      expect(raiz.querySelector(`.${classe}`), classe).toBeNull();
    }
    // Identidade própria: capa lateral, indice numerada, folha-lista
    // serrilhado, calculadora e cupons de turno.
    expect(raiz.querySelector("aside.capa")).not.toBeNull();
    expect(raiz.querySelectorAll(".indice-item")).toHaveLength(3);
    expect(raiz.querySelector(".folha-inicio")).not.toBeNull();
    expect(raiz.querySelector(".calculadora")).not.toBeNull();
    expect(raiz.querySelectorAll(".etiqueta-preco")).toHaveLength(3);
    expect(raiz.querySelector("h1")?.closest("aside")).not.toBeNull();
  });

  it("item usa folha da lista, calculadora e botões físicos, sem cartão do molde antigo", () => {
    const raiz = montar();
    clicarPorTexto(raiz, "Lista curta");
    expect(raiz.querySelector(".cena-card")).toBeNull();
    expect(raiz.querySelector(".decisao-btn")).toBeNull();
    expect(raiz.querySelector(".folha-item")).not.toBeNull();
    expect(raiz.querySelectorAll(".botao-decisao")).toHaveLength(3);
  });
});
