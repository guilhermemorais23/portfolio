// Demonstração do Gerenciador de OS.
// As telas são cópias paradas do sistema, com dados fictícios. A história de uma OS (0012) anda em 8 etapas:
// 1 pedida, 2 encaminhada, 3 a caminho, 4 no local, 5 em atendimento, 6 antes registrado, 7 finalizada, 8 validada.
const $ = (s, em = document) => em.querySelector(s);
const $$ = (s, em = document) => [...em.querySelectorAll(s)];
const palco = $("#tela");
const PEDIDO = "Leitor da entrada não reconhece a tag dos moradores";
const INICIO = { cliente: "cliente", admin: "admin", tecnico: "tecnico", rh: "rh-ponto" };
const FALTA = "Esta parte não está na demonstração.";
const zero = () => ({ etapa: 0, pedido: PEDIDO, assinaturas: {} });
let estado = zero();
try { estado = { ...zero(), ...JSON.parse(sessionStorage.getItem("os-demo")) }; } catch { /* começa do zero */ }
let telas = {};
let tela = "";
let filtroPendente = null;
let descendo = 0;

const perfilDe = (t) => t.split("-")[0];
const texto = (e) => (e.innerText || e.ariaLabel || e.title || "").replace(/\s+/g, " ").trim();
const seguro = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const guardar = () => sessionStorage.setItem("os-demo", JSON.stringify(estado));

function avisar(msg) {
  const p = document.createElement("p");
  p.textContent = msg;
  $("#avisos").replaceChildren(p);
  setTimeout(() => p.remove(), 4500);
}

const PASSOS = [
  ["Passo 1 de 5", "A cliente abre uma solicitação.", "cliente-nova-1"],
  ["Passo 2 de 5", "O admin edita a OS 0012 e escolhe a técnica Ana Souza.", "admin-os-0012"],
  ["Passo 3 de 5", "A técnica sai para o local.", "tecnico-os-0012"],
  ["Passo 3 de 5", "A técnica chega e finaliza o deslocamento.", "tecnico-os-0012"],
  ["Passo 3 de 5", "A técnica inicia o atendimento.", "tecnico-os-0012"],
  ["Passo 4 de 5", "A técnica registra o ANTES, com foto e parecer.", "tecnico-antes"],
  ["Passo 4 de 5", "A técnica registra o DEPOIS, colhe as assinaturas e finaliza.", "tecnico-depois"],
  ["Passo 5 de 5", "O admin (ou o RH) confere a OS 0012, valida e envia ao cliente.", "admin-os-0012"],
  ["Pronto", "A cliente vê o pedido como concluído.", "cliente-pedidos"],
];

async function buscar(nome) {
  const etapa = telas[nome].filter((e) => e <= estado.etapa).pop() ?? telas[nome][0];
  const r = await fetch(`telas/${nome}.${etapa}.html`);
  if (!r.ok) throw new Error(nome);
  let html = (await r.text()).replaceAll(PEDIDO, seguro(estado.pedido));
  for (const [arquivo, dados] of Object.entries(estado.assinaturas)) html = html.replaceAll(arquivo, dados);
  return html;
}

async function mostrar(nome) {
  if (!telas[nome]) nome = "login";
  const vez = ++descendo;
  try {
    const rhNoPonto = nome.startsWith("admin-ponto") && estado.perfil === "rh";
    const [html, menu] = await Promise.all([buscar(nome), rhNoPonto ? buscar("rh-ponto") : null]);
    if (vez !== descendo) return;
    palco.innerHTML = html;
    if (menu) {
      const molde = document.createElement("div");
      molde.innerHTML = menu;
      $("aside", palco).replaceWith($("aside", molde));
      $$("header button", palco).find((b) => texto(b) === "Nova OS")?.remove();
    }
    if (nome !== "login" && !rhNoPonto) estado.perfil = perfilDe(nome);
    tela = nome;
  } catch {
    avisar("Não consegui abrir esta tela. Confira a internet e tente de novo.");
    return;
  }
  if (nome === "login") prepararLogin();
  $("#perfil").value = estado.perfil ?? "cliente";
  const [titulo, fala, destino] = PASSOS[estado.etapa];
  $("#passo").innerHTML = `<b>${titulo}</b>${fala}`;
  $("#ir").hidden = tela === destino;
  scrollTo(0, 0);
  if (filtroPendente) { filtrar(filtroPendente); filtroPendente = null; }
  guardar();
}

function ir(nome) {
  if (!telas[nome]) return avisar(FALTA);
  if (location.hash === "#" + nome) return mostrar(nome);
  location.hash = nome;
}
function avancar(etapa, destino, msg) {
  estado.etapa = Math.max(estado.etapa, etapa);
  guardar();
  ir(destino);
  if (msg) avisar(msg);
}

function prepararLogin() {
  const caixa = document.createElement("div");
  caixa.className = "demo-perfis";
  caixa.innerHTML = "<p>Na demonstração, escolha um perfil:</p>" + [["cliente", "Cliente"], ["admin", "Admin"], ["tecnico", "Técnica"], ["rh", "RH"]].map(([v, n]) => `<button type="button" data-entrar="${v}">${n}</button>`).join("");
  $$("button", palco).find((b) => texto(b) === "Entrar").after(caixa);
}

// ---- listas: acha as linhas repetidas da tela para filtrar e buscar
function linhas() {
  const marca = /clientes|solicitantes/.test(tela) ? /Editar/ : /\d{4}-2026/;
  // A mesma lista pode existir duas vezes na tela: uma para o computador, outra para o celular.
  let maior = 1;
  let melhor = [];
  for (const e of $$("*", palco)) {
    const filhos = [...e.children].filter((f) => marca.test(f.textContent));
    if (filhos.length > maior) { maior = filhos.length; melhor = filhos; } else if (filhos.length === maior && maior > 1) melhor.push(...filhos);
  }
  return melhor;
}
const FILTROS = {
  "Solicitações do cliente": /Solicitação do cliente/, "Aguardando técnico": /Aguardando técnico/, "Aguardando validação": /Aguardando validação/,
  "Em andamento": /Em andamento/, "Em deslocamento": /Em deslocamento/, "Com pendência": /pendência/i, Pausada: /Pausada/, Pausadas: /Pausada/,
  "Página inicial": /Aberta|Pausada/, Todas: /./, Abertas: /Aberta|Em andamento|Pausada/, Pendências: /pendência/i,
  Finalizadas: /Finalizad|Validada|Aguardando validação/, Concluídas: /Concluída/, "Limpar filtros": /./,
};
function filtrar(nome) {
  let regra = FILTROS[nome];
  if (nome === "Abertas" && tela === "tecnico") regra = /Aberta/;
  linhas().forEach((l) => { l.hidden = !regra.test(l.textContent); });
  const bt = $$("button", palco).find((b) => texto(b).replace(/\s*\d+$/, "") === (nome === "Limpar filtros" ? "Todas" : nome));
  if (!bt) return;
  const ligado = [...bt.parentElement.children].find((b) => /bg-blue-(700|50)\b/.test(b.className.replace(/hover:\S+/g, "")));
  if (ligado && ligado !== bt) {
    [bt.className, ligado.className] = [ligado.className, bt.className];
    const [a, b] = [$("span", bt), $("span", ligado)];
    if (a && b) [a.className, b.className] = [b.className, a.className];
  }
}

function assinar(botao) {
  const quem = $$("label", palco).filter((l) => /^Assinatura d/.test(l.textContent) && l.compareDocumentPosition(botao) & 4).pop()?.textContent ?? "Assinatura";
  const folha = document.createElement("div");
  folha.className = "demo-assinar";
  folha.innerHTML = `<div><strong>${quem}</strong><button type="button">Limpar</button><button type="button">Fechar</button><button type="button">Salvar</button></div><canvas></canvas>`;
  document.body.append(folha);
  const c = $("canvas", folha);
  const [limpar, fechar, salvar] = $$("button", folha);
  const ctx = c.getContext("2d");
  let riscou = false;
  const zerar = () => { c.width = c.clientWidth; c.height = c.clientHeight; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = "#0f172a"; riscou = false; };
  zerar();
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); };
  c.onpointermove = (e) => { if (!e.buttons) return; ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); riscou = true; };
  limpar.onclick = zerar;
  fechar.onclick = () => folha.remove();
  salvar.onclick = () => {
    if (!riscou) return avisar("Assine antes de salvar.");
    const img = $("img", botao);
    const original = Object.entries(estado.assinaturas).find(([, d]) => d === img.getAttribute("src"))?.[0] ?? img.getAttribute("src");
    estado.assinaturas[original] = img.src = c.toDataURL("image/png");
    guardar();
    folha.remove();
  };
  fechar.focus();
}

function escolherTecnica(campo) {
  if ($(".demo-lista", palco)) return;
  const lista = document.createElement("div");
  lista.className = "demo-lista";
  lista.innerHTML = ["Ana Souza", "Bruno Lima", "Carlos Mendes", "Diego Alves"].map((n) => `<button type="button" data-tecnica="${n}">${n}</button>`).join("");
  campo.after(lista);
}

const PONTO = { "Equipe e hora extra": "", "Ficha e extrato": "-ficha", "Pedidos (2)": "-pedidos", "Folgas e feriados": "-folgas", "Importar planilha": "-importar" };
const FLUXO = {
  "Nova solicitação": () => ir("cliente-nova-1"),
  "Continuar": () => {
    const campo = $("textarea", palco);
    if (campo) {
      if (!campo.value.trim()) return avisar("Preencha a descrição do problema antes de continuar.");
      if (estado.etapa === 0) estado.pedido = campo.value.trim().slice(0, 300);
    }
    ir(tela === "cliente-nova-1" ? "cliente-nova-2" : "cliente-nova-3");
  },
  "Voltar etapa": () => ir(tela === "cliente-nova-3" ? "cliente-nova-2" : "cliente-nova-1"),
  "Enviar solicitação": () => estado.etapa === 0 ? avancar(1, "cliente", "Solicitação enviada para o admin.") : avisar("A demonstração acompanha um pedido por vez. Use Reiniciar para abrir outro."),
  "Salvar alterações": () => {
    if (estado.etapa === 1 && $("[placeholder='Selecione o técnico...']", palco)?.value !== "Ana Souza") return avisar("Escolha a técnica Ana Souza em Encaminhamento.");
    avancar(2, "admin-os-0012", "OS atualizada.");
  },
  "Iniciar deslocamento": () => etapaTecnica(2, 3, "Deslocamento iniciado."),
  "Finalizar deslocamento": () => etapaTecnica(3, 4, "Deslocamento finalizado."),
  "Iniciar atendimento": () => estado.etapa < 4 ? avisar("Primeiro registre o deslocamento.") : etapaTecnica(4, 5, "Atendimento iniciado."),
  "Registrar ANTES": () => estado.etapa === 5 && tela === "tecnico-os-0012" ? ir("tecnico-antes") : avisar(estado.etapa > 5 ? "O ANTES desta OS já foi registrado." : "Primeiro inicie o atendimento."),
  "Salvar ANTES e ir para DEPOIS": () => $("textarea", palco).value.trim() ? avancar(6, "tecnico-depois", "ANTES salvo.") : avisar("Preencha o parecer inicial."),
  "Registrar DEPOIS e Finalizar": () => ir("tecnico-depois"),
  "Finalizar e revisar envio": () => ir("tecnico-previa"),
  "Enviar para o admin": () => avancar(7, "tecnico", "OS enviada para o admin com sucesso!"),
  "Voltar para o serviço": () => ir("tecnico-os-0012"),
  "Validar e enviar": () => {
    if (!tela.endsWith("0012")) return avisar("A demonstração valida só a OS 0012.");
    if (estado.perfil === "rh") avancar(8, "rh-os-0012", "OS validada. Na demonstração, nada é enviado de verdade.");
    else ir("admin-confirmar");
  },
  "Confirmar envio": () => avancar(8, "admin-os-0012", "OS validada. Na demonstração, nada é enviado de verdade."),
  "Meu ponto": () => ir("tecnico-ponto"), "Ver meu ponto e o calendário do mês": () => ir("tecnico-ponto"), "Serviços": () => ir("tecnico"),
  "Nova OS": () => ir("admin-nova"), "Voltar ao Dashboard": () => ir("cliente"), "Resumo do dia": () => ir("admin"),
  "Ver todas": () => ir(estado.perfil === "cliente" ? "cliente-pedidos" : "admin-os"),
  "Atualizar": () => mostrar(tela), "Sair": () => ir("login"), "Entrar": () => ir("admin"),
  "Concluída": () => { filtroPendente = "Finalizadas"; ir("admin-servicos"); },
};
function etapaTecnica(de, para, msg) {
  if (estado.etapa !== de) return avisar(estado.etapa < 2 ? "Siga o passo a passo na barra de baixo." : FALTA);
  avancar(para, "tecnico-os-0012", msg);
}
function voltar() {
  const p = estado.perfil;
  if (tela === "admin-confirmar" || tela.startsWith("admin-editar")) return ir("admin-os-0012");
  if (/^tecnico-(antes|depois|previa)/.test(tela)) return ir("tecnico-os-0012");
  ir({ cliente: "cliente", tecnico: "tecnico", rh: "rh-servicos" }[p] ?? (/^admin-(os-\d|nova)/.test(tela) ? "admin-servicos" : "admin"));
}
function doMenu(href) {
  const rota = href.split("?")[0].split("/").filter(Boolean);
  if (rota[0] === "terceiro") return ir(rota[1] ? "cliente-pedidos" : "cliente");
  if (rota[0] === "tecnico") return ir("tecnico");
  ir((estado.perfil === "rh" ? "rh" : "admin") + (rota[1] ? "-" + rota[1] : ""));
}

palco.addEventListener("click", (ev) => {
  const alvo = ev.target.closest("a, button, [role=button], .demo-gaveta");
  if (!alvo) return;
  if (alvo.type === "submit" || alvo.tagName === "A") ev.preventDefault();
  if (alvo.disabled) return;
  if (alvo.className === "demo-gaveta") { if (ev.target === alvo) alvo.remove(); return; }
  const nome = texto(alvo);
  const base = nome.replace(/\s*\d+$/, "");
  if (alvo.dataset.entrar) return ir(INICIO[alvo.dataset.entrar]);
  if (alvo.dataset.tecnica) {
    $("[placeholder='Selecione o técnico...']", palco).value = "Ana Souza";
    alvo.parentElement.remove();
    if (alvo.dataset.tecnica !== "Ana Souza") avisar("Na demonstração, quem atende é a Ana Souza.");
    return;
  }
  const href = alvo.getAttribute("href");
  if (href?.startsWith("/")) return doMenu(href);
  if (href) return avisar("Na demonstração, mapa e telefone não abrem.");
  if (nome === "Abrir menu") {
    const g = document.createElement("div");
    g.className = "demo-gaveta";
    g.innerHTML = `<div>${$("aside", palco).innerHTML}</div>`;
    return palco.append(g);
  }
  if (nome === "Fechar menu") return $(".demo-gaveta")?.remove();
  if (nome in PONTO) return ir((nome === "Equipe e hora extra" && estado.perfil === "rh" ? "rh" : "admin") + "-ponto" + PONTO[nome]);
  if (/assinatura/i.test(nome) && $("img", alvo)) return assinar(alvo);
  if (/PDF/.test(nome)) return avisar("O PDF não é gerado na demonstração.");
  if (nome === "Aprovar" || nome === "Recusar") {
    const pedido = alvo.parentElement.parentElement;
    pedido.remove();
    return avisar(nome === "Aprovar" ? "Pedido aprovado." : "Pedido recusado.");
  }
  if (nome === "Editar" && tela === "tecnico-previa") return ir("tecnico-depois");
  if (nome === "Editar" && tela === "admin-os-0012") return estado.etapa < 7 ? ir(estado.etapa === 1 ? "admin-editar" : "admin-editar-ana") : avisar(FALTA);
  if (/^(Voltar|Cancelar)$/.test(nome) && (nome === "Voltar" || tela === "admin-confirmar")) return voltar();
  // Botões do serviço dentro da lista valem para a OS daquele cartão
  if (tela === "tecnico" && /^(Iniciar|Finalizar|Pausar)/.test(nome) && !linhas().find((l) => l.contains(alvo))?.textContent.includes("0012-2026")) return avisar("A demonstração segue a OS 0012.");
  if (FLUXO[nome] || FLUXO[base]) return (FLUXO[nome] ?? FLUXO[base])();
  if (FILTROS[base] && tela !== "admin") return filtrar(base);
  if (FILTROS[base]) { filtroPendente = base; return ir("admin-os"); }
  if (/pedidos esperando/.test(nome)) return ir("admin-ponto-pedidos");
  if (/endereços incompletos/.test(nome)) return ir("admin-enderecos");
  const linha = linhas().find((l) => l.contains(alvo));
  const os = (nome.match(/(\d{4})-\s?2026/) ?? (/^(Ver|Ver detalhes)$/.test(nome) ? linha?.textContent.match(/(\d{4})-2026/) : null))?.[1];
  if (os) return ir(estado.perfil === "cliente" ? "cliente-pedidos" : `${estado.perfil}-os-${os}`);
  if (/Ana Souza/.test(nome) || (nome === "Ver ficha" && /Ana Souza/.test(alvo.closest("tr, li, [role=row]")?.textContent ?? alvo.parentElement.parentElement.textContent))) return ir("admin-ponto-ficha");
  if (nome === "Ver ficha") return avisar("A demonstração abre a ficha da Ana Souza.");
  avisar(FALTA);
});
palco.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && ev.target.matches("[role=button]")) ev.target.click(); });
palco.addEventListener("submit", (ev) => { ev.preventDefault(); if (tela === "login") ir("admin"); });
palco.addEventListener("focusin", (ev) => { if (ev.target.matches("[placeholder='Selecione o técnico...']") && tela === "admin-editar") escolherTecnica(ev.target); });
palco.addEventListener("input", (ev) => {
  if (!/pesquis|busca/i.test(ev.target.placeholder ?? "")) return;
  const termo = ev.target.value.trim().toLowerCase();
  linhas().forEach((l) => { l.hidden = !l.textContent.toLowerCase().includes(termo); });
});
palco.addEventListener("click", (ev) => { if (ev.target.matches("input[type=file]") || ev.target.closest("label")?.querySelector("input[type=file]")) { ev.preventDefault(); avisar("A foto já vem de exemplo na demonstração."); } }, true);

$("#ir").onclick = () => ir(PASSOS[estado.etapa][2]);
$("#perfil").onchange = (ev) => ir(INICIO[ev.target.value]);
$("#reiniciar").onclick = () => { estado = zero(); guardar(); ir("login"); };
addEventListener("hashchange", () => mostrar(location.hash.slice(1) || "login"));
fetch("telas/indice.json").then((r) => r.json()).then((i) => { telas = i; mostrar(location.hash.slice(1) || "login"); });
