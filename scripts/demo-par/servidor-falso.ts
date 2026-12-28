// "Servidor" da demo: responde os pedidos do app dentro do próprio navegador.
// Todos os números saem da mesma lista de lançamentos, então as telas batem
// entre si. Dados fictícios; recarregar a página volta tudo ao começo.

// O relógio da demo fica sempre no dia 22 do mês atual, com o mês já andado.
const DateReal = Date;
const agora = new DateReal();
const alvo = new DateReal(agora.getFullYear(), agora.getMonth(), 22, 10, 30);
const desvio = alvo.getTime() - agora.getTime();
class DateDemo extends DateReal {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(DateReal.now() + desvio);
    else super(...(args as [number]));
  }
  static now() {
    return DateReal.now() + desvio;
  }
}
globalThis.Date = DateDemo as DateConstructor;

const EU = "voce";
const ANA = "ana";
const MINHA = "conta-minha";
const NOSSA = "conta-nossa";
const DA_ANA = "conta-ana";
const doisDigitos = (n: number) => String(n).padStart(2, "0");
const dinheiro = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
const soma = (lista: number[]) => Math.round(lista.reduce((a, b) => a + b, 0) * 100) / 100;
const HOJE = `${alvo.getFullYear()}-${doisDigitos(alvo.getMonth() + 1)}-22`;
const MES = HOJE.slice(0, 7);

function outroMes(mes: string, passo: number) {
  const [a, m] = mes.split("-").map(Number);
  const d = new DateReal(a, m - 1 + passo, 1);
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}`;
}
function noDia(mes: string, dia: number) {
  const [a, m] = mes.split("-").map(Number);
  return `${mes}-${doisDigitos(Math.min(dia, new DateReal(a, m, 0).getDate()))}`;
}
const dias = (de: string, ate: string) =>
  Math.round((DateReal.parse(`${ate}T12:00:00Z`) - DateReal.parse(`${de}T12:00:00Z`)) / 86400000);

let contador = 0;
const novoId = (prefixo: string) => `${prefixo}-${++contador}`;

// ---------------------------------------------------------------- dados
const categorias = [
  ["moradia", "Moradia", "🏠"], ["alimentacao", "Alimentação", "🍽️"], ["transporte", "Transporte", "🚗"],
  ["saude", "Saúde", "💊"], ["lazer", "Lazer", "🎬"], ["fixas", "Contas Fixas", "🧾"],
  ["educacao", "Educação", "📚"], ["salario", "Salário", "💼"], ["extra", "Renda extra", "✨"],
].map(([id, name, emoji]) => ({
  id, name, emoji, type: id === "salario" || id === "extra" ? "income" : "expense", parentId: null as string | null,
  isDefault: true, groupId: null,
}));

interface Lancamento {
  id: string; description: string; amount: string; transactionType: "expense" | "income"; occurredAt: string;
  categoryId: string | null; accountId: string; payerId: string; paymentMethod: string | null;
  splitType: "none" | "equal"; isSettled: boolean; recurringGroupId: string | null; transferKind: string | null;
  goalId: string | null; cardId: string | null; tags: string[]; linkKind: string | null;
}
const lancamentos: Lancamento[] = [];
function lancar(dados: Partial<Lancamento> & { description: string; amount: number | string; occurredAt: string }) {
  const item: Lancamento = {
    id: novoId("tx"), transactionType: "expense", categoryId: null, accountId: MINHA, payerId: EU, paymentMethod: "pix",
    splitType: "none", isSettled: false, recurringGroupId: null, transferKind: null, goalId: null, cardId: null, tags: [],
    linkKind: null, ...dados, amount: dinheiro(Number(dados.amount)),
  };
  lancamentos.push(item);
  return item;
}

const nubank = { id: "nubank", name: "Nubank", closingDay: 21, dueDay: 28, limit: 4000, color: "rosa", scope: "personal" };
const inter = { id: "inter", name: "Inter", closingDay: 28, dueDay: 5, limit: 2500, color: "azul", scope: "joint" };
const cartoes = [nubank, inter];
interface Compra { id: string; cardId: string; description: string; amount: number; categoryId: string | null; buyerId: string; purchaseDate: string; month: string; n: number; de: number }
const compras: Compra[] = [];
const pagasNoCartao = new Map<string, { id: string; amount: string; paidAt: string }[]>();
const vencimento = (c: typeof nubank, mes: string) => noDia(mes, c.dueDay);
// Mês da fatura em que a compra entra (o do vencimento).
function mesDaFatura(c: typeof nubank, data: string) {
  const fecha = Number(data.slice(8)) > c.closingDay ? outroMes(data.slice(0, 7), 1) : data.slice(0, 7);
  return c.dueDay > c.closingDay ? fecha : outroMes(fecha, 1);
}
function comprar(cardId: string, description: string, total: number, categoryId: string | null, purchaseDate: string, buyerId = EU, de = 1) {
  const cartao = cartoes.find((c) => c.id === cardId)!;
  const primeira = mesDaFatura(cartao, purchaseDate);
  for (let n = 1; n <= de; n++) {
    compras.push({ id: novoId("compra"), cardId, description, amount: total / de, categoryId, buyerId, purchaseDate, month: outroMes(primeira, n - 1), n, de });
  }
}

for (let passo = -5; passo <= 0; passo++) {
  const mes = outroMes(MES, passo);
  const v = 1 + ((passo + 5) % 3) * 0.07; // cada mês um pouco diferente
  const ate = passo === 0 ? 22 : 31;
  const põe = (dia: number, description: string, amount: number, categoryId: string, resto: Partial<Lancamento> = {}) => {
    if (dia <= ate) lancar({ description, amount: Math.round(amount * v * 10) / 10, categoryId, occurredAt: noDia(mes, dia), ...resto });
  };
  const dividido = { accountId: NOSSA, splitType: "equal" as const, isSettled: passo < 0 };
  lancar({ description: "Salário", amount: 5200, transactionType: "income", categoryId: "salario", occurredAt: noDia(mes, 5) });
  if (passo % 2 !== 0) lancar({ description: "Freela", amount: 650, transactionType: "income", categoryId: "extra", occurredAt: noDia(mes, 17) });
  lancar({ description: "Aluguel", amount: 1500, categoryId: "moradia", occurredAt: noDia(mes, 5), recurringGroupId: "aluguel", ...dividido });
  põe(2, "Farmácia", 48.9, "saude", { paymentMethod: "debit" });
  põe(6, "Mercado da semana", 312.4, "alimentacao", { ...dividido, paymentMethod: "debit" });
  põe(8, "Gasolina", 160, "transporte", { paymentMethod: "debit" });
  põe(9, "Energia", 184.6, "fixas", { ...dividido, payerId: ANA });
  põe(10, "Academia", 99.9, "saude", { recurringGroupId: "academia" });
  põe(12, "Feira", 86.5, "alimentacao", { ...dividido, payerId: ANA });
  põe(14, "Cinema", 72, "lazer", { ...dividido });
  põe(16, "Padaria", 24.8, "alimentacao");
  põe(18, "Uber", 31.7, "transporte");
  põe(20, "Mercado da semana", 268.9, "alimentacao", { ...dividido, payerId: ANA });
  põe(21, "Almoço", 38.5, "alimentacao", { paymentMethod: "debit" });
  põe(22, "Café", 14.5, "alimentacao");
  comprar("nubank", "Restaurante", 118.4 * v, "alimentacao", noDia(mes, 7));
  comprar("nubank", "Streaming", 55.9, "lazer", noDia(mes, 11));
  comprar("inter", "Material de limpeza", 94.2 * v, "moradia", noDia(mes, 13), ANA);
}
comprar("nubank", "Tênis", 480, "lazer", noDia(MES, 4), EU, 3);
comprar("inter", "Air fryer", 420, "moradia", noDia(MES, 15), EU, 4);

const contasFixas = [
  { id: "aluguel", accountId: NOSSA, accountType: "joint", categoryId: "moradia", description: "Aluguel", amount: 1500, dayOfMonth: 5, splitType: "equal" },
  { id: "internet", accountId: NOSSA, accountType: "joint", categoryId: "fixas", description: "Internet", amount: 109.9, dayOfMonth: 23, splitType: "equal" },
  { id: "academia", accountId: MINHA, accountType: "personal", categoryId: "saude", description: "Academia", amount: 99.9, dayOfMonth: 10, splitType: "none" },
].map((b) => ({
  ...b, amount: dinheiro(b.amount), expectedAmount: b.amount, lastPaidAmount: b.amount, amountMode: "fixed", remindDaysBefore: 3,
  transactionType: "expense", isActive: true, lastGeneratedMonth: b.dayOfMonth <= 22 ? MES : outroMes(MES, -1),
}));

const sofa = {
  id: "sofa", scope: "joint", name: "Sofá", description: null, totalAmount: "2100.00", installmentsCount: 10,
  startMonth: outroMes(MES, -3), dueDay: 15, categoryId: "moradia",
  installments: Array.from({ length: 10 }, (_, i) => {
    const referenceMonth = outroMes(MES, i - 3);
    return { id: `sofa-${i + 1}`, installmentNumber: i + 1, amount: "210.00", isPaid: i < 4, referenceMonth, dueDate: noDia(referenceMonth, 15) };
  }),
};
const dividas = [sofa];
for (const p of sofa.installments.filter((i) => i.isPaid)) {
  lancar({ description: `Sofá ${p.installmentNumber}/10`, amount: 210, categoryId: "moradia", occurredAt: p.dueDate, accountId: NOSSA, linkKind: "debt_installment" });
}
const divida = (d: typeof sofa) => {
  const pagas = d.installments.filter((i) => i.isPaid);
  const valor = Number(d.installments[0].amount);
  return { ...d, paidCount: pagas.length, remainingCount: d.installments.length - pagas.length, paidAmount: pagas.length * valor, remainingAmount: (d.installments.length - pagas.length) * valor };
};

const metas = [
  { id: "viagem", name: "Viagem pro Nordeste", emoji: "🏖️", targetAmount: "8000.00", currentAmount: "4200.00", deadline: noDia(outroMes(MES, 7), 20) },
  { id: "reserva", name: "Reserva de emergência", emoji: "🛟", targetAmount: "15000.00", currentAmount: "6300.00", deadline: null as string | null },
].map((m) => ({ ...m, photoDataUrl: null, achievedAt: null as string | null, items: [] as unknown[] }));
const aportes = new Map<string, { id: string; userId: string; amount: string; itemName: string | null; accountId: string | null; createdAt: number }[]>(
  metas.map((m) => [m.id, [
    { id: novoId("aporte"), userId: EU, amount: dinheiro(Number(m.currentAmount) * 0.6), itemName: null, accountId: null, createdAt: alvo.getTime() - 40 * 86400000 },
    { id: novoId("aporte"), userId: ANA, amount: dinheiro(Number(m.currentAmount) * 0.4), itemName: null, accountId: null, createdAt: alvo.getTime() - 12 * 86400000 },
  ]])
);

const emprestimos = [
  { id: "joao", direction: "lent", personName: "João", amount: "800.00", lentAt: noDia(outroMes(MES, -1), 10), dueDate: noDia(outroMes(MES, 1), 10), note: "Conserto do carro", received: "300.00",
    repayments: [{ id: "rep-1", amount: "300.00", receivedAt: noDia(MES, 10), accountId: null }] },
];
const emprestimo = (l: (typeof emprestimos)[number]) => {
  const falta = Number(l.amount) - Number(l.received);
  return { ...l, accountId: null, status: falta > 0 ? "open" : "paid", interest: "0.00", totalOwed: l.amount, interestRateMonthly: null, installmentAmount: null,
    remaining: dinheiro(falta), remainingAtDue: dinheiro(falta), isOverdue: false, ownerUserId: EU, isMine: true };
};

let teto = 3800;
const tetos = new Map<string, number>([["alimentacao", 1100], ["moradia", 2000], ["transporte", 400], ["lazer", 350], ["saude", 250]]);
let modulos: Record<string, boolean> = { cards: true, payables: true, debts: true, loans: true, goals: true, investments: false, reports: true, sheet: true };
let avisosLidos = false;

// ---------------------------------------------------------------- contas
const tipoDaConta = (id: string) => (id === NOSSA ? "joint" : "personal");
const visivel = (t: Lancamento) => t.accountId !== DA_ANA;
function linha(t: Lancamento) {
  const c = categorias.find((x) => x.id === t.categoryId);
  return { ...t, categoryName: c?.name ?? null, categoryEmoji: c?.emoji ?? null, accountType: tipoDaConta(t.accountId), isPrivate: false,
    securedCardId: null, loanId: null, hasReceipt: false, createdAt: DateReal.parse(`${t.occurredAt}T12:00:00Z`) };
}
// Compra no cartão conta como gasto no mês da compra/parcela.
function comprasComoLancamentos(): Lancamento[] {
  return compras.map((c) => {
    const occurredAt = c.n === 1 ? c.purchaseDate : noDia(outroMes(c.purchaseDate.slice(0, 7), c.n - 1), Number(c.purchaseDate.slice(8)));
    return { id: c.id, description: c.de > 1 ? `${c.description} ${c.n}/${c.de}` : c.description, amount: dinheiro(c.amount), transactionType: "expense", occurredAt,
      categoryId: c.categoryId, accountId: c.cardId === "inter" ? NOSSA : MINHA, payerId: c.buyerId, paymentMethod: "credit", splitType: "none", isSettled: true,
      recurringGroupId: null, transferKind: null, goalId: null, cardId: c.cardId, tags: [], linkKind: "card_purchase" };
  });
}
const todos = () => [...lancamentos, ...comprasComoLancamentos()].filter(visivel).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.id.localeCompare(a.id, "pt", { numeric: true }));
const doMes = (mes: string, escopo = "visible") =>
  todos().filter((t) => t.occurredAt.startsWith(mes) && (escopo !== "joint" || t.accountId === NOSSA));
const eGasto = (t: Lancamento) => t.transactionType === "expense" && !t.transferKind && t.linkKind !== "card_payment";

function resumo(mes: string, escopo?: string) {
  const porCategoria = new Map<string | null, number>();
  for (const t of doMes(mes, escopo).filter(eGasto)) porCategoria.set(t.categoryId, (porCategoria.get(t.categoryId) ?? 0) + Number(t.amount));
  const byCategory = [...porCategoria].map(([categoryId, total]) => {
    const c = categorias.find((x) => x.id === categoryId);
    return { categoryId, categoryName: c?.name ?? null, categoryEmoji: c?.emoji ?? null, total: dinheiro(total) };
  }).sort((a, b) => Number(b.total) - Number(a.total));
  const byPayer = membros.map((m) => ({ payerId: m.id, total: dinheiro(soma(doMes(mes, escopo).filter((t) => eGasto(t) && t.payerId === m.id).map((t) => Number(t.amount)))) }));
  return { month: mes, total: dinheiro(soma(byCategory.map((c) => Number(c.total)))), byCategory, byPayer };
}
function totais(mes: string, escopo?: string) {
  const lista = doMes(mes, escopo);
  const valor = (f: (t: Lancamento) => boolean) => soma(lista.filter(f).map((t) => Number(t.amount)));
  const income = valor((t) => t.transactionType === "income" && !t.transferKind);
  const expense = valor(eGasto);
  return { month: mes, income, expense, net: soma([income, -expense]), savedInCards: 0, lentOut: 0,
    onCard: valor((t) => t.linkKind === "card_purchase"), cardPaid: valor((t) => t.linkKind === "card_payment") };
}
function ano(year: string, escopo?: string) {
  const months = Array.from({ length: 12 }, (_, i) => totais(`${year}-${doisDigitos(i + 1)}`, escopo)).map((t) => ({ month: t.month, income: dinheiro(t.income), expense: dinheiro(t.expense) }));
  return { year: Number(year), months, totalIncome: dinheiro(soma(months.map((m) => Number(m.income)))), totalExpense: dinheiro(soma(months.map((m) => Number(m.expense)))) };
}
const mexe = (t: Lancamento) => (t.transactionType === "income" ? 1 : -1) * Number(t.amount);
const mudou = (conta: string) => soma(lancamentos.filter((t) => t.accountId === conta).map(mexe));
// Saldo de hoje escolhido; o começo é o que falta pra chegar nele.
const saldoInicial: Record<string, number> = { [MINHA]: 3420.5 - mudou(MINHA), [NOSSA]: 1865.3 - mudou(NOSSA) };
const saldo = (conta: string) => soma([saldoInicial[conta], mudou(conta)]);
const membros = [{ id: EU, displayName: "Rafael", photoDataUrl: null }, { id: ANA, displayName: "Ana", photoDataUrl: null }];
function grupo() {
  return {
    group: { id: "grupo", nickname: "Rafael e Ana", emoji: "🏡" }, pendingInviteToken: null, members: membros,
    accounts: [
      { id: MINHA, type: "personal", name: "Minha conta", emoji: "👤", ownerUserId: EU, balance: saldo(MINHA) },
      { id: NOSSA, type: "joint", name: "Nossa conta", emoji: "🏡", ownerUserId: null, balance: saldo(NOSSA) },
    ],
  };
}
function quemDeve() {
  let anaDeve = 0;
  for (const t of lancamentos) if (t.splitType === "equal" && !t.isSettled) anaDeve += (t.payerId === EU ? 1 : -1) * Number(t.amount) / 2;
  const amount = Math.abs(soma([anaDeve]));
  if (amount < 0.01) return { balances: [] };
  return { balances: [anaDeve > 0 ? { fromUserId: ANA, toUserId: EU, amount } : { fromUserId: EU, toUserId: ANA, amount }] };
}
function fatura(c: typeof nubank, mes: string) {
  const itens = compras.filter((x) => x.cardId === c.id && x.month === mes);
  const total = soma(itens.map((x) => x.amount));
  const dueDate = vencimento(c, mes);
  const antiga = dueDate < HOJE;
  const payments = pagasNoCartao.get(`${c.id}:${mes}`) ?? (antiga && total > 0 ? [{ id: "antigo", amount: dinheiro(total), paidAt: dueDate }] : []);
  const pago = soma(payments.map((p) => Number(p.amount)));
  const falta = Math.max(0, soma([total, -pago]));
  const status = total === 0 ? "empty" : falta === 0 ? "paid" : pago > 0 ? "partial" : "open";
  return { month: mes, dueDate, total: dinheiro(total), isPaid: total > 0 && falta === 0, status, paid: dinheiro(pago), remaining: dinheiro(falta), carryIn: "0.00", carriedOut: "0.00", payments,
    byPerson: membros.map((m) => ({ userId: m.id, total: dinheiro(soma(itens.filter((x) => x.buyerId === m.id).map((x) => x.amount))) })),
    purchases: itens.map((x) => ({ id: x.id, description: x.description, amount: dinheiro(x.amount), categoryId: x.categoryId, buyerId: x.buyerId, purchaseDate: x.purchaseDate, installmentNumber: x.n, installmentsCount: x.de })) };
}
const mesesDoCartao = (c: typeof nubank) => [...new Set(compras.filter((x) => x.cardId === c.id).map((x) => x.month))].sort();
function cartao(c: typeof nubank) {
  const abertas = mesesDoCartao(c).map((m) => fatura(c, m)).filter((f) => Number(f.remaining) > 0);
  const atual = abertas[0] ?? fatura(c, MES);
  const usado = soma(abertas.map((f) => Number(f.remaining)));
  let livre = c.limit - usado;
  return { ...c, ownerUserId: c.scope === "personal" ? EU : null, limit: dinheiro(c.limit), limitUsed: dinheiro(usado), limitType: "normal", securedFromAccount: false, currentStatement: atual,
    limitReleases: abertas.map((f) => ({ month: f.month, dueDate: f.dueDate, amount: f.remaining, availableAfter: dinheiro((livre += Number(f.remaining))) })) };
}
function aPagar() {
  const itens: Record<string, unknown>[] = [];
  for (const c of cartoes) {
    const card = cartao(c);
    for (const f of card.limitReleases.filter((x) => dias(HOJE, x.dueDate) <= 30)) {
      itens.push({ id: `card-${c.id}-${f.month}`, kind: "card", title: `Fatura ${c.name}`, amount: Number(f.amount), dueDate: f.dueDate, isPaid: false,
        pay: { type: "card", cardId: c.id, month: f.month }, link: "/cards",
        card: { closingDay: c.closingDay, limitFree: Number(card.limit) - Number(card.limitUsed), ownerUserId: card.ownerUserId, name: c.name, color: c.color } });
    }
  }
  for (const d of dividas.map(divida)) for (const p of d.installments) {
    if (p.isPaid ? !p.dueDate.startsWith(MES) : dias(HOJE, p.dueDate) > 30) continue;
    itens.push({ id: `debt-${d.id}-${p.id}`, kind: "debt", title: d.name, amount: Number(p.amount), dueDate: p.dueDate, isPaid: p.isPaid,
      pay: { type: "debt", debtId: d.id, installmentId: p.id }, link: "/a-pagar?aba=dividas",
      debt: { installmentNumber: p.installmentNumber, installmentsCount: d.installmentsCount, paidCount: d.paidCount, remainingAmount: d.remainingAmount } });
  }
  for (const b of contasFixas) {
    const base = { kind: "recurring", title: b.description, amount: Number(b.amount), pay: null, link: "/a-pagar?aba=fixas", amountMode: "fixed", lastPaidAmount: b.lastPaidAmount };
    const pago = b.lastGeneratedMonth === MES;
    if (pago) itens.push({ ...base, id: `recurring-${b.id}-${MES}`, dueDate: noDia(MES, b.dayOfMonth), isPaid: true });
    const proxima = noDia(pago ? outroMes(MES, 1) : MES, b.dayOfMonth);
    if (dias(HOJE, proxima) <= 30) itens.push({ ...base, id: `recurring-${b.id}-prox`, dueDate: proxima, isPaid: false });
  }
  for (const i of itens) i.daysUntil = dias(HOJE, i.dueDate as string);
  return itens.sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
}
function proximas() {
  const contas = aPagar().filter((i) => !i.isPaid).map((i) => {
    const d = i.debt as { installmentNumber: number; installmentsCount: number } | undefined;
    const c = i.card as { name: string; color: string } | undefined;
    return { id: i.id, kind: i.kind, direction: "pay", title: i.title, detail: d ? `Parcela ${d.installmentNumber}/${d.installmentsCount}` : c ? "Fatura do cartão" : "Todo mês",
      amount: i.amount, dueDate: i.dueDate, daysUntil: i.daysUntil, link: i.link, color: c?.color };
  });
  const receber = emprestimos.map(emprestimo).filter((l) => l.status === "open" && dias(HOJE, l.dueDate) <= 30)
    .map((l) => ({ id: `loan-${l.id}`, kind: "loan", direction: "receive", title: l.personName, detail: "Te devolve", amount: Number(l.remaining), dueDate: l.dueDate, daysUntil: dias(HOJE, l.dueDate), link: "/loans" }));
  return [...contas, ...receber].sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
}
function saldoPorDia() {
  let total = saldo(MINHA) + saldo(NOSSA);
  const pontos = [];
  for (let d = 22; d >= 1; d--) {
    const day = noDia(MES, d);
    pontos.unshift({ day, balance: soma([total]) });
    total -= soma(lancamentos.filter((t) => visivel(t) && t.occurredAt === day).map(mexe));
  }
  return pontos;
}
function emprestimosTodos() {
  const loans = emprestimos.map(emprestimo);
  const aberto = dinheiro(soma(loans.map((l) => Number(l.remaining))));
  const vazio = { outstanding: "0.00", overdue: "0.00", overdueCount: 0, dueSoon: "0.00", noDueDate: "0.00", openCount: 0 };
  return { loans, summary: { ...vazio, outstanding: aberto, dueSoon: aberto, openCount: loans.filter((l) => l.status === "open").length }, owedSummary: vazio,
    moneyToday: saldo(MINHA) + saldo(NOSSA), paymentsAhead: aPagar().filter((i) => !i.isPaid).map((i) => ({ dueDate: i.dueDate, amount: i.amount })) };
}
const orcamento = (mes: string) => ({ budget: { capAmount: dinheiro(teto) }, spent: Number(resumo(mes, "joint").total) });
const orcamentoPorCategoria = (mes: string) => {
  const gasto = new Map(resumo(mes).byCategory.map((c) => [c.categoryId, Number(c.total)]));
  return categorias.filter((c) => c.type === "expense").map((c) => ({ categoryId: c.id, categoryName: c.name, categoryEmoji: c.emoji,
    capAmount: tetos.has(c.id) ? dinheiro(tetos.get(c.id)!) : null, spent: gasto.get(c.id) ?? 0 }));
};
function painel(mes: string) {
  const cards = cartoes.map(cartao);
  const { balances } = quemDeve();
  return { group: grupo(), recent: doMes(mes).slice(0, 8).map(linha), debts: dividas.map(divida), summary: resumo(mes), jointSummary: resumo(mes, "joint"), balance: { balances }, budget: orcamento(mes),
    categoryBudgets: orcamentoPorCategoria(mes), personalMonthTotals: totais(mes), personalPrevMonthTotals: totais(outroMes(mes, -1)), savedInSecuredCards: 0,
    owedOnCards: soma(cards.map((c) => Number(c.limitUsed))), owedSummary: emprestimosTodos().owedSummary, loansSummary: emprestimosTodos().summary, upcoming: proximas(),
    trend6m: Array.from({ length: 6 }, (_, i) => totais(outroMes(mes, i - 5))), alerts: [], accountsDaily: mes === MES ? saldoPorDia() : [],
    savedInGoals: soma(metas.map((m) => Number(m.currentAmount))), checklist: null, recentDays: null,
    cardsSummary: cards.map((c) => ({ id: c.id, name: c.name, limit: c.limit, limitUsed: c.limitUsed, limitType: c.limitType, color: c.color, statementTotal: c.currentStatement.total, statementIsPaid: c.currentStatement.isPaid, dueDate: c.currentStatement.dueDate })),
    goalsSummary: metas.map((m) => ({ id: m.id, name: m.name, currentAmount: m.currentAmount, targetAmount: m.targetAmount, deadline: m.deadline, itemsCount: 0 })) };
}
function planilha(year: string) {
  const chaves = new Map<string, { categoryId: string | null; transactionType: string; months: number[] }>();
  for (const t of todos().filter((x) => x.occurredAt.startsWith(year) && !x.transferKind)) {
    const k = `${t.transactionType}:${t.categoryId}`;
    if (!chaves.has(k)) chaves.set(k, { categoryId: t.categoryId, transactionType: t.transactionType, months: Array(12).fill(0) });
    chaves.get(k)!.months[Number(t.occurredAt.slice(5, 7)) - 1] += Number(t.amount);
  }
  return { year: Number(year), categories: categorias, tags: [], rows: [...chaves.values()].map((r) => ({ ...r, months: r.months.map(dinheiro), total: dinheiro(soma(r.months)) })) };
}
const perfil = () => ({ id: EU, email: "voce@exemplo.com", displayName: "Rafael", groupId: "grupo", groupIds: ["grupo"], photoDataUrl: null, phone: null, isAdmin: false, billingEnabled: false,
  maintenance: null, welcomePending: false, preferences: { usage: "couple", goals: ["spending", "split", "saving"], modules: modulos } });

// ---------------------------------------------------------------- pedidos
class Recusa extends Error {}
const SO_NA_DEMO = "Isso não funciona na demonstração. No app de verdade, funciona.";

function guardar(id: string, corpo: Record<string, unknown>) {
  const meta = metas.find((m) => m.id === id)!;
  const valor = Number(corpo.amount) * (corpo.direction === "withdraw" ? -1 : 1);
  if (Number(meta.currentAmount) + valor < 0) throw new Recusa("A meta não tem esse valor guardado.");
  meta.currentAmount = dinheiro(Number(meta.currentAmount) + valor);
  meta.achievedAt = Number(meta.currentAmount) >= Number(meta.targetAmount) ? HOJE : null;
  aportes.get(id)!.unshift({ id: novoId("aporte"), userId: EU, amount: dinheiro(valor), itemName: null, accountId: (corpo.accountId as string) ?? null, createdAt: Date.now() });
  if (corpo.accountId) {
    lancar({ description: `${valor > 0 ? "Guardado em" : "Retirado de"} ${meta.name}`, amount: Math.abs(valor), transactionType: valor > 0 ? "expense" : "income", occurredAt: HOJE,
      accountId: corpo.accountId as string, transferKind: "goal", goalId: id });
  }
  return meta;
}

function responder(metodo: string, caminho: string, q: URLSearchParams, corpo: Record<string, any>): unknown {
  const p = caminho.split("/").filter(Boolean);
  const mes = q.get("month") ?? MES;
  const rota = `${metodo} /${p[0]}${p[1] ? "/" + p[1] : ""}`;

  if (p[0] === "me") {
    if (rota === "PATCH /me/preferences" || rota === "PUT /me/preferences") {
      modulos = { ...modulos, ...(corpo.modules ?? corpo) };
      return perfil().preferences;
    }
    return perfil();
  }
  if (rota === "GET /dashboard") return painel(mes);
  if (rota === "GET /groups/me") return grupo();
  if (rota === "GET /groups") return { groups: [{ id: "grupo", nickname: "Rafael e Ana", emoji: "🏡", memberCount: 2 }] };
  if (rota === "GET /categories") return categorias;
  if (rota === "POST /categories") {
    const nova = { id: novoId("cat"), name: corpo.name, emoji: corpo.emoji ?? "🏷️", type: corpo.type ?? "expense", parentId: corpo.parentId ?? null, isDefault: false, groupId: null };
    categorias.push(nova);
    return nova;
  }
  if (rota === "GET /bills") {
    const items = aPagar();
    const abertas = items.filter((i) => !i.isPaid);
    return { today: HOJE, items, loans: emprestimos.map(emprestimo).filter((l) => l.status === "open").map((l) => ({ id: l.id, direction: l.direction, personName: l.personName, remaining: Number(l.remaining), dueDate: l.dueDate, isOverdue: false })),
      summary: { toPay: soma(abertas.map((i) => Number(i.amount))), overdueCount: 0, dueSoonCount: abertas.filter((i) => Number(i.daysUntil) <= 7).length } };
  }
  if (rota === "GET /recurring-bills/reminders") return [];
  if (rota === "GET /recurring-bills") return contasFixas;
  if (rota === "GET /debts") return dividas.map(divida);
  if (metodo === "PATCH" && p[0] === "debts" && p[2] === "installments") {
    const parcela = sofa.installments.find((i) => i.id === p[3])!;
    parcela.isPaid = corpo.isPaid ?? !parcela.isPaid;
    const nome = `Sofá ${parcela.installmentNumber}/10`;
    const existente = lancamentos.findIndex((t) => t.description === nome);
    if (parcela.isPaid && existente < 0) lancar({ description: nome, amount: 210, categoryId: "moradia", occurredAt: HOJE, accountId: NOSSA, linkKind: "debt_installment" });
    if (!parcela.isPaid && existente >= 0) lancamentos.splice(existente, 1);
    return divida(sofa);
  }
  if (rota === "GET /loans") return emprestimosTodos();

  if (p[0] === "cards") {
    if (metodo === "GET" && !p[1]) return cartoes.map(cartao);
    const c = cartoes.find((x) => x.id === decodeURIComponent(p[1] ?? ""));
    if (c && metodo === "GET" && p[2] === "statement") return fatura(c, q.get("month") ?? MES);
    if (c && metodo === "GET" && p[2] === "statements") return mesesDoCartao(c).map((m) => fatura(c, m)).reverse();
    if (c && metodo === "POST" && p[2] === "purchases") {
      comprar(c.id, corpo.description, Number(corpo.amount), corpo.categoryId ?? null, corpo.purchaseDate, corpo.buyerId ?? EU, Number(corpo.installments) || 1);
      return { ok: true };
    }
    if (c && p[2] === "statements" && (metodo === "PATCH" || (metodo === "POST" && p[4] === "payments"))) {
      const f = fatura(c, p[3]);
      const amount = Number(corpo.amount ?? f.remaining);
      pagasNoCartao.set(`${c.id}:${p[3]}`, [...f.payments, { id: novoId("pag"), amount: dinheiro(amount), paidAt: HOJE }]);
      lancar({ description: `Fatura ${c.name}`, amount, occurredAt: HOJE, accountId: corpo.accountId ?? (c.scope === "joint" ? NOSSA : MINHA), linkKind: "card_payment", cardId: c.id });
      return fatura(c, p[3]);
    }
  }

  if (p[0] === "goals") {
    if (metodo === "GET" && !p[1]) return metas;
    if (metodo === "GET" && p[2] === "people") return membros.map((m) => ({ userId: m.id, amount: dinheiro(soma((aportes.get(p[1]) ?? []).filter((a) => a.userId === m.id).map((a) => Number(a.amount)))) }));
    if (metodo === "GET" && p[2] === "contributions") return aportes.get(p[1]) ?? [];
    if (metodo === "POST" && p[2] === "money") return guardar(p[1], corpo);
    if (metodo === "POST" && !p[1]) {
      const nova = { id: novoId("meta"), name: corpo.name, emoji: corpo.emoji ?? "🎯", targetAmount: dinheiro(Number(corpo.targetAmount) || 0), currentAmount: "0.00", deadline: corpo.deadline ?? null, photoDataUrl: null, achievedAt: null, items: [] };
      metas.push(nova);
      aportes.set(nova.id, []);
      return nova;
    }
  }

  if (p[0] === "budgets") {
    if (metodo === "GET") return p[1] === "categories" ? orcamentoPorCategoria(mes) : orcamento(mes);
    if (p[1] === "current") teto = Number(corpo.capAmount);
    else if (metodo === "DELETE" || !corpo.capAmount) tetos.delete(p[2]);
    else tetos.set(p[2], Number(corpo.capAmount));
    return { ok: true };
  }

  if (p[0] === "transactions") {
    if (metodo === "GET") {
      if (p[1] === "balance") return quemDeve();
      if (p[1] === "uncategorized") return { count: 0, groups: [] };
      if (p[1] === "no-payment-method") return { count: 0, groups: [] };
      if (p[1] === "summary") return p[2] === "year" ? ano(q.get("year") ?? MES.slice(0, 4), q.get("scope") ?? "joint") : resumo(mes, q.get("scope") ?? "joint");
      if (!p[1]) {
        let lista = q.get("month") ? doMes(mes) : todos().filter((t) => t.occurredAt <= HOJE);
        if (q.get("accountId")) lista = lista.filter((t) => t.accountId === q.get("accountId"));
        return lista.slice(0, Number(q.get("limit") ?? 50)).map(linha);
      }
    }
    if (metodo === "POST" && !p[1]) {
      return linha(lancar({ description: corpo.description, amount: corpo.amount, transactionType: corpo.transactionType ?? "expense", occurredAt: corpo.occurredAt ?? HOJE, categoryId: corpo.categoryId ?? null,
        accountId: corpo.accountId ?? MINHA, payerId: corpo.payerId ?? EU, paymentMethod: corpo.paymentMethod ?? null, splitType: corpo.splitType ?? "none", tags: corpo.tags ?? [] }));
    }
    const i = lancamentos.findIndex((t) => t.id === p[1]);
    if (i >= 0 && metodo === "DELETE" && !p[2]) return void lancamentos.splice(i, 1);
    if (i >= 0 && p[2] === "settle") {
      lancamentos[i].isSettled = corpo.isSettled ?? corpo.settled ?? !lancamentos[i].isSettled;
      return linha(lancamentos[i]);
    }
    if (i >= 0 && (metodo === "PATCH" || metodo === "PUT") && (!p[2] || p[2] === "account")) {
      Object.assign(lancamentos[i], corpo, corpo.amount !== undefined ? { amount: dinheiro(Number(corpo.amount)) } : {});
      return linha(lancamentos[i]);
    }
    const c = compras.findIndex((x) => x.id === p[1]);
    if (c >= 0 && metodo === "DELETE") return void compras.splice(c, 1);
  }

  if (rota === "GET /sheet") return planilha(q.get("year") ?? MES.slice(0, 4));
  if (rota === "GET /sheet/entries") {
    const de = q.get("month");
    return todos().filter((t) => t.occurredAt.startsWith(q.get("year") ?? "") && (!de || Number(t.occurredAt.slice(5, 7)) === Number(de.slice(-2)))
      && (!q.has("categoryId") || String(t.categoryId) === q.get("categoryId")) && (!q.get("type") || t.transactionType === q.get("type")))
      .map((t) => ({ id: t.id, date: t.occurredAt, description: t.description, amount: t.amount, transactionType: t.transactionType, categoryId: t.categoryId, tags: t.tags }));
  }
  if (rota === "GET /month-close") return { month: mes, income: 0, expense: 0, left: 0, previousMonth: outroMes(mes, -1), previousIncome: 0, previousExpense: 0, previousLeft: 0, topCategories: [], hasActivity: false, seen: true };
  if (rota === "GET /announcements/pending") return { announcements: [] };
  if (rota === "GET /notifications") {
    const url = "/a-pagar";
    return { unread: avisosLidos ? 0 : 1, items: [{ id: "aviso-1", title: "Internet vence amanhã", body: "R$ 109,90 na Nossa conta", url, createdAt: alvo.getTime() - 2 * 3600000, read: avisosLidos }] };
  }
  if (rota === "POST /notifications/read") return void (avisosLidos = true);
  if (rota === "GET /feedback/unread") return { unread: 0 };
  if (rota === "GET /feedback") return { messages: [] };
  if (rota === "GET /assistant/greeting" || rota === "POST /assistant/greeting") return { text: "Oi, Rafael! Na demonstração eu não respondo de verdade, mas no app eu ajudo a entender seus gastos." };
  if (rota === "POST /assistant/chat") return { reply: "Esta é uma demonstração, então eu não respondo de verdade aqui. No app, eu olho seus gastos e respondo na hora." };
  if (rota === "GET /open-finance/status") return { configured: false, allowed: false, items: [] };
  if (rota === "GET /open-finance/pending") return { total: 0, banks: [] };
  if (rota === "GET /assistant/telegram") return { configured: false, allowed: false, linked: false };
  if (rota === "GET /statements/rules") return { rules: [] };
  if (rota === "GET /shares") return [];
  if (rota === "GET /push") return { publicKey: null };
  if (rota === "GET /health" || metodo !== "GET" && ["push", "onboarding", "month-close", "announcements", "client-errors"].includes(p[0])) return { ok: true };
  if (metodo === "GET") console.warn("demo: pedido sem resposta", caminho);
  throw new Recusa(SO_NA_DEMO);
}

const fetchReal = globalThis.fetch.bind(globalThis);
globalThis.fetch = async (entrada: RequestInfo | URL, opcoes?: RequestInit) => {
  const endereco = String(entrada instanceof Request ? entrada.url : entrada);
  if (!endereco.startsWith("/demo-api")) return fetchReal(entrada, opcoes);
  const url = new URL(endereco, "http://demo");
  await new Promise((r) => setTimeout(r, 60));
  try {
    const corpo = typeof opcoes?.body === "string" ? JSON.parse(opcoes.body) : {};
    const dados = responder(opcoes?.method ?? "GET", url.pathname.replace("/demo-api", ""), url.searchParams, corpo);
    return new Response(JSON.stringify(dados ?? { ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (erro) {
    if (!(erro instanceof Recusa)) console.error("demo:", erro);
    return new Response(JSON.stringify({ error: erro instanceof Recusa ? erro.message : SO_NA_DEMO }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
};
export {};
