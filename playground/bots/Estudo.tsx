import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  ActionIcon,
  Anchor,
  Button,
  Group,
  MantineProvider,
  SegmentedControl,
  Select,
  TextInput,
  Title,
  useMantineColorScheme,
} from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import {
  ArrowLeft,
  ArrowRight,
  ArrowsClockwise,
  ArrowsOutSimple,
  CardsThree,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
} from "@phosphor-icons/react";
import {
  Block,
  Count,
  EmptyState,
  Panel,
  PillTabs,
  Status,
  buildTheme,
  type Accent,
  type Corners,
  type DuDooMood,
} from "@deckdoo/design";
import {
  AskActions,
  AskBox,
  BigCard,
  Bench,
  BoardCard,
  DeckChip,
  FlipButton,
  CardMarks,
  OpenCard,
  PersonFace,
  Pile,
  StepDots,
  cardTone,
  type BenchTab,
} from "./card.js";
import {
  BOTS,
  CARDS,
  DECKS,
  ME,
  SHELVED,
  STAGES,
  addDeck,
  botOf,
  cardLabel,
  cardMood,
  decideCard,
  deckOf,
  guessBot,
  doingOf,
  moodOf,
  stageLabel,
  turnOf,
  type Bot,
  type Card,
  type Deck,
  type Verdict,
} from "./data.js";
import { BotPage } from "./botpage.js";
import { BotFace, BotStack, useAttend } from "./face.js";
import { FocusHand, Home } from "./home.js";
import { Biblioteca } from "./library.js";
import { Maker } from "./maker.js";
import { Sala } from "./sala.js";
import { DeckFan, ShelfDeck } from "./shelf.js";
import "../kitchen.css";
import "./bots.css";

/**
 * O estudo de bots, cards e decks (`/bots.html`): a interface do app de bots do DeckDoo
 * (`EloquentCore/docs/bots-e-board.md`), pensada em cards e não em conversa. A home (`home.tsx`)
 * e nove vistas de estudo (criar um bot está em `maker.tsx`, a biblioteca de decks em
 * `library.tsx`, a página do bot em `botpage.tsx`, a sala em `sala.tsx`): a turma (os bots como
 * a família do DuDoo), o bot (a linha direta, a memória, os lembretes e o diário dele), o card e
 * o deck (o átomo e o agrupamento), a mesa (o board com raias), a sala (o chat em grupo da mesa,
 * onde conversar vira card), a sua vez (só o que espera você), os decks (a biblioteca) e o deck
 * aberto (o leque e a vida do card). Os cards são os mesmos em todas as vistas, e o produto é de
 * equipe: cada card que para espera uma pessoa, que pode não ser você. É estudo: nada daqui está
 * no pacote.
 */

const VIEWS = [
  { value: "inicio", label: "Início" },
  { value: "turma", label: "A turma" },
  { value: "bot", label: "O bot" },
  { value: "criar", label: "Criar um bot" },
  { value: "card", label: "Card e deck" },
  { value: "mesa", label: "A mesa" },
  { value: "sala", label: "A sala" },
  { value: "vez", label: "Sua vez" },
  { value: "decks", label: "Decks" },
  { value: "deck", label: "Deck aberto" },
] as const;
type View = (typeof VIEWS)[number]["value"];

export function EstudoRoot() {
  // As mesmas chaves da cozinha: o estudo abre com o acento e os cantos de lá.
  const [accent] = useLocalStorage<Accent>({ key: "dd-k-accent", defaultValue: "lime" });
  const [corners] = useLocalStorage<Corners>({ key: "dd-k-corners", defaultValue: "pilula" });
  const theme = useMemo(() => buildTheme({ accent, corners }), [accent, corners]);
  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Estudo />
    </MantineProvider>
  );
}

function useHashView(): [View, (v: View) => void] {
  const read = (): View => {
    const h = window.location.hash.slice(1);
    return VIEWS.some((v) => v.value === h) ? (h as View) : "inicio";
  };
  const [view, setView] = useState<View>(read);
  useEffect(() => {
    const on = () => setView(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return [
    view,
    (v) => {
      window.location.hash = v;
      window.scrollTo(0, 0);
    },
  ];
}

function Estudo() {
  const [view, go] = useHashView();
  // Os bots criados no gerador entram na turma; o deck aberto é o último que alguém abriu.
  const [made, setMade] = useState<Bot[]>([]);
  const [deckId, setDeckId] = useState("verao");
  // Os cards são os mesmos em todas as vistas: o que você decide na home aparece na mesa e no deck.
  const [cards, setCards] = useState<Card[]>(CARDS);
  // O deck em foco na mesa (a mesa mostra só os cards dele).
  const [mesaFocus, setMesaFocus] = useState<string | null>(null);
  const [, redraw] = useState(0);
  // O bot da página do bot (a linha direta): o último em que alguém clicou.
  const [botId, setBotId] = useState("dudoo");
  // O cancelado sai da mesa, da home e da biblioteca; continua no deck dele, esmaecido.
  const live = cards.filter((c) => c.stage !== "cancelado");
  const decide = (id: string, verdict: Verdict) =>
    setCards((cs) => cs.map((c) => (c.id === id ? decideCard(c, verdict) : c)));
  const change = (card: Card) => setCards((cs) => cs.map((c) => (c.id === card.id ? card : c)));
  const openBot = (id: string) => {
    setBotId(id);
    go("bot");
  };
  const openDeck = (id: string) => {
    setDeckId(id);
    go("deck");
  };
  const seeOnTable = (id: string) => {
    setMesaFocus(id);
    go("mesa");
  };
  const createDeck = (name: string) => {
    const deck = addDeck(name);
    redraw((n) => n + 1);
    return deck;
  };
  return (
    <div className="dd-root bt" lang="pt-BR" data-view={view}>
      <header className="ks-top bt-top">
        <div>
          <Anchor href="/" size="xs" className="dd-muted bt-back">
            <ArrowLeft size={12} /> Cozinha
          </Anchor>
          <Group gap="sm">
            <Title order={1} fz={28}>
              Bots, cards e decks
            </Title>
            <Status tone="attention">Estudo</Status>
          </Group>
        </div>
        <Group gap="sm">
          <PillTabs tabs={[...VIEWS]} value={view} onChange={(v) => go(v as View)} />
          <ThemeToggle />
        </Group>
      </header>

      {view === "inicio" && (
        <Home
          cards={live}
          setCards={setCards}
          goMesa={() => go("mesa")}
          goDecks={() => go("decks")}
          openDeck={openDeck}
          talk={() => openBot("dudoo")}
        />
      )}
      {view === "turma" && <Turma made={made} go={go} openBot={openBot} />}
      {view === "bot" && (
        <BotPage
          bots={[...BOTS, ...made]}
          botId={botId}
          setBotId={setBotId}
          cards={cards}
          setCards={setCards}
          decide={decide}
          change={change}
        />
      )}
      {view === "criar" && (
        <Maker
          onCreate={(bot) => {
            setMade((m) => [...m, bot]);
            go("turma");
          }}
        />
      )}
      {view === "card" && <CardEDeck openDeck={openDeck} />}
      {view === "mesa" && (
        <Mesa
          allCards={live}
          gone={cards.filter((c) => c.stage === "cancelado")}
          setCards={setCards}
          decide={decide}
          change={change}
          focus={mesaFocus}
          setFocus={setMesaFocus}
          openDeck={openDeck}
        />
      )}
      {view === "sala" && (
        <Sala
          cards={cards}
          setCards={setCards}
          decide={decide}
          change={change}
          goMesa={() => go("mesa")}
        />
      )}
      {view === "vez" && <SuaVez cards={live} setCards={setCards} decide={decide} />}
      {view === "decks" && (
        <Biblioteca
          cards={live}
          setCards={setCards}
          openDeck={openDeck}
          seeOnTable={seeOnTable}
          createDeck={createDeck}
        />
      )}
      {view === "deck" && (
        <DeckAberto
          cards={cards}
          decide={decide}
          change={change}
          deckId={deckId}
          setDeckId={setDeckId}
          goDecks={() => go("decks")}
          goMesa={() => go("mesa")}
          seeOnTable={seeOnTable}
        />
      )}
    </div>
  );
}

function ThemeToggle() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  return (
    <ActionIcon
      size="lg"
      aria-label={colorScheme === "dark" ? "Tema claro" : "Tema escuro"}
      onClick={() => setColorScheme(colorScheme === "dark" ? "light" : "dark")}
    >
      {colorScheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </ActionIcon>
  );
}

function Sec({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="bt-sec">
      <header>
        <h2>{title}</h2>
        {note && <p className="dd-muted">{note}</p>}
      </header>
      {children}
    </section>
  );
}

/* ——————————————————————————— 1. a turma ——————————————————————————— */

function BotTile({ bot, onOpen }: { bot: Bot; onOpen: () => void }) {
  const { attend, bind } = useAttend();
  return (
    <button type="button" className="bt-tile bt-tile-open" onClick={onOpen} {...bind}>
      <BotFace bot={bot} size={88} mood={bot.rest} live attend={attend} label={bot.name} />
      <b>{bot.name}</b>
      <span className="dd-muted">{bot.role}</span>
    </button>
  );
}

const MOMENTS: { stage: string; mood: DuDooMood; bot: string; note: string }[] = [
  { stage: "Na fila", mood: "esperando", bot: "lance", note: "Sem pressa: o olhar escorrega." },
  { stage: "Fazendo", mood: "pensando", bot: "pena", note: "A pupila salta de ideia em ideia." },
  { stage: "Conferindo", mood: "focado", bot: "selo", note: "Lê linha a linha." },
  { stage: "Sua vez", mood: "curioso", bot: "reel", note: "É uma pergunta dele: olha para você." },
  { stage: "Pronto", mood: "feliz", bot: "lupa", note: "Entregou. De vez em quando, ri." },
  { stage: "Parado", mood: "de-canto", bot: "alo", note: "Travou: olha de lado e espera alguém." },
  { stage: "Sem cards", mood: "dormindo", bot: "regua", note: "Descansa até chegar um card." },
];

function BotRow({ bot, cards }: { bot: Bot; cards: Card[] }) {
  const { attend, bind } = useAttend();
  const mood = moodOf(bot.id, cards);
  const waiting = cards.filter((c) => c.bot === bot.id && c.stage === "vez").length;
  return (
    <li {...bind}>
      <BotFace bot={bot} size={40} mood={mood} attend={attend} />
      <span>
        <b>{bot.name}</b>
        <small className="dd-muted">{doingOf(bot.id, cards)}</small>
      </span>
      {waiting > 0 && <Count>{waiting}</Count>}
    </li>
  );
}

function Turma({
  made,
  go,
  openBot,
}: {
  made: Bot[];
  go: (v: View) => void;
  openBot: (id: string) => void;
}) {
  return (
    <>
      <Sec
        title="DuDoo e a turma"
        note="Os oito que vêm prontos: cada um é o objeto do papel dele com os olhos do DuDoo, a mesma regra do ícone de cada app. Os que você cria nascem no gerador, em formas simples. Passe o mouse: cada um tem o seu gesto e depois segue o ponteiro com o olhar. O clique abre a página do bot, com a conversa contínua com ele."
      >
        <div className="bt-team">
          {[...BOTS, ...made].map((b) => (
            <BotTile key={b.id} bot={b} onOpen={() => openBot(b.id)} />
          ))}
          <button type="button" className="bt-tile bt-tile-new" onClick={() => go("criar")}>
            <span className="bt-tile-plus">
              <Plus size={30} />
            </span>
            <b>Criar um bot</b>
            <span className="dd-muted">Forma, olhar e cor</span>
          </button>
        </div>
      </Sec>

      <Sec
        title="A cara de cada momento"
        note="O estado do card vira a expressão do bot, no vocabulário que o DuDoo já tem. Não existe cara de erro: quando um bot trava, quem fala é a interface, sóbria."
      >
        <div className="bt-moments">
          {MOMENTS.map((m) => (
            <Panel key={m.stage} className="bt-moment">
              <BotFace bot={botOf(m.bot)} size={64} mood={m.mood} live />
              <b>{m.stage}</b>
              <code className="dd-mono dd-muted">{m.mood}</code>
              <span className="dd-muted">{m.note}</span>
            </Panel>
          ))}
        </div>
      </Sec>

      <div className="bt-two">
        <Sec
          title="Na lista"
          note="Parados, eles são o desenho do estado. O que está sob o ponteiro acorda: um rosto vivo por vez."
        >
          <Panel className="bt-list-panel">
            <ul className="bt-list">
              {BOTS.map((b) => (
                <BotRow key={b.id} bot={b} cards={CARDS} />
              ))}
            </ul>
          </Panel>
        </Sec>

        <Sec
          title="Tamanhos e as duas tintas"
          note="Na cor clara o corpo é cheio e o olho é furo; na escura vale o desenho inverso. A pupila nunca fica branca."
        >
          <Panel className="bt-sizes">
            {["dudoo", "lupa", "regua", "alo"].map((id) => (
              <div key={id}>
                {[20, 26, 32, 44, 64].map((s) => (
                  <BotFace key={s} bot={botOf(id)} size={s} />
                ))}
              </div>
            ))}
            <div className="bt-sizes-foot">
              <BotStack bots={BOTS} size={28} max={5} />
              <span className="dd-muted">Os bots de um deck, juntos</span>
            </div>
          </Panel>
          <Block className="bt-rules">
            <ul>
              <li>
                <b>Só os olhos mexem.</b> O corpo não estica, não quica e não ganha boca.
              </li>
              <li>
                <b>O objeto é o papel do bot,</b> reconhecível sem o nome: a lupa pesquisa, o selo
                confere.
              </li>
              <li>
                <b>O DuDoo é o da turma que coordena.</b> É ele quem fala com você e dá os cards.
              </li>
            </ul>
          </Block>
        </Sec>
      </div>
    </>
  );
}

/* ——————————————————————————— 2. card e deck ——————————————————————————— */

function CardEDeck({ openDeck }: { openDeck: (id: string) => void }) {
  const [flipped, setFlipped] = useState(false);
  const sample = CARDS.find((c) => c.id === "c03")!;
  const perStage = STAGES.map((s) => CARDS.find((c) => c.stage === s.id)!);
  return (
    <>
      <Sec
        title="O card: a frente e a conversa"
        note="O card é o átomo: um pedido, um bot, um resultado. Uma conversa vira um card, e a conversa passa a morar no verso dele."
      >
        <div className="bt-anatomy">
          <div className="bt-anatomy-card">
            <BigCard card={sample} flipped={flipped} onFlip={setFlipped} />
          </div>
          <div className="bt-anatomy-notes">
            <Block data-active={!flipped || undefined}>
              <span className="dd-eyebrow">Frente</span>
              <b>Para quem decide</b>
              <p className="dd-muted">
                O que é, quem está fazendo, em que casa está e, se parou, a pergunta com o antes e o
                depois. Dá para decidir sem ler conversa nenhuma.
              </p>
            </Block>
            <Block data-active={flipped || undefined}>
              <span className="dd-eyebrow">Conversar</span>
              <b>Para quem quer falar com o bot</b>
              <p className="dd-muted">
                O verso é um chat de verdade: a sua fala, a de cada bot e, no meio, em linha, a
                ferramenta usada, a passagem de um bot para o outro e a conferência da coluna. O
                chat não morre: mora atrás de cada card.
              </p>
            </Block>
            <Button
              variant="default"
              leftSection={<ArrowsClockwise size={16} />}
              onClick={() => setFlipped(!flipped)}
            >
              Virar o card
            </Button>
          </div>
        </div>
      </Sec>

      <Sec
        title="Na mesa, em cada casa"
        note="O mesmo card, pequeno. O balão no canto vira para a conversa; o título abre. Só o card que parou para você tem botão."
      >
        <div className="bt-four">
          {perStage.map((c) => (
            <div key={c.id}>
              <span className="dd-eyebrow">{stageLabel(c.stage)}</span>
              <BoardCard card={c} />
            </div>
          ))}
        </div>
      </Sec>

      <Sec
        title="O que mais um card diz"
        note="Parado: bateu num teto ou falhou, e espera uma pessoa como o card da sua vez, em outro tom e com o motivo no lugar da pergunta. De outra pessoa: o card espera alguém da equipe, e mostra quem. Dormindo: o bot marcou uma hora para voltar. De rotina: volta sozinho. Cancelado: saiu da mesa e fica no deck, esmaecido."
      >
        <div className="bt-four bt-five">
          {[
            ["Parado", "c16"],
            ["Espera outra pessoa", "c12"],
            ["Hora marcada", "c19"],
            ["Rotina", "c07"],
            ["Cancelado", "c18"],
          ].map(([label, id]) => (
            <div key={id}>
              <span className="dd-eyebrow">{label}</span>
              <BoardCard card={CARDS.find((c) => c.id === id)!} />
            </div>
          ))}
        </div>
      </Sec>

      <Sec
        title="O deck"
        note="O que merece ficar junto vira um deck: um lançamento, a rotina da semana, uma fila de leads. Fechado, é uma pilha; com o mouse, abre em leque; no clique, abre inteiro."
      >
        <div className="bt-decks">
          {DECKS.map((d) => (
            <DeckFan
              key={d.id}
              deck={d}
              cards={CARDS.filter((c) => c.deck === d.id)}
              onOpen={() => openDeck(d.id)}
            />
          ))}
        </div>
      </Sec>

      <Sec
        title="A pilha"
        note="Três cards ou mais na mesma casa ficam um atrás do outro, só com a primeira linha à vista. Um clique abre."
      >
        <div className="bt-pile-demo">
          <Pile
            deck={deckOf("verao")}
            cards={CARDS.filter((c) => c.deck === "verao").slice(0, 4)}
            render={(c) => <BoardCard card={c} hideDeck />}
          />
        </div>
      </Sec>
    </>
  );
}

/* ——————————————————————————— 3. a mesa ——————————————————————————— */

type LaneMode = "bots" | "decks" | "none";
type SetCards = Dispatch<SetStateAction<Card[]>>;

function LaneBot({ bot, cards }: { bot: Bot; cards: Card[] }) {
  const { attend, bind } = useAttend();
  return (
    <div className="bt-lane-head" {...bind}>
      <BotFace bot={bot} size={44} mood={moodOf(bot.id, cards)} live attend={attend} />
      <span>
        <b>{bot.name}</b>
        <small className="dd-muted">{bot.role}</small>
        <small className="bt-lane-doing">{doingOf(bot.id, cards)}</small>
      </span>
    </div>
  );
}

function LaneDeck({ deck, cards }: { deck?: Deck; cards: Card[] }) {
  const bots = [...new Set(cards.map((c) => c.bot))].map(botOf);
  const done = cards.filter((c) => c.stage === "pronto").length;
  return (
    <div className="bt-lane-head">
      <span className="bt-lane-deck">
        <CardsThree size={22} />
      </span>
      <span>
        <b>{deck ? deck.name : "Avulsos"}</b>
        <small className="dd-muted dd-num">
          {done} de {cards.length} prontos
        </small>
        <BotStack bots={bots} size={20} />
      </span>
    </div>
  );
}

/** O card na mão: qual é, o tamanho dele e por onde foi pego. */
type Drag = {
  id: string;
  hideDeck: boolean;
  w: number;
  dx: number;
  dy: number;
  x: number;
  y: number;
};

// Uma imagem vazia no lugar da imagem de arrasto do navegador, que fotografa o card achatado
// (o verso por cima, espelhado) e meio transparente. Quem acompanha o cursor é o card levantado.
const NO_GHOST = new Image();
NO_GHOST.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function Mesa({
  allCards,
  gone,
  setCards,
  decide,
  change,
  focus,
  setFocus,
  openDeck,
}: {
  allCards: Card[];
  /** Os cancelados: fora das casas, numa gaveta no pé da mesa. */
  gone: Card[];
  setCards: SetCards;
  decide: (id: string, verdict: Verdict) => void;
  change: (card: Card) => void;
  /** O deck em foco: a mesa mostra só os cards dele. */
  focus: string | null;
  setFocus: (id: string | null) => void;
  openDeck: (id: string) => void;
}) {
  const focusDeck = deckOf(focus ?? undefined);
  // A mesa é da equipe: por padrão mostra os cards de todos; "Minhas" deixa só os que você
  // pediu e os que esperam você.
  const [whose, setWhose] = useState<"todos" | "minhas">("todos");
  const cards = (focus ? allCards.filter((c) => c.deck === focus) : allCards).filter(
    (c) => whose === "todos" || (c.owner ?? ME) === ME || turnOf(c) === ME,
  );
  const [mode, setMode] = useState<LaneMode>("bots");
  const [openId, setOpenId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [who, setWho] = useState("auto");
  const open = [...allCards, ...gone].find((c) => c.id === openId);

  const [drag, setDrag] = useState<Drag | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const dragCard = drag ? allCards.find((c) => c.id === drag.id) : undefined;

  useEffect(() => {
    if (!drag) return;
    const follow = (e: DragEvent) => {
      if (ghost.current)
        ghost.current.style.transform = `translate(${e.clientX - drag.dx}px, ${e.clientY - drag.dy}px)`;
    };
    // Solto num deck, o card pode mudar de casa e o dragend dele não chega: o drop encerra também.
    const end = () => {
      dragging.current = false;
      setDrag(null);
    };
    document.addEventListener("dragover", follow);
    document.addEventListener("drop", end, true);
    document.addEventListener("dragend", end, true);
    return () => {
      document.removeEventListener("dragover", follow);
      document.removeEventListener("drop", end, true);
      document.removeEventListener("dragend", end, true);
    };
  }, [drag]);

  const give = () => {
    const title = text.trim();
    if (!title) return;
    const bot = who === "auto" ? guessBot(title) : who;
    setCards((cs) => [
      {
        id: `n${cs.length + 1}`,
        title,
        deck: focus ?? undefined,
        bot,
        stage: "fila",
        summary: "Acabou de entrar. Espera a vez.",
        steps: [0, 3],
        artifacts: [],
        trail: [{ who: "voce", text: title, when: "agora" }],
        when: "agora",
        cost: "0 créditos",
        fresh: true,
      },
      ...cs,
    ]);
    setText("");
  };

  const lanes: { key: string; head: ReactNode; cards: Card[] }[] =
    mode === "bots"
      ? BOTS.map((b) => ({
          key: b.id,
          head: <LaneBot bot={b} cards={cards} />,
          cards: cards.filter((c) => c.bot === b.id),
        })).filter((lane) => !focus || lane.cards.length > 0)
      : mode === "decks"
        ? [...DECKS, undefined]
            .filter((d) => !focus || d?.id === focus)
            .map((d) => {
              const list = cards.filter((c) => c.deck === d?.id);
              return {
                key: d?.id ?? "avulsos",
                head: <LaneDeck deck={d} cards={list} />,
                cards: list,
              };
            })
        : [{ key: "all", head: null, cards }];

  // O card se arrasta: solto num deck da prateleira, passa a ser dele.
  const render = (c: Card, hideDeck = false) => (
    <div
      className="bt-drag"
      data-dragging={drag?.id === c.id || undefined}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", c.id);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setDragImage(NO_GHOST, 0, 0);
        const box = e.currentTarget.getBoundingClientRect();
        const start: Drag = {
          id: c.id,
          hideDeck: hideDeck || !!focus,
          w: box.width,
          dx: e.clientX - box.left,
          dy: e.clientY - box.top,
          x: e.clientX,
          y: e.clientY,
        };
        // Só depois do dragstart: mexer na página dentro dele cancela o arrasto no Chrome.
        dragging.current = true;
        setTimeout(() => {
          if (dragging.current) setDrag(start);
        }, 0);
      }}
      onDragEnd={() => {
        dragging.current = false;
        setDrag(null);
      }}
    >
      <BoardCard
        card={c}
        hideDeck={hideDeck || !!focus}
        onOpen={(x) => setOpenId(x.id)}
        onDecide={(x, verdict) => decide(x.id, verdict)}
      />
    </div>
  );

  const cell = (list: Card[]) => {
    if (mode !== "none" || focus)
      return <Pile cards={list} render={(c) => render(c, mode === "decks")} />;
    // Sem raias: os cards de um deck na mesma casa viram a pilha dele; os avulsos ficam soltos.
    const loose = list.filter((c) => !c.deck);
    return (
      <>
        {loose.map((c) => (
          <div key={c.id}>{render(c)}</div>
        ))}
        {DECKS.map((d) => {
          const mine = list.filter((c) => c.deck === d.id);
          return mine.length > 0 ? (
            <Pile key={d.id} deck={d} cards={mine} min={2} render={(c) => render(c, true)} />
          ) : null;
        })}
      </>
    );
  };

  return (
    <>
      <div className="bt-mesa-bar">
        <form
          className="bt-composer"
          onSubmit={(e) => {
            e.preventDefault();
            give();
          }}
        >
          <TextInput
            value={text}
            onChange={(e) => setText(e.currentTarget.value)}
            placeholder="O que precisa ser feito? Vira um card."
            aria-label="Novo card"
            leftSection={<Plus size={16} />}
          />
          <Select
            value={who}
            onChange={(v) => v && setWho(v)}
            allowDeselect={false}
            aria-label="Quem pega o card"
            data={[
              { value: "auto", label: "DuDoo escolhe" },
              ...BOTS.filter((b) => b.id !== "dudoo").map((b) => ({ value: b.id, label: b.name })),
            ]}
          />
          <Button type="submit" disabled={!text.trim()}>
            Dar o card
          </Button>
        </form>
        <div className="bt-mesa-switches">
          <SegmentedControl
            value={whose}
            onChange={(v) => setWhose(v as "todos" | "minhas")}
            aria-label="De quem são os cards"
            data={[
              { value: "todos", label: "De todos" },
              { value: "minhas", label: "Minhas" },
            ]}
          />
          <SegmentedControl
            value={mode}
            onChange={(v) => setMode(v as LaneMode)}
            data={[
              { value: "bots", label: "Raias por bot" },
              { value: "decks", label: "Raias por deck" },
              { value: "none", label: "Sem raias" },
            ]}
          />
        </div>
      </div>

      <div className="bt-shelf">
        <span className="dd-eyebrow">Decks</span>
        {DECKS.map((d) => (
          <ShelfDeck
            key={d.id}
            deck={d}
            cards={allCards.filter((c) => c.deck === d.id)}
            active={focus === d.id}
            onPick={() => setFocus(focus === d.id ? null : d.id)}
            onDropCard={(id) =>
              setCards((cs) => cs.map((c) => (c.id === id ? { ...c, deck: d.id } : c)))
            }
          />
        ))}
        <span className="bt-shelf-hint dd-muted">
          Clique num deck para ver só ele na mesa. Arraste um card até um deck para juntar.
        </span>
      </div>

      {focusDeck && (
        <div className="bt-deck-bar">
          <DeckChip deck={focusDeck} count={cards.length} />
          <span className="dd-muted">A mesa mostra só este deck. Card novo entra nele.</span>
          <Button
            variant="default"
            size="xs"
            leftSection={<ArrowsOutSimple size={14} />}
            onClick={() => openDeck(focusDeck.id)}
          >
            Abrir o deck
          </Button>
          <Button variant="subtle" color="gray" size="xs" onClick={() => setFocus(null)}>
            Ver a mesa toda
          </Button>
        </div>
      )}

      <div className="bt-board">
        <div className="bt-grid" data-lanes={mode !== "none" || undefined}>
          {mode !== "none" && <div className="bt-corner" />}
          {STAGES.map((s) => (
            <div key={s.id} className="bt-col-head" data-stage={s.id}>
              <b>{s.id === "vez" && whose === "todos" ? "Vez de alguém" : s.label}</b>
              <Count>{cards.filter((c) => c.stage === s.id).length}</Count>
              <small className="dd-muted">{s.hint}</small>
            </div>
          ))}
          {lanes.map((lane) => (
            <div key={lane.key} className="bt-lane">
              {lane.head}
              {STAGES.map((s) => (
                <div key={s.id} className="bt-cell" data-stage={s.id}>
                  {cell(lane.cards.filter((c) => c.stage === s.id))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {gone.length > 0 && (
        <details className="bt-gone">
          <summary>
            Cancelados <Count>{gone.length}</Count>
            <span className="dd-muted">
              Saíram da mesa. Cada um continua no deck dele, e dá para reabrir.
            </span>
          </summary>
          <div className="bt-gone-list">
            {gone.map((c) => (
              <BoardCard
                key={c.id}
                card={c}
                onOpen={(x) => setOpenId(x.id)}
                onDecide={(x, verdict) => decide(x.id, verdict)}
              />
            ))}
          </div>
        </details>
      )}

      {drag && dragCard && (
        <div
          ref={ghost}
          className="bt-held"
          aria-hidden
          style={{
            width: drag.w,
            transform: `translate(${drag.x - drag.dx}px, ${drag.y - drag.dy}px)`,
          }}
        >
          <BoardCard card={{ ...dragCard, fresh: false }} hideDeck={drag.hideDeck} />
        </div>
      )}

      {open && (
        <OpenCard
          card={open}
          onClose={() => setOpenId(null)}
          onDecide={(c, verdict) => {
            decide(c.id, verdict);
            setOpenId(null);
          }}
          onChange={change}
        />
      )}
    </>
  );
}

/* ——————————————————————————— 4. sua vez ——————————————————————————— */

function WorkingBot({ card }: { card: Card }) {
  const { attend, bind } = useAttend();
  const bot = botOf(card.bot);
  return (
    <li {...bind}>
      <BotFace bot={bot} size={30} mood="pensando" live attend={attend} />
      <span>
        <b>{bot.name}</b>
        <small className="dd-muted">{card.title}</small>
      </span>
      <StepDots steps={card.steps} />
    </li>
  );
}

function SuaVez({
  cards,
  setCards,
  decide,
}: {
  cards: Card[];
  setCards: SetCards;
  decide: (id: string, verdict: Verdict) => void;
}) {
  const working = cards.filter((c) => c.stage === "fazendo");
  return (
    <div className="bt-vez">
      <Panel className="bt-vez-table">
        <span className="dd-eyebrow">Na mesa agora</span>
        <ul>
          {working.map((c) => (
            <WorkingBot key={c.id} card={c} />
          ))}
        </ul>
      </Panel>
      <FocusHand cards={cards} onDecide={decide} onReset={() => setCards(CARDS)} bench />
    </div>
  );
}

/* ——————————————————————————— 5. deck aberto ——————————————————————————— */

function Leque({
  cards,
  onDecide,
  onChange,
}: {
  cards: Card[];
  onDecide: (id: string, verdict: Verdict) => void;
  onChange: (card: Card) => void;
}) {
  const [active, setActive] = useState(Math.min(2, cards.length - 1));
  // A aba da bancada vale para o deck: quem está nos artefatos de um card segue neles no próximo.
  const [tab, setTab] = useState<BenchTab>("conversa");
  // Com o painel estreito não cabem os dois lados: fica um por vez, e um botão troca.
  const [side, setSide] = useState<"card" | "bench">("card");
  return (
    <div className="bt-leque">
      {cards.map((c, i) => {
        const bot = botOf(c.bot);
        const on = i === active;
        return (
          <section
            key={c.id}
            className="bt-leque-panel"
            data-active={on || undefined}
            data-closed={c.stage === "cancelado" || undefined}
            style={{ "--bt-c": bot.color } as CSSProperties}
          >
            <button
              type="button"
              className="bt-leque-spine"
              aria-expanded={on}
              onClick={() => setActive(i)}
            >
              <span className="dd-num">{String(i + 1).padStart(2, "0")}</span>
              <b>{c.title}</b>
              <BotFace bot={bot} size={28} mood={cardMood(c)} />
            </button>
            {on && (
              <div className="bt-leque-body" data-side={side}>
                <div className="bt-leque-text">
                  <div className="bt-leque-top">
                    <Status tone={cardTone(c)}>{cardLabel(c)}</Status>
                    <FlipButton to="chat" text="Conversar" onClick={() => setSide("bench")} />
                  </div>
                  <h3>{c.title}</h3>
                  <div className="bt-big-bot">
                    <BotFace bot={bot} size={40} mood={cardMood(c)} live />
                    <span>
                      <b>{bot.name}</b>
                      <small>{bot.role}</small>
                    </span>
                  </div>
                  <CardMarks card={c} />
                  <p className="dd-muted">{c.summary}</p>
                  <AskBox card={c}>
                    <AskActions card={c} onDecide={(verdict) => onDecide(c.id, verdict)} />
                  </AskBox>
                  <div className="bt-big-foot dd-num">
                    <span>{c.when}</span>
                    <span>{c.cost}</span>
                    <span>
                      {c.steps[0]} de {c.steps[1]} passos
                    </span>
                  </div>
                </div>
                <div className="bt-leque-side">
                  <div className="bt-leque-top">
                    <b>{c.title}</b>
                    <FlipButton to="front" text="Card" onClick={() => setSide("card")} />
                  </div>
                  <Bench key={c.id} card={c} chat tab={tab} onTab={setTab} onChange={onChange} />
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

const LIFE: {
  stage: string;
  who: string;
  when: string;
  text: string;
  arts: string[];
  gate?: string;
}[] = [
  {
    stage: "Pedido",
    who: "voce",
    when: "seg 9h02",
    text: "Quero um carrossel do lançamento do Verão para sexta, com a nossa cara.",
    arts: [],
  },
  {
    stage: "Pesquisa",
    who: "lupa",
    when: "seg 9h21",
    text: "Passei adiante o resumo: 9 termos com intenção de compra, o melhor é “moda praia plus size”.",
    arts: ["termos-verao.xlsx"],
    gate: "A planilha existe e tem a coluna de volume. Avançou.",
  },
  {
    stage: "Texto",
    who: "pena",
    when: "seg 10h02",
    text: "Cinco telas escritas: a promessa na primeira, três benefícios, a chamada no fim.",
    arts: ["telas.md"],
    gate: "As cinco telas têm título e texto. Avançou.",
  },
  {
    stage: "Arte",
    who: "reel",
    when: "seg 10h12",
    text: "Carrossel montado no Slides, com a marca da cliente.",
    arts: ["Carrossel Verão", "legenda.md"],
    gate: "O artefato existe. Avançou.",
  },
  {
    stage: "Revisão de marca",
    who: "selo",
    when: "seg 10h15",
    text: "Cores e fonte certas. Troquei a foto da tela 3, que era de banco de imagens.",
    arts: [],
    gate: "Uma volta de três. Avançou.",
  },
  {
    stage: "Sua vez",
    who: "reel",
    when: "seg 10h16",
    text: "Agendar o carrossel no Instagram, sexta às 10h?",
    arts: [],
    gate: "Enviar para fora pede uma pessoa. Parou aqui.",
  },
];

function Vida() {
  return (
    <div className="bt-life">
      {LIFE.map((l, i) => {
        const bot = l.who === "voce" ? undefined : botOf(l.who);
        return (
          <article
            key={l.stage}
            className="bt-life-card"
            style={{ "--i": i, "--bt-c": bot?.color ?? "var(--dd-sunken)" } as CSSProperties}
          >
            <header>
              <span className="dd-num">{String(i + 1).padStart(2, "0")}</span>
              <b>{l.stage}</b>
              {bot ? <BotFace bot={bot} size={24} /> : <PersonFace who={ME} size={24} />}
              <span>{bot ? bot.name : "Você"}</span>
              <time className="dd-num">{l.when}</time>
            </header>
            <p>{l.text}</p>
            {l.arts.length > 0 && (
              <ul className="bt-art-chips">
                {l.arts.map((a) => (
                  <li key={a}>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            )}
            {l.gate && (
              <p className="bt-life-gate">
                <ShieldCheck size={15} /> {l.gate}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}

function DeckAberto({
  cards: allCards,
  decide,
  change,
  deckId,
  setDeckId,
  goDecks,
  goMesa,
  seeOnTable,
}: {
  cards: Card[];
  decide: (id: string, verdict: Verdict) => void;
  change: (card: Card) => void;
  deckId: string;
  setDeckId: (id: string) => void;
  goDecks: () => void;
  goMesa: () => void;
  seeOnTable: (id: string) => void;
}) {
  const deck = deckOf(deckId) ?? DECKS[0]!;
  // Um deck guardado tem os cards dele fora da mesa.
  const kept = SHELVED.find((s) => s.deck.id === deck.id);
  // O cancelado continua no deck, por último e esmaecido; não entra na conta dos prontos.
  const mine = allCards.filter((c) => c.deck === deck.id);
  const alive = mine.filter((c) => c.stage !== "cancelado");
  const closed = mine.length - alive.length;
  const cards = kept ? kept.cards : [...alive, ...mine.filter((c) => c.stage === "cancelado")];
  const count = (id: string) =>
    allCards.filter((c) => c.deck === id && c.stage !== "cancelado").length;
  return (
    <>
      <Sec
        title="O deck aberto, em leque"
        note="Os cards de um deck lado a lado: cada lombada é um card, com o bot e a casa dele. O aberto mostra a frente e, ao lado, a bancada do card, que abre na conversa. É a ordem do trabalho, da pesquisa à campanha."
      >
        <div className="bt-leque-head">
          <Button
            variant="subtle"
            color="gray"
            size="xs"
            leftSection={<ArrowLeft size={14} />}
            onClick={goDecks}
          >
            Todos os decks
          </Button>
          <PillTabs
            value={deck.id}
            onChange={setDeckId}
            tabs={[
              ...DECKS.map((d) => ({ value: d.id, label: d.name, count: count(d.id) })),
              ...(kept ? [{ value: deck.id, label: deck.name, count: cards.length }] : []),
            ]}
          />
          <BotStack bots={[...new Set(cards.map((c) => c.bot))].map(botOf)} size={24} max={6} />
          <span className="dd-muted dd-num">
            {kept
              ? `Guardado em ${kept.closed}`
              : `${alive.filter((c) => c.stage === "pronto").length} de ${alive.length} prontos` +
                (closed > 0 ? ` · ${closed} ${closed === 1 ? "cancelado" : "cancelados"}` : "")}
          </span>
          {!kept && (
            <Button
              className="bt-leque-table"
              variant="default"
              size="xs"
              rightSection={<ArrowRight size={14} />}
              onClick={() => seeOnTable(deck.id)}
            >
              Ver na mesa
            </Button>
          )}
        </div>
        {cards.length > 0 ? (
          <Leque key={deck.id} cards={cards} onDecide={decide} onChange={change} />
        ) : (
          <Panel className="bt-vez-empty">
            <EmptyState
              title="Este deck está vazio"
              action={
                <Button variant="default" onClick={goMesa}>
                  Abrir a mesa
                </Button>
              }
            >
              Na mesa, arraste um card até este deck na prateleira.
            </EmptyState>
          </Panel>
        )}
      </Sec>

      <Sec
        title="A vida de um card"
        note="Não é a conversa (essa fica atrás do card, em chat): é o caminho do card pelas casas. Cada passagem é um card que sobe e encosta no anterior. Role dentro da caixa. De uma casa para a outra passam o resumo e os artefatos, não a conversa inteira."
      >
        <Vida />
      </Sec>
    </>
  );
}
