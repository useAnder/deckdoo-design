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

/* ——— As pessoas: o produto é de equipe ——— */

export interface Person {
  id: string;
  /** Como a tela chama a pessoa. Quem está olhando é sempre "Você". */
  name: string;
  initials: string;
  color: string;
  role: string;
}

/** Quem está olhando a tela. As falas, as perguntas e a mão são vistas por ela. */
export const ME = "voce";

export const PEOPLE: Person[] = [
  { id: ME, name: "Você", initials: "Vc", color: BRAND.sky, role: "Dona da conta" },
  { id: "caio", name: "Caio", initials: "Ca", color: BRAND.yellow, role: "Mídia paga" },
  { id: "bia", name: "Bia", initials: "Bi", color: BRAND.coral, role: "Atendimento" },
];

export const isPerson = (who: string) => PEOPLE.some((p) => p.id === who);
export const personOf = (who?: string): Person => PEOPLE.find((p) => p.id === who) ?? PEOPLE[0]!;

/**
 * O estado do card. As quatro casas da mesa e o **cancelado**, que sai dela. O **parado** (bateu
 * num teto ou falhou) não é uma casa: mora em "vez", porque também espera uma pessoa, e quem o
 * marca é o `halt` do card.
 */
export type Stage = "fila" | "fazendo" | "vez" | "pronto" | "cancelado";

export const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "fila", label: "Na fila", hint: "Espera um bot, outro card ou uma hora marcada" },
  { id: "fazendo", label: "Fazendo", hint: "Um bot está trabalhando" },
  { id: "vez", label: "Sua vez", hint: "Parou para uma pessoa decidir" },
  { id: "pronto", label: "Pronto", hint: "Entregue, com os artefatos" },
];

export const stageLabel = (s: Stage) =>
  s === "cancelado" ? "Cancelado" : STAGES.find((x) => x.id === s)!.label;

/** A cara do bot em cada casa da mesa, no vocabulário do DuDoo (`docs/marca.md`). */
export const STAGE_MOOD: Record<Stage, DuDooMood> = {
  fila: "esperando",
  fazendo: "pensando",
  vez: "curioso",
  pronto: "feliz",
  cancelado: "dormindo",
};

export interface Deck {
  id: string;
  name: string;
  /** O deck de rotina: os cards dele voltam sozinhos, na hora marcada de cada um. */
  repeats?: string;
}

export const DECKS: Deck[] = [
  { id: "verao", name: "Lançamento Verão" },
  { id: "rotina", name: "Rotina da semana", repeats: "toda semana" },
  { id: "leads", name: "Leads parados" },
];

export const deckOf = (id?: string): Deck | undefined =>
  DECKS.find((d) => d.id === id) ?? SHELVED.find((s) => s.deck.id === id)?.deck;

/* ——— Os boards: as colunas são etapas; o estado fica no card ——— */

/** Quem faz a etapa sem bot fixo: o bot do card (o que o DuDoo escolheu, ou a pessoa). */
export const CARD_BOT = "card";

/** A conferência na saída da etapa, em código: sem isso o card não passa para a próxima. */
export interface Gate {
  /** O artefato que precisa existir ("a planilha de termos"). Vazio: qualquer artefato. */
  artifact?: string;
  /** Os campos que o card precisa ter preenchidos. */
  fields?: string[];
  /** O teto de voltas: quantas vezes o card pode voltar para a etapa antes de parar para uma pessoa. */
  laps?: number;
}

export interface Step {
  id: string;
  name: string;
  /** As pontas de todo board: a entrada (o pedido) e a saída (o pronto). Ninguém trabalha nelas. */
  end?: "in" | "out";
  /** Quem faz: um bot, uma pessoa ou `CARD_BOT`. */
  who?: string;
  skills?: string[];
  /** Para e pergunta: a etapa termina numa pergunta para uma pessoa. Sem isso, segue sozinha. */
  asks?: boolean;
  gate?: Gate;
}

/**
 * O board: o caminho de um tipo de trabalho. Cada coluna é uma etapa, com quem faz, as skills, o
 * modo e a conferência na saída. O estado do card (na fila, fazendo, sua vez, pronto) é outro
 * campo: a mesa mostra as colunas por um ou por outro.
 */
export interface Board {
  id: string;
  name: string;
  note: string;
  steps: Step[];
  /** O board simples: as etapas são os estados (pedido, fazendo, pronto). É o do card avulso. */
  simple?: boolean;
}

export const BOARDS: Board[] = [
  {
    id: "geral",
    name: "Geral",
    note: "O caminho de qualquer card: entra, um bot faz, sai. É onde cai o card dado sem board.",
    simple: true,
    steps: [
      { id: "pedido", name: "Pedido", end: "in" },
      { id: "fazendo", name: "Fazendo", who: CARD_BOT },
      { id: "pronto", name: "Pronto", end: "out" },
    ],
  },
  {
    id: "conteudo",
    name: "Conteúdo",
    note: "Do pedido à publicação: cada peça passa pela pesquisa, pelo texto, pela arte e pela marca.",
    steps: [
      { id: "pedido", name: "Pedido", end: "in", gate: { fields: ["Prazo", "Canal"] } },
      {
        id: "pesquisa",
        name: "Pesquisa",
        who: "lupa",
        skills: ["pesquisa-de-termos"],
        gate: { artifact: "a planilha de termos" },
      },
      {
        id: "texto",
        name: "Texto",
        who: "pena",
        skills: ["post-de-blog", "tom-de-voz"],
        gate: { artifact: "o texto", fields: ["Título"] },
      },
      {
        id: "arte",
        name: "Arte",
        who: "reel",
        skills: ["carrossel"],
        gate: { artifact: "a arte" },
      },
      {
        id: "revisao",
        name: "Revisão de marca",
        who: "selo",
        skills: ["revisao-de-marca"],
        gate: { laps: 3 },
      },
      {
        id: "publicacao",
        name: "Publicação",
        who: "reel",
        asks: true,
        gate: { fields: ["Data", "Canal"] },
      },
      { id: "pronto", name: "Pronto", end: "out" },
    ],
  },
  {
    id: "campanhas",
    name: "Campanhas",
    note: "Mídia paga: o plano é do Lance, e gastar passa por uma pessoa.",
    steps: [
      { id: "pedido", name: "Pedido", end: "in", gate: { fields: ["Verba", "Público"] } },
      {
        id: "plano",
        name: "Plano",
        who: "lance",
        skills: ["campanha-meta"],
        gate: { artifact: "o plano de mídia" },
      },
      { id: "aprovacao", name: "Aprovação", who: "caio", asks: true },
      { id: "no-ar", name: "No ar", who: "lance", gate: { laps: 2 } },
      { id: "pronto", name: "Pronto", end: "out" },
    ],
  },
];

/**
 * No estudo, o board criado ou editado na tela de montar entra na lista de todos. Quem chama
 * precisa redesenhar a tela (o `Estudo` faz isso).
 */
export function saveBoard(board: Board): Board {
  const at = BOARDS.findIndex((b) => b.id === board.id);
  if (at >= 0) BOARDS[at] = board;
  else BOARDS.push(board);
  return board;
}

/** Quem faz a etapa, em palavras: o bot, a pessoa, "O bot do card" ou nada (as pontas). */
export function stepDoer(step: Step): string | undefined {
  if (!step.who) return undefined;
  if (step.who === CARD_BOT) return "O bot do card";
  return isPerson(step.who) ? personOf(step.who).name : botOf(step.who).name;
}

/** O modo da etapa, em palavras. */
export function stepMode(step: Step): string {
  if (step.end === "in") return "Entra aqui";
  if (step.end === "out") return "Entregue";
  if (step.who && isPerson(step.who)) return "Espera a pessoa";
  return step.asks ? "Para e pergunta" : "Segue sozinha";
}

/** A conferência da etapa, em uma linha: o que o card precisa ter para sair dela. */
export function gateText(gate?: Gate): string | undefined {
  if (!gate) return undefined;
  const parts: string[] = [];
  if (gate.artifact !== undefined) parts.push(`${gate.artifact || "o artefato"} existe`);
  if (gate.fields?.length) parts.push(`${gate.fields.join(", ").toLowerCase()} no card`);
  if (gate.laps) parts.push(`até ${gate.laps} voltas`);
  return parts.length > 0 ? `Na saída: ${parts.join("; ")}` : undefined;
}

export interface Artifact {
  kind: "carrossel" | "doc" | "planilha" | "link";
  name: string;
  meta: string;
}

/**
 * Uma linha da conversa: do card, da linha direta com um bot ou da sala. Além da fala, o que não é
 * fala e aparece em linha: a ferramenta, a passagem, a conferência, a hora marcada (`timer`), a
 * rodada que acordou sem ter o que avisar (`wake`), a decisão de uma pessoa (`decision`), o
 * desfecho de um card (`outcome`), o card que nasceu de uma mensagem (`born`), a pergunta de um
 * card (`ask`), a rodada de `@todos` (`round`) e o aviso de que o bot leu o que estava na fila
 * (`read`).
 */
export interface TrailItem {
  /** Um bot, uma pessoa (`voce`, `caio`, `bia`) ou `gate` (a conferência em código). */
  who: string;
  text: string;
  when: string;
  kind?:
    | "msg"
    | "tool"
    | "gate"
    | "handoff"
    | "timer"
    | "wake"
    | "decision"
    | "outcome"
    | "born"
    | "ask"
    | "round"
    | "read";
  /** O card de que a linha fala (o desfecho, o card que nasceu, a pergunta). */
  card?: string;
  /** A fala chegou com o bot trabalhando: espera a próxima rodada. */
  queued?: boolean;
  /** A rodada de `@todos`: quem respondeu, curto, e quem passou a vez. */
  replies?: { who: string; text: string }[];
  passed?: string[];
}

export interface Ask {
  text: string;
  /** O verbo do botão: "Aprovar", "Enviar", "Agendar". */
  action: string;
  /** O que muda se você disser sim: o antes e o depois. */
  changes?: { label: string; before?: string; after: string }[];
  /** A pessoa que precisa responder. Sem isso, é o dono do card. */
  to?: string;
}

/**
 * O card parado: bateu num teto (passos, tempo, crédito), falhou ou estourou o teto de voltas (dois
 * bots devolvendo o card um ao outro). Espera uma pessoa.
 */
export interface Halt {
  kind: "teto" | "falha" | "voltas";
  /** O motivo, numa linha: "Parou no teto de 60 créditos". */
  reason: string;
  detail?: { label: string; value: string }[];
  /** O verbo de continuar: "Continuar", "Tentar de novo". */
  action: string;
  to?: string;
  /**
   * Parado por voltas: o que a última devolução pediu, quem devolveu e a etapa cuja conferência
   * devolveu (é por cima dela que o "Seguir assim" passa).
   */
  asked?: { who: string; text: string; step: string };
}

/** A hora marcada: o lembrete que o bot (ou uma pessoa) pôs no card para voltar a ele. */
export interface Wake {
  id: string;
  when: string;
  note: string;
  by: string;
}

export interface Card {
  id: string;
  title: string;
  deck?: string;
  bot: string;
  stage: Stage;
  summary: string;
  ask?: Ask;
  artifacts: Artifact[];
  trail: TrailItem[];
  when: string;
  /** O crédito gasto até aqui. */
  cost: string;
  /** O card acabou de entrar (a animação de dar a carta). */
  fresh?: boolean;
  /** O dono do card: quem pediu. Sem isso, é você. */
  owner?: string;
  /** Parado: em "vez", mas sem pergunta; no lugar dela, o motivo e Continuar, Devolver, Cancelar. */
  halt?: Halt;
  /** Os lembretes abertos do card. Com um deles, o card na fila dorme até a hora. */
  wakes?: Wake[];
  /** A rotina: o card volta sozinho ("toda sexta, 9h"). */
  repeat?: string;
  /** Cancelado: quem cancelou e quando. */
  closed?: { by: string; when: string };
  /** A parte antiga da conversa, já resumida para o modelo. Na tela continua inteira, recolhida. */
  fold?: { text: string; items: TrailItem[] };
  /** O board do card: o caminho de etapas que ele percorre. Sem isso, o "Geral". */
  board?: string;
  /** A etapa em que o card está. No board simples ela sai do estado; o pronto é sempre a última. */
  step?: string;
  /** Os campos obrigatórios que o card ainda não tem: a conferência da etapa barra a saída. */
  missing?: string[];
  /** As voltas: quantas vezes o card voltou para uma etapa anterior. */
  laps?: number;
  /** O teto de voltas deste card, depois que uma pessoa liberou mais uma ("Continuar"). */
  lapCap?: number;
  /** Seguiu assim: a conferência por cima da qual o card passou, e quem liberou. */
  waived?: { step: string; by: string; when: string };
  /** A conferência devolveu o card: o motivo fica à vista até ele andar de novo. */
  bounce?: string;
}

export const CARDS: Card[] = [
  {
    id: "c01",
    title: "Pesquisa de palavras-chave do Verão",
    deck: "verao",
    bot: "lupa",
    stage: "pronto",
    summary: "42 termos, 9 com intenção de compra. O melhor: “moda praia plus size”.",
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
    board: "conteudo",
    step: "texto",
    summary: "Escrevendo a segunda parte, com os 9 termos que a Lupa separou.",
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
    board: "conteudo",
    step: "publicacao",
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
    artifacts: [
      { kind: "carrossel", name: "Carrossel Verão", meta: "5 telas · Slides" },
      { kind: "doc", name: "legenda.md", meta: "280 caracteres" },
    ],
    fold: {
      text: "O pedido do carrossel, o texto das cinco telas e duas voltas de ajuste na tela 3.",
      items: [
        {
          who: "voce",
          text: "Quero um carrossel do lançamento do Verão para sexta, com a nossa cara.",
          when: "seg 9h02",
        },
        {
          who: "pena",
          text: "Cinco telas escritas. A promessa vai na primeira.",
          when: "seg 9h40",
        },
        { who: "voce", text: "A tela 3 está longa. Corta pela metade.", when: "seg 9h44" },
        { who: "pena", text: "Cortei. Ficou com duas linhas.", when: "seg 9h47" },
        { who: "bia", text: "Na tela 3, troca “promoção” por “condição”.", when: "seg 9h52" },
        { who: "pena", text: "Trocado. A cliente não usa “promoção”; anotei.", when: "seg 9h53" },
      ],
    },
    trail: [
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
    owner: "caio",
    stage: "fila",
    board: "campanhas",
    step: "plano",
    summary: "Espera o carrossel aprovado para montar os anúncios.",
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
    board: "conteudo",
    step: "arte",
    summary: "Dois roteiros prontos; escrevendo o terceiro, de bastidor.",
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
    repeat: "toda sexta, 9h",
    stage: "fazendo",
    summary: "Juntando os números da semana: site, anúncios e Instagram.",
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
    repeat: "toda segunda, 8h30",
    stage: "pronto",
    summary: "17 menções na semana, 2 pedem resposta. Nada negativo.",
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
    repeat: "toda segunda, 8h",
    stage: "pronto",
    summary: "Seis cards abertos a partir da pauta, cada um com o seu bot.",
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
    owner: "bia",
    stage: "vez",
    summary: "Três pessoas pediram orçamento e ficaram sem resposta há mais de 2 dias.",
    ask: {
      text: "Enviar 3 mensagens no WhatsApp?",
      action: "Enviar",
      changes: [
        { label: "Para", after: "Marina, João Pedro e Cláudia" },
        { label: "Texto", after: "“Oi, Marina! Vi que você pediu o orçamento…”" },
      ],
      to: "bia",
    },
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
    owner: "bia",
    stage: "fazendo",
    summary: "11 de 18 lidos. Sete já têm etapa e dono.",
    artifacts: [],
    trail: [{ who: "alo", text: "records.update (7)", when: "há 2 min", kind: "tool" }],
    when: "há 2 min",
    cost: "14 créditos",
  },
  {
    id: "c12",
    title: "Teto diário do remarketing",
    bot: "lance",
    owner: "caio",
    stage: "vez",
    board: "campanhas",
    step: "aprovacao",
    summary:
      "A campanha bateu o teto às 14h nos últimos 4 dias, com custo por venda abaixo da meta.",
    ask: {
      text: "Subir o teto diário da campanha?",
      action: "Aprovar",
      changes: [{ label: "Teto diário", before: "R$ 80", after: "R$ 120" }],
      to: "caio",
    },
    artifacts: [{ kind: "link", name: "Campanha de remarketing", meta: "Meta Ads" }],
    trail: [
      { who: "caio", text: "Lance, vê por que o remarketing para cedo.", when: "há 3 h" },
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
    artifacts: [],
    trail: [{ who: "voce", text: "Quando der, confere o pixel da loja.", when: "ontem" }],
    when: "ontem",
    cost: "0 créditos",
  },
  {
    id: "c19",
    title: "Confirmar a arte com a cliente",
    deck: "verao",
    bot: "alo",
    stage: "fila",
    summary: "Dorme até quinta, 18h. Aí confere se a cliente respondeu o e-mail da arte.",
    artifacts: [],
    wakes: [
      {
        id: "w1",
        when: "qui 18h",
        note: "Conferir se a cliente respondeu o e-mail da arte",
        by: "alo",
      },
    ],
    trail: [
      { who: "alo", text: "Mandei a arte para a cliente aprovar.", when: "ter 16h02" },
      {
        who: "alo",
        text: "Marcou para qua 9h: conferir se a cliente respondeu.",
        when: "ter 16h02",
        kind: "timer",
      },
      { who: "alo", text: "Conferiu às 9h. Nada novo.", when: "qua 9h", kind: "wake" },
      {
        who: "alo",
        text: "Marcou para qui 18h: conferir de novo.",
        when: "qua 9h",
        kind: "timer",
      },
    ],
    when: "qua",
    cost: "3 créditos",
  },
  {
    id: "c16",
    title: "Legendas dos 12 vídeos antigos",
    bot: "reel",
    stage: "vez",
    summary: "Oito vídeos legendados. Os quatro que faltam são os mais longos.",
    halt: {
      kind: "teto",
      reason: "Parou no teto de 60 créditos",
      detail: [
        { label: "Feito", value: "8 de 12 vídeos" },
        { label: "Gasto", value: "60 de 60 créditos" },
        { label: "Falta", value: "cerca de 30 créditos" },
      ],
      action: "Continuar",
    },
    artifacts: [{ kind: "doc", name: "legendas.zip", meta: "8 arquivos" }],
    trail: [
      { who: "voce", text: "Legenda os 12 vídeos antigos do canal.", when: "há 1 h" },
      {
        who: "reel",
        text: "Oito prontos. Os outros quatro passam de 10 minutos.",
        when: "há 15 min",
      },
      {
        who: "gate",
        text: "O card bateu no teto de 60 créditos. Parou para uma pessoa.",
        when: "há 15 min",
        kind: "gate",
      },
    ],
    when: "há 15 min",
    cost: "60 créditos",
  },
  {
    id: "c17",
    title: "Aviso de frete grátis no WhatsApp",
    deck: "leads",
    bot: "alo",
    owner: "bia",
    stage: "vez",
    summary: "A mensagem está pronta para os 46 contatos. O envio não saiu.",
    halt: {
      kind: "falha",
      reason: "O envio falhou 3 vezes",
      detail: [
        { label: "Motivo", value: "O número do WhatsApp está desconectado" },
        { label: "Enviadas", value: "0 de 46" },
      ],
      action: "Tentar de novo",
      to: "bia",
    },
    artifacts: [{ kind: "doc", name: "aviso-frete.md", meta: "1 mensagem" }],
    trail: [
      {
        who: "bia",
        text: "Avisa os leads do mês que o frete é grátis até domingo.",
        when: "há 50 min",
      },
      { who: "alo", text: "whatsapp.send (46)", when: "há 44 min", kind: "tool" },
      {
        who: "gate",
        text: "O envio falhou 3 vezes. Parou para uma pessoa.",
        when: "há 42 min",
        kind: "gate",
      },
    ],
    when: "há 42 min",
    cost: "5 créditos",
  },
  {
    id: "c18",
    title: "Parceria com a influenciadora",
    deck: "verao",
    bot: "reel",
    stage: "cancelado",
    closed: { by: "voce", when: "seg 14h" },
    summary: "A cliente desistiu da parceria antes do roteiro.",
    artifacts: [],
    trail: [
      { who: "reel", text: "Listei três nomes com público parecido.", when: "seg 11h30" },
      { who: "voce", text: "cancelou o card", when: "seg 14h", kind: "decision" },
    ],
    when: "seg",
    cost: "6 créditos",
  },
  {
    id: "c20",
    title: "Guia de tamanhos para o blog",
    bot: "lupa",
    owner: "bia",
    stage: "fazendo",
    board: "conteudo",
    step: "pesquisa",
    summary: "Levantando o que as pessoas perguntam sobre tamanho antes de comprar.",
    artifacts: [],
    trail: [
      {
        who: "bia",
        text: "As clientes perguntam muito de tamanho. Quero um guia no blog.",
        when: "ter 14h10",
      },
      { who: "lupa", text: "search_console.query", when: "ter 14h12", kind: "tool" },
      {
        who: "lupa",
        text: "Tenho 18 perguntas até aqui. Falta cruzar com as do atendimento.",
        when: "ter 14h30",
      },
    ],
    when: "há 25 min",
    cost: "9 créditos",
  },
  {
    id: "c21",
    title: "Stories da pré-venda",
    bot: "pena",
    stage: "vez",
    board: "conteudo",
    step: "texto",
    summary: "Quatro telas escritas. A revisão devolveu a tela 2 pela terceira vez.",
    laps: 3,
    halt: {
      kind: "voltas",
      reason: "3 voltas de 3 entre Texto e Revisão de marca",
      detail: [
        { label: "Voltas", value: "3 de 3, todas pela tela 2" },
        { label: "Gasto", value: "31 créditos" },
      ],
      action: "Continuar",
      asked: {
        who: "selo",
        text: "Tirar o prazo de entrega da tela 2: a regra da cliente não deixa prometer prazo.",
        step: "revisao",
      },
    },
    artifacts: [{ kind: "doc", name: "stories.md", meta: "4 telas" }],
    trail: [
      { who: "voce", text: "Quatro stories para a pré-venda de dezembro.", when: "ter 9h05" },
      { who: "pena", text: "Quatro telas escritas.", when: "ter 9h40" },
      {
        who: "gate",
        text: "As quatro telas têm título e texto. Avançou.",
        when: "ter 9h40",
        kind: "gate",
      },
      { who: "reel", text: "Arte montada, com a marca da cliente.", when: "ter 10h20" },
      {
        who: "selo",
        text: "A tela 2 promete entrega em 3 dias, e a regra da cliente não deixa prometer prazo. Devolvi para o Texto.",
        when: "ter 10h31",
      },
      {
        who: "gate",
        text: "Volta 2 de 3. O card voltou para o Texto.",
        when: "ter 10h31",
        kind: "gate",
      },
      { who: "pena", text: "Reescrevi a tela 2: “chega em até 3 dias úteis”.", when: "ter 10h52" },
      {
        who: "selo",
        text: "Ainda promete prazo. Devolvi de novo.",
        when: "ter 11h04",
      },
      {
        who: "gate",
        text: "3 voltas de 3 entre Texto e Revisão de marca. O card parou e espera você.",
        when: "ter 11h04",
        kind: "gate",
      },
    ],
    when: "há 10 min",
    cost: "31 créditos",
  },
  {
    id: "c22",
    title: "Newsletter de dezembro",
    bot: "dudoo",
    stage: "fila",
    board: "conteudo",
    step: "pedido",
    summary: "Pedido sem prazo. Com a data, entra na Pesquisa.",
    missing: ["Prazo"],
    artifacts: [],
    trail: [
      {
        who: "voce",
        text: "Uma newsletter de dezembro com as novidades da coleção.",
        when: "hoje 8h50",
      },
      {
        who: "dudoo",
        text: "Anotei. Falta o prazo para eu pôr no caminho.",
        when: "hoje 8h51",
      },
    ],
    when: "hoje",
    cost: "1 crédito",
  },
  {
    id: "c23",
    title: "Carrossel da pré-venda",
    bot: "reel",
    stage: "pronto",
    board: "conteudo",
    summary: "Publicado no Instagram na segunda, às 10h.",
    artifacts: [{ kind: "carrossel", name: "Carrossel pré-venda", meta: "5 telas · Slides" }],
    trail: [
      { who: "voce", text: "Um carrossel anunciando a pré-venda.", when: "sex 11h" },
      { who: "selo", text: "Marca conferida, sem ajustes.", when: "sex 15h12" },
      { who: "voce", text: "agendou", when: "sex 15h30", kind: "decision" },
      { who: "reel", text: "Publicado.", when: "seg 10h" },
    ],
    when: "seg",
    cost: "44 créditos",
  },
];

/* ——— De quem é a vez, a cara e a decisão ——— */

/** A pessoa que o card espera: a da pergunta, a do parado ou o dono. Só em "vez". */
export const turnOf = (c: Card): string | undefined =>
  c.stage === "vez" ? (c.ask?.to ?? c.halt?.to ?? c.owner ?? ME) : undefined;

/** O card espera você (e não outra pessoa da equipe). */
export const isMine = (c: Card) => turnOf(c) === ME;

/** O card parou num teto ou numa falha. */
export const isHalted = (c: Card) => c.stage === "vez" && !!c.halt;

/** A cara do bot pelo card: o parado olha de canto, dentro do vocabulário que já existe. */
export const cardMood = (c: Card): DuDooMood => (isHalted(c) ? "de-canto" : STAGE_MOOD[c.stage]);

/** O rótulo do estado do card, para a pílula: a casa, "Parado" ou quem ele espera. */
export function cardLabel(c: Card): string {
  if (isHalted(c)) return "Parado";
  if (c.stage === "vez" && !isMine(c)) return `Espera ${personOf(turnOf(c)).name}`;
  return stageLabel(c.stage);
}

/* ——— O card no board: a etapa, os pontos e mover à mão ——— */

export const boardOf = (c: Card): Board => BOARDS.find((b) => b.id === c.board) ?? BOARDS[0]!;

/**
 * A etapa do card. O pronto é sempre a última coluna; no board simples a etapa sai do estado; no
 * board com caminho ela é a que está gravada no card (e, sem ela, a entrada).
 */
export function stepOf(c: Card): Step {
  const steps = boardOf(c).steps;
  if (c.stage === "pronto") return steps[steps.length - 1]!;
  const own = steps.find((s) => s.id === c.step && s.end !== "out");
  if (own) return own;
  return c.stage === "fila" ? steps[0]! : (steps[1] ?? steps[0]!);
}

/** A posição do card no caminho: a coluna dele (a partir de 1) e quantas o board tem. */
export function stepAt(c: Card): [at: number, total: number] {
  const steps = boardOf(c).steps;
  return [steps.indexOf(stepOf(c)) + 1, steps.length];
}

/** A etiqueta da etapa: "Arte · 4 de 7". */
export function stepLabel(c: Card): string {
  const [at, total] = stepAt(c);
  return `${stepOf(c).name} · ${at} de ${total}`;
}

/** O teto de voltas do card: o que uma pessoa liberou para ele ou, sem isso, o do board. */
export const lapCapOf = (c: Card): number | undefined =>
  c.lapCap ?? boardOf(c).steps.find((s) => s.gate?.laps)?.gate?.laps;

/** O que falta para o card sair da etapa. Sem nada, a conferência passa. */
export function gateFail(c: Card, step: Step): string | undefined {
  const gate = step.gate;
  if (!gate) return undefined;
  const missing = gate.fields?.filter((f) => c.missing?.includes(f)) ?? [];
  if (missing.length > 0) return `Falta preencher: ${missing.join(", ").toLowerCase()}`;
  if (gate.artifact !== undefined && c.artifacts.length === 0)
    return `Falta ${gate.artifact || "o artefato"}`;
  return undefined;
}

/**
 * Mover o card à mão para outra coluna do board dele. Para a frente, a conferência da etapa de
 * onde ele sai roda como rodaria com o bot: sem o que ela pede, o card volta (`ok: false`) e o
 * motivo fica nele. Para trás é devolver: conta uma volta e aparece, mas não é barrada, nem no
 * teto (é decisão de uma pessoa; o teto para dois bots devolvendo o card um ao outro). As duas
 * coisas ficam na conversa.
 */
export function moveCard(c: Card, to: string, by: string = ME): { card: Card; ok: boolean } {
  const board = boardOf(c);
  const from = stepOf(c);
  const target = board.steps.find((s) => s.id === to);
  if (!target || target.id === from.id) return { card: c, ok: true };
  const forward = board.steps.indexOf(target) > board.steps.indexOf(from);
  const says = (text: string): TrailItem => ({ who: by, text, when: "agora", kind: "decision" });
  const checks = (text: string): TrailItem => ({ who: "gate", text, when: "agora", kind: "gate" });

  const fail = forward ? gateFail(c, from) : undefined;
  if (fail)
    return {
      ok: false,
      card: {
        ...c,
        fresh: false,
        bounce: fail,
        trail: [
          ...c.trail,
          says(`tentou mover para ${target.name}`),
          checks(`${fail}. O card voltou para ${from.name}.`),
        ],
      },
    };

  const person = target.who && isPerson(target.who) ? target.who : undefined;
  const stage: Stage =
    target.end === "out"
      ? "pronto"
      : target.end === "in"
        ? "fila"
        : person
          ? "vez"
          : board.simple
            ? "fazendo"
            : "fila";
  const trail = [...c.trail, says(`${forward ? "moveu" : "devolveu"} para ${target.name}`)];
  if (forward && from.gate) trail.push(checks(`Conferência de ${from.name}: passou.`));
  // A volta à mão conta e aparece, mas não trava, nem além do teto: quem decidiu foi uma pessoa.
  const cap = lapCapOf(c);
  const laps = forward ? c.laps : (c.laps ?? 0) + 1;
  if (!forward && cap && laps! > cap)
    trail.push(checks(`Volta ${laps} de ${cap}. Foi à mão, então o card não para.`));
  return {
    ok: true,
    card: {
      ...c,
      fresh: false,
      stage,
      step: board.simple ? undefined : target.id,
      bot: target.who && target.who !== CARD_BOT && !person ? target.who : c.bot,
      ask: person
        ? { text: `${target.name}: pode seguir?`, action: "Aprovar", to: person }
        : undefined,
      halt: undefined,
      bounce: undefined,
      laps,
      trail,
    },
  };
}

/**
 * O que uma pessoa decide sobre o card. No parado por voltas as saídas são três: `continue`
 * (libera mais uma volta), `override` ("Seguir assim": avança sem a conferência que devolveu) e
 * `cancel`.
 */
export type Verdict = "approve" | "return" | "continue" | "override" | "cancel" | "reopen";

const PAST: Record<string, string> = {
  Aprovar: "aprovou",
  Agendar: "agendou",
  Enviar: "enviou",
};

/**
 * A decisão de uma pessoa sobre o card. Além de mudar a casa, fica registrada na conversa
 * ("Você agendou", "Caio devolveu"): quem respondeu não se perde.
 */
export function decideCard(c: Card, verdict: Verdict, by: string = ME): Card {
  const line = (text: string): TrailItem => ({ who: by, text, when: "agora", kind: "decision" });
  const base = { ...c, fresh: false };
  switch (verdict) {
    case "approve":
      return {
        ...base,
        stage: "pronto",
        trail: [...c.trail, line(PAST[c.ask?.action ?? ""] ?? "aprovou")],
      };
    case "return":
      return { ...base, stage: "fazendo", halt: undefined, trail: [...c.trail, line("devolveu")] };
    case "continue":
      if (c.halt?.kind === "voltas")
        return {
          ...base,
          stage: "fazendo",
          halt: undefined,
          lapCap: Math.max(lapCapOf(c) ?? 0, c.laps ?? 0) + 1,
          trail: [...c.trail, line("liberou mais uma volta")],
        };
      return {
        ...base,
        stage: "fazendo",
        halt: undefined,
        trail: [
          ...c.trail,
          line(c.halt?.kind === "teto" ? "liberou mais crédito" : "mandou tentar de novo"),
        ],
      };
    case "override": {
      // Seguir assim: o card vai para a etapa depois da conferência que devolveu, sem passar por
      // ela, e fica gravado quem liberou.
      const steps = boardOf(c).steps;
      const gate = steps.find((s) => s.id === c.halt?.asked?.step) ?? stepOf(c);
      const next = steps[steps.indexOf(gate) + 1] ?? steps[steps.length - 1]!;
      const person = next.who && isPerson(next.who) ? next.who : undefined;
      return {
        ...base,
        stage: next.end === "out" ? "pronto" : person ? "vez" : "fila",
        step: next.id,
        bot: next.who && next.who !== CARD_BOT && !person ? next.who : c.bot,
        ask: person ? { text: `${next.name}: pode seguir?`, action: "Aprovar", to: person } : c.ask,
        halt: undefined,
        bounce: undefined,
        waived: { step: gate.name, by, when: "agora" },
        trail: [
          ...c.trail,
          line("seguiu assim"),
          {
            who: "gate",
            text: `O card foi para ${next.name} sem a conferência de ${gate.name}.`,
            when: "agora",
            kind: "gate",
          },
        ],
      };
    }
    case "cancel":
      return {
        ...base,
        stage: "cancelado",
        halt: undefined,
        wakes: [],
        closed: { by, when: "agora" },
        trail: [...c.trail, line("cancelou o card")],
      };
    case "reopen":
      return {
        ...base,
        stage: "fila",
        closed: undefined,
        trail: [...c.trail, line("reabriu o card")],
      };
  }
}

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
  const mine = cards.filter((c) => c.bot === bot && c.stage !== "cancelado");
  if (mine.some((c) => c.stage === "vez" && !c.halt)) return "curioso";
  if (mine.some(isHalted)) return "de-canto";
  if (mine.some((c) => c.stage === "fazendo")) return "pensando";
  if (mine.some((c) => c.stage === "fila")) return "esperando";
  if (mine.length > 0) return "feliz";
  return "dormindo";
}

/** O que o bot está fazendo agora, numa linha, para a raia e para a faixa "na mesa". */
export function doingOf(bot: string, cards: Card[]): string {
  const mine = cards.filter((c) => c.bot === bot && c.stage !== "cancelado");
  const waiting = mine.filter((c) => c.stage === "vez");
  const yours = waiting.filter(isMine).length;
  const doing = mine.find((c) => c.stage === "fazendo");
  if (yours > 0) return yours === 1 ? "1 card espera você" : `${yours} cards esperam você`;
  if (waiting.length === 1) return `1 card espera ${personOf(turnOf(waiting[0]!)).name}`;
  if (waiting.length > 1) return `${waiting.length} cards esperam a equipe`;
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

/* ——— A memória em dois níveis e as skills ——— */

/**
 * A memória tem dois níveis. A **nota** é o que o bot aprendeu (sobre uma cliente, uma lista, uma
 * pessoa): ele grava sozinho, com autor e histórico, e dá para desfazer. A **regra** passa a
 * entrar em toda rodada, do bot ou do workspace: só vale depois que uma pessoa guarda.
 */
export interface Memo {
  id: string;
  kind: "regra" | "nota";
  /** Da regra: `workspace` ou o bot para quem ela vale. Da nota: o bot que anotou. */
  scope: string;
  text: string;
  /** Do que a nota fala. */
  about?: string;
  /** A pessoa que guardou a regra. */
  by?: string;
  when: string;
  /** O card em que a nota nasceu. */
  card?: string;
}

export const MEMOS: Memo[] = [
  {
    id: "r1",
    kind: "regra",
    scope: "workspace",
    text: "Tom de voz: próximo, direto, sem gírias.",
    by: "voce",
    when: "2 nov",
  },
  {
    id: "r2",
    kind: "regra",
    scope: "workspace",
    text: "A cliente não usa a palavra “promoção”.",
    by: "bia",
    when: "9 nov",
  },
  {
    id: "r3",
    kind: "regra",
    scope: "workspace",
    text: "Fotos sempre com modelos reais, nunca banco de imagens.",
    by: "voce",
    when: "9 nov",
  },
  {
    id: "r4",
    kind: "regra",
    scope: "pena",
    text: "Todo e-mail passa pelo Selo antes de pedir o sim.",
    by: "voce",
    when: "18 nov",
  },
  {
    id: "r5",
    kind: "regra",
    scope: "lance",
    text: "Mudança de orçamento acima de R$ 50 pede o Caio.",
    by: "caio",
    when: "21 nov",
  },
  {
    id: "r6",
    kind: "regra",
    scope: "alo",
    text: "Nunca prometer prazo de entrega sem consultar o pedido.",
    by: "bia",
    when: "25 nov",
  },
  {
    id: "n1",
    kind: "nota",
    scope: "regua",
    about: "Lista de espera",
    text: "As quintas às 9h abrem mais e-mails nesta lista.",
    when: "seg 11h07",
    card: "c06",
  },
  {
    id: "n2",
    kind: "nota",
    scope: "pena",
    about: "Cliente",
    text: "A Marina prefere aprovar texto pelo WhatsApp, não por e-mail.",
    when: "seg 11h10",
    card: "c06",
  },
  {
    id: "n3",
    kind: "nota",
    scope: "pena",
    about: "Blog",
    text: "Post com menos de 700 palavras não entra na primeira página.",
    when: "28 nov",
    card: "c02",
  },
  {
    id: "n4",
    kind: "nota",
    scope: "lupa",
    about: "Busca",
    text: "“moda praia plus size” é o termo que mais vende.",
    when: "seg 9h21",
    card: "c01",
  },
  {
    id: "n5",
    kind: "nota",
    scope: "reel",
    about: "Instagram",
    text: "Carrossel com foto de cliente real tem o dobro de salvamentos.",
    when: "seg 10h12",
    card: "c03",
  },
  {
    id: "n6",
    kind: "nota",
    scope: "alo",
    about: "Lead",
    text: "O João Pedro só responde depois das 18h.",
    when: "há 38 min",
    card: "c10",
  },
  {
    id: "n7",
    kind: "nota",
    scope: "lance",
    about: "Remarketing",
    text: "A noite converte melhor que a tarde.",
    when: "há 2 h",
    card: "c12",
  },
  {
    id: "n8",
    kind: "nota",
    scope: "selo",
    about: "Marca",
    text: "A cor de apoio da marca é o coral, não o laranja.",
    when: "seg 10h15",
    card: "c03",
  },
  {
    id: "n9",
    kind: "nota",
    scope: "dudoo",
    about: "Equipe",
    text: "O Caio decide o que é orçamento; a Bia, o que é atendimento.",
    when: "2 dez",
  },
  {
    id: "n10",
    kind: "nota",
    scope: "regua",
    about: "Relatório",
    text: "A cliente lê o relatório no celular: no máximo três números por tela.",
    when: "29 nov",
    card: "c07",
  },
];

/** O que o bot quer que vire regra (a pergunta fica só para isto; a nota ele grava sozinho). */
export const RULE_ASK: Record<string, string> = {
  dudoo: "Card sem prazo entra depois dos que têm data.",
  lupa: "Toda pesquisa separa os termos com intenção de compra.",
  pena: "Antes de agendar um e-mail, conferir o melhor horário da lista.",
  reel: "Carrossel sempre abre com a promessa, nunca com o produto.",
  lance: "Campanha que bate o teto antes das 15h pede revisão do teto.",
  regua: "Relatório para a cliente tem no máximo três números por tela.",
  selo: "Conferir a cor de apoio em toda arte antes de aprovar.",
  alo: "Lead sem resposta há 2 dias recebe uma mensagem, não duas.",
};

export interface Skill {
  id: string;
  name: string;
  text: string;
  bots: string[];
  /** Em quantos cards entrou. */
  uses: number;
}

export const SKILLS: Skill[] = [
  {
    id: "pauta",
    name: "Pauta da semana",
    text: "Lê o calendário e abre um card para cada entrega, com o bot certo.",
    bots: ["dudoo"],
    uses: 12,
  },
  {
    id: "tom-de-voz",
    name: "Tom de voz da cliente",
    text: "Como a marca fala, com exemplos do que usar e do que evitar.",
    bots: ["pena", "reel", "alo", "selo"],
    uses: 40,
  },
  {
    id: "post-de-blog",
    name: "Post de blog",
    text: "A estrutura, o tamanho e onde entram os termos de busca.",
    bots: ["pena"],
    uses: 14,
  },
  {
    id: "carrossel",
    name: "Carrossel de 5 telas",
    text: "A promessa na primeira tela, três benefícios e a chamada no fim.",
    bots: ["reel", "pena"],
    uses: 9,
  },
  {
    id: "pesquisa-de-termos",
    name: "Pesquisa de termos",
    text: "Do Search Console à planilha, com a intenção de compra separada.",
    bots: ["lupa"],
    uses: 11,
  },
  {
    id: "campanha-meta",
    name: "Campanha no Meta Ads",
    text: "Público, teto e criativos, na ordem em que a conta pede.",
    bots: ["lance"],
    uses: 6,
  },
  {
    id: "relatorio-semanal",
    name: "Relatório da semana",
    text: "Site, anúncios e Instagram numa página, com o que mudou.",
    bots: ["regua"],
    uses: 21,
  },
  {
    id: "revisao-de-marca",
    name: "Revisão de marca",
    text: "Cores, fonte, fotos e as palavras que a cliente não usa.",
    bots: ["selo"],
    uses: 18,
  },
  {
    id: "resposta-de-lead",
    name: "Resposta a lead parado",
    text: "Uma mensagem curta, com o nome e o que a pessoa pediu.",
    bots: ["alo"],
    uses: 32,
  },
];

/* ——— A linha direta e o diário de um bot ——— */

/** O nome da pessoa no meio de uma frase ("avisou você", "perguntou a Caio"). */
export const nameIn = (who?: string) => (who === ME || !who ? "você" : personOf(who).name);

function statusLine(bot: string, cards: Card[]): string {
  const mine = cards.filter((c) => c.bot === bot && c.stage !== "cancelado");
  const n = (s: Stage) => mine.filter((c) => c.stage === s).length;
  const parts = [
    n("fazendo") > 0 && `${n("fazendo")} em andamento`,
    n("vez") > 0 && `${n("vez")} esperando uma pessoa`,
    n("fila") > 0 && `${n("fila")} na fila`,
    n("pronto") > 0 && `${n("pronto")} entregue${n("pronto") > 1 ? "s" : ""}`,
  ].filter(Boolean);
  return parts.length > 0 ? `Agora: ${parts.join(", ")}.` : "Sem cards agora. É só pedir.";
}

/**
 * A linha direta: a conversa contínua de uma pessoa com um bot, sempre a mesma. Os cards são
 * tópicos à parte; deles sobe só o desfecho, numa linha com a etiqueta do card, e a pergunta que
 * é para você. A parte antiga está resumida (`fold`).
 */
export function lineOf(bot: string, cards: Card[]): { fold: Card["fold"]; items: TrailItem[] } {
  const b = botOf(bot);
  const mine = cards.filter((c) => c.bot === bot && c.stage !== "cancelado");
  const items: TrailItem[] = [];
  if (bot === "dudoo") {
    items.push(
      {
        who: "voce",
        text: "Preciso de um carrossel do lançamento do Verão para sexta.",
        when: "seg 9h02",
      },
      {
        who: "dudoo",
        text: "Virou um card. Dei para o Reel, com o texto da Pena.",
        when: "seg 9h03",
        kind: "born",
        card: "c03",
      },
    );
  }
  for (const c of mine) {
    if (c.stage === "pronto")
      items.push({ who: bot, text: c.summary, when: c.when, kind: "outcome", card: c.id });
    else if (c.stage === "vez" && isMine(c))
      items.push({
        who: bot,
        text: c.ask?.text ?? c.halt?.reason ?? "",
        when: c.when,
        kind: "ask",
        card: c.id,
      });
    else if (c.stage === "vez")
      items.push({
        who: bot,
        text: c.halt
          ? `${c.halt.reason}. Avisou ${nameIn(turnOf(c))}.`
          : `Parou e perguntou a ${nameIn(turnOf(c))}.`,
        when: c.when,
        kind: "outcome",
        card: c.id,
      });
    for (const w of c.wakes ?? [])
      items.push({
        who: bot,
        text: `Marcou para ${w.when}: ${w.note.toLowerCase()}.`,
        when: c.when,
        kind: "timer",
        card: c.id,
      });
  }
  items.push(
    { who: "voce", text: "Como estão as suas coisas?", when: "há 5 min" },
    { who: bot, text: statusLine(bot, cards), when: "há 5 min" },
  );
  const fold =
    bot === "dudoo"
      ? {
          text: "A pauta de dezembro e quem decide o quê na equipe.",
          items: [
            { who: "voce", text: "DuDoo, em dezembro o foco é o Verão.", when: "2 dez" },
            { who: "dudoo", text: "Anotado. Abro os cards do Verão na segunda.", when: "2 dez" },
            {
              who: "voce",
              text: "Orçamento é com o Caio; atendimento, com a Bia.",
              when: "2 dez",
            },
            {
              who: "dudoo",
              text: "Certo. Pergunta de anúncio vai para o Caio; de lead, para a Bia.",
              when: "2 dez",
            },
          ],
        }
      : {
          text: "O jeito de trabalhar que vocês combinaram.",
          items: [
            {
              who: "voce",
              text: `${b.name}, me avisa só quando terminar ou travar.`,
              when: "28 nov",
            },
            { who: bot, text: "Combinado. No meio do caminho eu fico quieto.", when: "28 nov" },
          ],
        };
  return { fold, items };
}

export interface DiaryEntry {
  when: string;
  /** O que fez. */
  text: string;
  card?: string;
  /** O que avisou e a quem. Vazio: não avisou ninguém. */
  told?: string;
}

/** O diário: o que o bot fez, quando, em que card, o que avisou e a quem. É o que a equipe vê em comum. */
export function diaryOf(bot: string, cards: Card[]): DiaryEntry[] {
  const out: DiaryEntry[] = [];
  for (const c of cards.filter((x) => x.bot === bot)) {
    const owner = nameIn(c.owner);
    if (c.stage === "cancelado")
      out.push({
        when: c.closed?.when ?? c.when,
        text: "Parou: o card foi cancelado.",
        card: c.id,
      });
    else if (c.stage === "pronto")
      out.push({ when: c.when, text: "Entregou.", card: c.id, told: `Avisou ${owner}` });
    else if (isHalted(c))
      out.push({
        when: c.when,
        text: `${c.halt!.reason}.`,
        card: c.id,
        told: `Avisou ${nameIn(turnOf(c))}`,
      });
    else if (c.stage === "vez")
      out.push({
        when: c.when,
        text: "Parou para uma pergunta.",
        card: c.id,
        told: `Perguntou a ${nameIn(turnOf(c))}`,
      });
    else if (c.stage === "fazendo")
      out.push({
        when: c.when,
        text: boardOf(c).simple ? "Trabalhando." : `Trabalhando na etapa ${stepLabel(c)}.`,
        card: c.id,
      });
    for (const t of c.trail.filter((x) => x.kind === "wake"))
      out.push({ when: t.when, text: t.text, card: c.id });
  }
  return out;
}

/* ——— Dar o card pela conversa ——— */

/** O pedido exige mais que uma resposta curta: vira um card. (No estudo, pelo verbo.) */
export const looksLikeWork = (text: string) =>
  /\b(faz|faça|cri[ae]|escrev[ae]|mont[ae]|preciso|quero|prepar[ae]|agend[ae]|envi[ae]|mand[ae]|ger[ae]|pesquis[ae]|revis[ae]|legend[ae])/i.test(
    text,
  );

/** Um card novo, a partir de um pedido em texto. Entra na fila, com a animação de dar a carta. */
export function newCard(
  title: string,
  bot: string,
  cards: Card[],
  deck?: string,
  board?: string,
): Card {
  // O título é o pedido, sem a menção e com a primeira letra maiúscula.
  const clean = title.replace(/@[\wÀ-ÿ]+\s*/g, "").trim() || title;
  return {
    id: `n${cards.length + 1}`,
    title: clean.charAt(0).toUpperCase() + clean.slice(1),
    deck,
    bot,
    stage: "fila",
    board,
    summary: "Acabou de entrar. Espera a vez.",
    artifacts: [],
    trail: [{ who: ME, text: title, when: "agora" }],
    when: "agora",
    cost: "0 créditos",
    fresh: true,
  };
}
