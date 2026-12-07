import { BRAND, type DuDooMood } from "@deckdoo/design";
import type { BotShapeName } from "./shapes.js";

/*
 * Os dados de exemplo do estudo de bots, cards e decks (a proposta está em
 * `EloquentCore/docs/bots-e-board.md`): o DuDoo e a turma dele, três decks e os cards que andam
 * pela mesa. Nada aqui é contrato: é o que as telas do estudo precisam para parecer de verdade.
 */

export interface Bot {
  id: string;
  name: string;
  role: string;
  /** O objeto do papel dele, com os olhos do DuDoo (a regra do ícone de cada app). */
  shape: BotShapeName;
  color: string;
  /** O gesto de quando o ponteiro chega nele. */
  greet: DuDooMood;
  /** O jeito dele parado (os bots criados pelo gerador escolhem um). */
  rest?: DuDooMood;
}

export const BOTS: Bot[] = [
  {
    id: "dudoo",
    name: "DuDoo",
    role: "Coordena a turma",
    shape: "dudoo",
    color: BRAND.lime,
    greet: "piscada",
  },
  {
    id: "lupa",
    name: "Lupa",
    role: "Pesquisa e SEO",
    shape: "lupa",
    color: BRAND.purple,
    greet: "curioso",
  },
  {
    id: "pena",
    name: "Pena",
    role: "Texto e conteúdo",
    shape: "pagina",
    color: BRAND.cyan,
    greet: "empolgado",
  },
  {
    id: "reel",
    name: "Reel",
    role: "Social e vídeo",
    shape: "filme",
    color: BRAND.yellow,
    greet: "piscada",
  },
  {
    id: "lance",
    name: "Lance",
    role: "Tráfego pago",
    shape: "alvo",
    color: BRAND.orange,
    greet: "de-canto",
  },
  {
    id: "regua",
    name: "Régua",
    role: "Dados e relatórios",
    shape: "barras",
    color: BRAND.navy,
    greet: "curioso",
  },
  {
    id: "selo",
    name: "Selo",
    role: "Marca e revisão",
    shape: "selo",
    color: BRAND.magenta,
    greet: "de-canto",
  },
  {
    id: "alo",
    name: "Alô",
    role: "Atendimento",
    shape: "cracha",
    color: BRAND.coral,
    greet: "empolgado",
  },
];

export const botOf = (id: string): Bot => BOTS.find((b) => b.id === id) ?? BOTS[0]!;

export type Stage = "fila" | "fazendo" | "vez" | "pronto";

export const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "fila", label: "Na fila", hint: "Espera um bot ou outro card" },
  { id: "fazendo", label: "Fazendo", hint: "Um bot está trabalhando" },
  { id: "vez", label: "Sua vez", hint: "Parou para você decidir" },
  { id: "pronto", label: "Pronto", hint: "Entregue, com os artefatos" },
];

export const stageLabel = (s: Stage) => STAGES.find((x) => x.id === s)!.label;

/** A cara do bot em cada casa da mesa, no vocabulário do DuDoo (`docs/marca.md`). */
export const STAGE_MOOD: Record<Stage, DuDooMood> = {
  fila: "esperando",
  fazendo: "pensando",
  vez: "curioso",
  pronto: "feliz",
};

export interface Deck {
  id: string;
  name: string;
}

export const DECKS: Deck[] = [
  { id: "verao", name: "Lançamento Verão" },
  { id: "rotina", name: "Rotina da semana" },
  { id: "leads", name: "Leads parados" },
];

export const deckOf = (id?: string): Deck | undefined =>
  DECKS.find((d) => d.id === id) ?? SHELVED.find((s) => s.deck.id === id)?.deck;

export interface Artifact {
  kind: "carrossel" | "doc" | "planilha" | "link";
  name: string;
  meta: string;
}

export interface TrailItem {
  /** Um bot, `voce` ou `gate` (a conferência em código na saída da coluna). */
  who: string;
  text: string;
  when: string;
  kind?: "msg" | "tool" | "gate" | "handoff";
}

export interface Ask {
  text: string;
  /** O verbo do botão: "Aprovar", "Enviar", "Agendar". */
  action: string;
  /** O que muda se você disser sim: o antes e o depois. */
  changes?: { label: string; before?: string; after: string }[];
}

export interface Card {
  id: string;
  title: string;
  deck?: string;
  bot: string;
  stage: Stage;
  summary: string;
  ask?: Ask;
  steps: [done: number, total: number];
  artifacts: Artifact[];
  trail: TrailItem[];
  when: string;
  /** O crédito gasto até aqui. */
  cost: string;
  /** O card acabou de entrar (a animação de dar a carta). */
  fresh?: boolean;
}

export const CARDS: Card[] = [
  {
    id: "c01",
    title: "Pesquisa de palavras-chave do Verão",
    deck: "verao",
    bot: "lupa",
    stage: "pronto",
    summary: "42 termos, 9 com intenção de compra. O melhor: “moda praia plus size”.",
    steps: [4, 4],
    artifacts: [{ kind: "planilha", name: "termos-verao.xlsx", meta: "42 linhas" }],
    trail: [
      {
        who: "voce",
        text: "Quero os termos que as pessoas buscam antes de comprar moda praia.",
        when: "seg 9h12",
      },
      { who: "lupa", text: "search_console.query", when: "seg 9h13", kind: "tool" },
      {
        who: "lupa",
        text: "Achei 42 termos. Separei os 9 com intenção de compra na primeira aba.",
        when: "seg 9h21",
      },
      {
        who: "gate",
        text: "A planilha existe e tem a coluna de volume. Avançou.",
        when: "seg 9h21",
        kind: "gate",
      },
    ],
    when: "seg",
    cost: "12 créditos",
  },
  {
    id: "c02",
    title: "Post de lançamento no blog",
    deck: "verao",
    bot: "pena",
    stage: "fazendo",
    summary: "Escrevendo a segunda parte, com os 9 termos que a Lupa separou.",
    steps: [3, 5],
    artifacts: [{ kind: "doc", name: "post-verao.md", meta: "rascunho, 640 palavras" }],
    trail: [
      {
        who: "lupa",
        text: "Passei o resumo da pesquisa e a planilha.",
        when: "seg 9h22",
        kind: "handoff",
      },
      { who: "pena", text: "load_skill post-de-blog", when: "seg 9h23", kind: "tool" },
      {
        who: "pena",
        text: "Abertura e primeira parte prontas. Sigo para os benefícios.",
        when: "seg 9h40",
      },
    ],
    when: "há 12 min",
    cost: "31 créditos",
  },
  {
    id: "c03",
    title: "Carrossel de 5 telas",
    deck: "verao",
    bot: "reel",
    stage: "vez",
    summary: "A arte está pronta, com a marca da cliente. Falta o seu sim para agendar.",
    ask: {
      text: "Agendar o carrossel no Instagram?",
      action: "Agendar",
      changes: [
        { label: "Quando", after: "sexta, 10h" },
        { label: "Onde", after: "Instagram · @lojadapraia" },
        { label: "Legenda", after: "“O verão chegou do seu tamanho…”" },
      ],
    },
    steps: [4, 5],
    artifacts: [
      { kind: "carrossel", name: "Carrossel Verão", meta: "5 telas · Slides" },
      { kind: "doc", name: "legenda.md", meta: "280 caracteres" },
    ],
    trail: [
      {
        who: "voce",
        text: "Quero um carrossel do lançamento do Verão para sexta, com a nossa cara.",
        when: "seg 9h02",
      },
      { who: "pena", text: "Passei o texto das 5 telas.", when: "seg 10h02", kind: "handoff" },
      { who: "reel", text: "slides.carrossel.criar", when: "seg 10h03", kind: "tool" },
      {
        who: "selo",
        text: "Conferi a marca: cores e fonte certas. Troquei a foto da tela 3.",
        when: "seg 10h15",
      },
      {
        who: "gate",
        text: "Enviar para fora pede uma pessoa. Parou em Sua vez.",
        when: "seg 10h16",
        kind: "gate",
      },
    ],
    when: "há 1 h",
    cost: "48 créditos",
  },
  {
    id: "c04",
    title: "Campanha no Meta Ads",
    deck: "verao",
    bot: "lance",
    stage: "fila",
    summary: "Espera o carrossel aprovado para montar os anúncios.",
    steps: [0, 4],
    artifacts: [],
    trail: [
      {
        who: "gate",
        text: "Depende do card “Carrossel de 5 telas”.",
        when: "seg 10h16",
        kind: "gate",
      },
    ],
    when: "seg",
    cost: "0 créditos",
  },
  {
    id: "c05",
    title: "Revisão de marca do post",
    deck: "verao",
    bot: "selo",
    stage: "fila",
    summary: "Entra quando a Pena terminar o post.",
    steps: [0, 2],
    artifacts: [],
    trail: [
      {
        who: "gate",
        text: "Depende do card “Post de lançamento no blog”.",
        when: "seg 9h23",
        kind: "gate",
      },
    ],
    when: "seg",
    cost: "0 créditos",
  },
  {
    id: "c06",
    title: "E-mail para a lista de espera",
    deck: "verao",
    bot: "pena",
    stage: "vez",
    summary: "O texto está pronto. O melhor horário da sua lista é quinta, 9h.",
    ask: {
      text: "Agendar o e-mail para quinta, 9h?",
      action: "Agendar",
      changes: [
        { label: "Para", after: "Lista de espera · 1.284 pessoas" },
        { label: "Assunto", after: "“Chegou o Verão do seu tamanho”" },
      ],
    },
    steps: [3, 4],
    artifacts: [{ kind: "doc", name: "email-lista.html", meta: "prévia" }],
    trail: [
      { who: "pena", text: "Escrevi o e-mail a partir do post.", when: "seg 11h05" },
      { who: "regua", text: "As quintas às 9h abriram 41% nos últimos envios.", when: "seg 11h07" },
      {
        who: "gate",
        text: "Enviar para fora pede uma pessoa. Parou em Sua vez.",
        when: "seg 11h08",
        kind: "gate",
      },
    ],
    when: "há 20 min",
    cost: "19 créditos",
  },
  {
    id: "c13",
    title: "Roteiro de 3 Reels",
    deck: "verao",
    bot: "reel",
    stage: "fazendo",
    summary: "Dois roteiros prontos; escrevendo o terceiro, de bastidor.",
    steps: [2, 3],
    artifacts: [{ kind: "doc", name: "roteiros-reels.md", meta: "2 de 3" }],
    trail: [
      { who: "reel", text: "Roteiro 2 pronto: prova de roupa em 15 segundos.", when: "há 8 min" },
    ],
    when: "há 8 min",
    cost: "22 créditos",
  },
  {
    id: "c07",
    title: "Relatório de sexta",
    deck: "rotina",
    bot: "regua",
    stage: "fazendo",
    summary: "Juntando os números da semana: site, anúncios e Instagram.",
    steps: [2, 4],
    artifacts: [{ kind: "planilha", name: "semana-49.xlsx", meta: "3 abas" }],
    trail: [{ who: "regua", text: "analytics.report", when: "há 3 min", kind: "tool" }],
    when: "há 3 min",
    cost: "9 créditos",
  },
  {
    id: "c08",
    title: "Resumo das menções",
    deck: "rotina",
    bot: "lupa",
    stage: "pronto",
    summary: "17 menções na semana, 2 pedem resposta. Nada negativo.",
    steps: [3, 3],
    artifacts: [{ kind: "doc", name: "mencoes.md", meta: "1 página" }],
    trail: [
      {
        who: "lupa",
        text: "Listei as 17 menções e marquei as 2 que pedem resposta.",
        when: "seg 8h30",
      },
    ],
    when: "seg",
    cost: "7 créditos",
  },
  {
    id: "c09",
    title: "Pauta da semana",
    deck: "rotina",
    bot: "dudoo",
    stage: "pronto",
    summary: "Seis cards abertos a partir da pauta, cada um com o seu bot.",
    steps: [2, 2],
    artifacts: [{ kind: "doc", name: "pauta-semana-49.md", meta: "6 itens" }],
    trail: [{ who: "dudoo", text: "Abri 6 cards e dei cada um ao bot certo.", when: "seg 8h05" }],
    when: "seg",
    cost: "5 créditos",
  },
  {
    id: "c15",
    title: "Calendário editorial de janeiro",
    deck: "rotina",
    bot: "dudoo",
    stage: "fazendo",
    summary: "Distribuindo os temas pelas quatro semanas.",
    steps: [1, 3],
    artifacts: [],
    trail: [{ who: "dudoo", text: "Peguei as datas do varejo de janeiro.", when: "há 30 min" }],
    when: "há 30 min",
    cost: "6 créditos",
  },
  {
    id: "c10",
    title: "Responder 3 leads parados",
    deck: "leads",
    bot: "alo",
    stage: "vez",
    summary: "Três pessoas pediram orçamento e ficaram sem resposta há mais de 2 dias.",
    ask: {
      text: "Enviar 3 mensagens no WhatsApp?",
      action: "Enviar",
      changes: [
        { label: "Para", after: "Marina, João Pedro e Cláudia" },
        { label: "Texto", after: "“Oi, Marina! Vi que você pediu o orçamento…”" },
      ],
    },
    steps: [2, 3],
    artifacts: [{ kind: "doc", name: "mensagens.md", meta: "3 rascunhos" }],
    trail: [
      { who: "alo", text: "records.list leads parados há 2 dias", when: "há 40 min", kind: "tool" },
      {
        who: "alo",
        text: "Escrevi uma mensagem para cada um, com o nome e o que pediu.",
        when: "há 38 min",
      },
      {
        who: "gate",
        text: "Enviar para fora pede uma pessoa. Parou em Sua vez.",
        when: "há 38 min",
        kind: "gate",
      },
    ],
    when: "há 38 min",
    cost: "8 créditos",
  },
  {
    id: "c11",
    title: "Qualificar os leads do formulário",
    deck: "leads",
    bot: "alo",
    stage: "fazendo",
    summary: "11 de 18 lidos. Sete já têm etapa e dono.",
    steps: [1, 2],
    artifacts: [],
    trail: [{ who: "alo", text: "records.update (7)", when: "há 2 min", kind: "tool" }],
    when: "há 2 min",
    cost: "14 créditos",
  },
  {
    id: "c12",
    title: "Teto diário do remarketing",
    bot: "lance",
    stage: "vez",
    summary:
      "A campanha bateu o teto às 14h nos últimos 4 dias, com custo por venda abaixo da meta.",
    ask: {
      text: "Subir o teto diário da campanha?",
      action: "Aprovar",
      changes: [{ label: "Teto diário", before: "R$ 80", after: "R$ 120" }],
    },
    steps: [2, 3],
    artifacts: [{ kind: "link", name: "Campanha de remarketing", meta: "Meta Ads" }],
    trail: [
      { who: "lance", text: "ads.insights 4 dias", when: "há 2 h", kind: "tool" },
      {
        who: "lance",
        text: "Parando às 14h, perdemos a noite, que converte melhor.",
        when: "há 2 h",
      },
      {
        who: "gate",
        text: "Mudança de orçamento pede uma pessoa. Parou em Sua vez.",
        when: "há 2 h",
        kind: "gate",
      },
    ],
    when: "há 2 h",
    cost: "4 créditos",
  },
  {
    id: "c14",
    title: "Auditoria do pixel",
    bot: "regua",
    stage: "fila",
    summary: "Conferir se a compra está chegando com o valor certo.",
    steps: [0, 3],
    artifacts: [],
    trail: [{ who: "voce", text: "Quando der, confere o pixel da loja.", when: "ontem" }],
    when: "ontem",
    cost: "0 créditos",
  },
];

/** A cara do bot pelos cards dele: parou para você, está fazendo, tem fila, entregou tudo ou não tem nada. */
/**
 * No estudo, o deck criado na biblioteca entra na lista de todos: a mesa, a home e a etiqueta de
 * cada card passam a vê-lo. Quem chama precisa redesenhar a tela (o `Estudo` faz isso).
 */
export function addDeck(name: string): Deck {
  const deck = { id: `d${DECKS.length + 1}`, name };
  DECKS.push(deck);
  return deck;
}

const shelved = (id: string, deck: string, title: string, bot: string, when: string): Card => ({
  id,
  title,
  deck,
  bot,
  stage: "pronto",
  summary: "Entregue e conferido.",
  steps: [4, 4],
  artifacts: [],
  trail: [
    { who: "voce", text: title, when },
    { who: bot, text: "Entregue. O resultado está nos artefatos do card.", when },
  ],
  when,
  cost: "18 créditos",
});

/**
 * Os decks guardados: trabalho que terminou. Saem da mesa e da home; ficam na biblioteca, de onde
 * dá para abrir de novo.
 */
export const SHELVED: { deck: Deck; closed: string; cards: Card[] }[] = [
  {
    deck: { id: "bf", name: "Black Friday" },
    closed: "28 nov",
    cards: [
      shelved("s01", "bf", "Pesquisa das ofertas da concorrência", "lupa", "10 nov"),
      shelved("s02", "bf", "Página da Black Friday", "pena", "14 nov"),
      shelved("s03", "bf", "Sequência de 4 e-mails", "pena", "18 nov"),
      shelved("s04", "bf", "Vídeo de contagem regressiva", "reel", "20 nov"),
      shelved("s05", "bf", "Anúncios da semana", "lance", "24 nov"),
      shelved("s06", "bf", "Relatório do fim de semana", "regua", "28 nov"),
    ],
  },
  {
    deck: { id: "nov", name: "Relatórios de novembro" },
    closed: "1 dez",
    cards: [
      shelved("s07", "nov", "Relatório de tráfego", "regua", "30 nov"),
      shelved("s08", "nov", "Relatório de social", "regua", "30 nov"),
      shelved("s09", "nov", "Resumo para a cliente", "dudoo", "1 dez"),
    ],
  },
  {
    deck: { id: "site", name: "Site novo" },
    closed: "14 out",
    cards: [
      shelved("s10", "site", "Mapa das páginas", "lupa", "2 out"),
      shelved("s11", "site", "Textos da home", "pena", "6 out"),
      shelved("s12", "site", "Revisão de marca do site", "selo", "9 out"),
      shelved("s13", "site", "Respostas prontas do atendimento", "alo", "12 out"),
      shelved("s14", "site", "Medição das conversões", "regua", "14 out"),
    ],
  },
];

export function moodOf(bot: string, cards: Card[]): DuDooMood {
  const mine = cards.filter((c) => c.bot === bot);
  if (mine.some((c) => c.stage === "vez")) return "curioso";
  if (mine.some((c) => c.stage === "fazendo")) return "pensando";
  if (mine.some((c) => c.stage === "fila")) return "esperando";
  if (mine.length > 0) return "feliz";
  return "dormindo";
}

/** O que o bot está fazendo agora, numa linha, para a raia e para a faixa "na mesa". */
export function doingOf(bot: string, cards: Card[]): string {
  const mine = cards.filter((c) => c.bot === bot);
  const waiting = mine.filter((c) => c.stage === "vez").length;
  const doing = mine.find((c) => c.stage === "fazendo");
  if (waiting > 0) return waiting === 1 ? "1 card espera você" : `${waiting} cards esperam você`;
  if (doing) return doing.title;
  if (mine.some((c) => c.stage === "fila")) return "Com cards na fila";
  if (mine.length > 0) return "Tudo entregue";
  return "Sem cards";
}

/** O palpite do DuDoo para quem pega um card novo, pelo que o pedido diz. */
export function guessBot(text: string): string {
  const t = text.toLowerCase();
  if (/post|texto|e-?mail|blog/.test(t)) return "pena";
  if (/relat|n[uú]mero|dados|pixel/.test(t)) return "regua";
  if (/an[uú]ncio|ads|campanha|tr[aá]fego/.test(t)) return "lance";
  if (/lead|cliente|whats|atend/.test(t)) return "alo";
  if (/reel|v[ií]deo|carrossel|story/.test(t)) return "reel";
  if (/pesquis|seo|palavra/.test(t)) return "lupa";
  if (/marca|revis/.test(t)) return "selo";
  return "dudoo";
}
