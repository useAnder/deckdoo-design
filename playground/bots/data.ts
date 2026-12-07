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

/** O card parado: bateu num teto (passos, tempo, crédito) ou falhou. Espera uma pessoa. */
export interface Halt {
  kind: "teto" | "falha";
  /** O motivo, numa linha: "Parou no teto de 60 créditos". */
  reason: string;
  detail?: { label: string; value: string }[];
  /** O verbo de continuar: "Continuar", "Tentar de novo". */
  action: string;
  to?: string;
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
  steps: [done: number, total: number];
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
    repeat: "toda sexta, 9h",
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
    repeat: "toda segunda, 8h30",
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
    repeat: "toda segunda, 8h",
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
    owner: "bia",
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
    owner: "caio",
    stage: "vez",
    summary:
      "A campanha bateu o teto às 14h nos últimos 4 dias, com custo por venda abaixo da meta.",
    ask: {
      text: "Subir o teto diário da campanha?",
      action: "Aprovar",
      changes: [{ label: "Teto diário", before: "R$ 80", after: "R$ 120" }],
      to: "caio",
    },
    steps: [2, 3],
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
    steps: [0, 3],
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
    steps: [1, 3],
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
    steps: [2, 3],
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
    steps: [2, 3],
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
    steps: [1, 4],
    artifacts: [],
    trail: [
      { who: "reel", text: "Listei três nomes com público parecido.", when: "seg 11h30" },
      { who: "voce", text: "cancelou o card", when: "seg 14h", kind: "decision" },
    ],
    when: "seg",
    cost: "6 créditos",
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

export type Verdict = "approve" | "return" | "continue" | "cancel" | "reopen";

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
      return {
        ...base,
        stage: "fazendo",
        halt: undefined,
        trail: [
          ...c.trail,
          line(c.halt?.kind === "teto" ? "liberou mais crédito" : "mandou tentar de novo"),
        ],
      };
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
      out.push({ when: c.when, text: `Passo ${c.steps[0]} de ${c.steps[1]}.`, card: c.id });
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
export function newCard(title: string, bot: string, cards: Card[], deck?: string): Card {
  // O título é o pedido, sem a menção e com a primeira letra maiúscula.
  const clean = title.replace(/@[\wÀ-ÿ]+\s*/g, "").trim() || title;
  return {
    id: `n${cards.length + 1}`,
    title: clean.charAt(0).toUpperCase() + clean.slice(1),
    deck,
    bot,
    stage: "fila",
    summary: "Acabou de entrar. Espera a vez.",
    steps: [0, 3],
    artifacts: [],
    trail: [{ who: ME, text: title, when: "agora" }],
    when: "agora",
    cost: "0 créditos",
    fresh: true,
  };
}
