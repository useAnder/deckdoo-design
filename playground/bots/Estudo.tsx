import {
  useEffect,
  useMemo,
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
  OpenCard,
  Pile,
  STAGE_TONE,
  StepDots,
  type BenchTab,
} from "./card.js";
import {
  BOTS,
  CARDS,
  DECKS,
  SHELVED,
  STAGES,
  STAGE_MOOD,
  addDeck,
  botOf,
  deckOf,
  guessBot,
  doingOf,
  moodOf,
  stageLabel,
  type Bot,
  type Card,
  type Deck,
  type Stage,
} from "./data.js";
import { BotFace, BotStack, useAttend } from "./face.js";
import { FocusHand, Home } from "./home.js";
import { Biblioteca } from "./library.js";
import { Maker } from "./maker.js";
import { DeckFan, ShelfDeck } from "./shelf.js";
import "../kitchen.css";
import "./bots.css";

/**
 * O estudo de bots, cards e decks (`/bots.html`): a interface do app de bots do DeckDoo
 * (`EloquentCore/docs/bots-e-board.md`), pensada em cards e não em conversa. A home (`home.tsx`)
 * e sete vistas de estudo (criar um bot está em `maker.tsx`, a biblioteca de decks em
 * `library.tsx`): a turma (os bots como a família do DuDoo), o card e o deck (o átomo e o
 * agrupamento), a mesa (o board com raias), a sua vez (só o que espera
 * você), os decks (a biblioteca) e o deck aberto (o leque e a vida do card). Os cards são os
 * mesmos em todas as vistas. É estudo: nada daqui está no pacote.
 */

const VIEWS = [
  { value: "inicio", label: "Início" },
  { value: "turma", label: "A turma" },
  { value: "criar", label: "Criar um bot" },
  { value: "card", label: "Card e deck" },
  { value: "mesa", label: "A mesa" },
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
          cards={cards}
          setCards={setCards}
          goMesa={() => go("mesa")}
          goDecks={() => go("decks")}
          openDeck={openDeck}
        />
      )}
      {view === "turma" && <Turma made={made} go={go} />}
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
          allCards={cards}
          setCards={setCards}
          focus={mesaFocus}
          setFocus={setMesaFocus}
          openDeck={openDeck}
        />
      )}
      {view === "vez" && <SuaVez cards={cards} setCards={setCards} />}
      {view === "decks" && (
        <Biblioteca
          cards={cards}
          setCards={setCards}
          openDeck={openDeck}
          seeOnTable={seeOnTable}
          createDeck={createDeck}
        />
      )}
      {view === "deck" && (
        <DeckAberto
          cards={cards}
          setCards={setCards}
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

function BotTile({ bot }: { bot: Bot }) {
  const { attend, bind } = useAttend();
  return (
    <div className="bt-tile" {...bind}>
      <BotFace bot={bot} size={88} mood={bot.rest} live attend={attend} label={bot.name} />
      <b>{bot.name}</b>
      <span className="dd-muted">{bot.role}</span>
    </div>
  );
}

const MOMENTS: { stage: string; mood: DuDooMood; bot: string; note: string }[] = [
  { stage: "Na fila", mood: "esperando", bot: "lance", note: "Sem pressa: o olhar escorrega." },
  { stage: "Fazendo", mood: "pensando", bot: "pena", note: "A pupila salta de ideia em ideia." },
  { stage: "Conferindo", mood: "focado", bot: "selo", note: "Lê linha a linha." },
  { stage: "Sua vez", mood: "curioso", bot: "reel", note: "É uma pergunta dele: olha para você." },
  { stage: "Pronto", mood: "feliz", bot: "lupa", note: "Entregou. De vez em quando, ri." },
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

function Turma({ made, go }: { made: Bot[]; go: (v: View) => void }) {
  return (
    <>
      <Sec
        title="DuDoo e a turma"
        note="Os oito que vêm prontos: cada um é o objeto do papel dele com os olhos do DuDoo, a mesma regra do ícone de cada app. Os que você cria nascem no gerador, em formas simples. Passe o mouse: cada um tem o seu gesto e depois segue o ponteiro com o olhar."
      >
        <div className="bt-team">
          {[...BOTS, ...made].map((b) => (
            <BotTile key={b.id} bot={b} />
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

function Mesa({
  allCards,
  setCards,
  focus,
  setFocus,
  openDeck,
}: {
  allCards: Card[];
  setCards: SetCards;
  /** O deck em foco: a mesa mostra só os cards dele. */
  focus: string | null;
  setFocus: (id: string | null) => void;
  openDeck: (id: string) => void;
}) {
  const focusDeck = deckOf(focus ?? undefined);
  const cards = focus ? allCards.filter((c) => c.deck === focus) : allCards;
  const [mode, setMode] = useState<LaneMode>("bots");
  const [openId, setOpenId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [who, setWho] = useState("auto");
  const open = allCards.find((c) => c.id === openId);

  const move = (id: string, stage: Stage) =>
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, stage, fresh: false } : c)));
  const approve = (c: Card) => move(c.id, "pronto");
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
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", c.id);
        e.dataTransfer.effectAllowed = "move";
      }}
    >
      <BoardCard
        card={c}
        hideDeck={hideDeck || !!focus}
        onOpen={(x) => setOpenId(x.id)}
        onApprove={approve}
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
              <b>{s.label}</b>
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

      {open && (
        <OpenCard
          card={open}
          onClose={() => setOpenId(null)}
          onApprove={(c) => {
            approve(c);
            setOpenId(null);
          }}
          onReturn={(c) => {
            move(c.id, "fazendo");
            setOpenId(null);
          }}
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

function SuaVez({ cards, setCards }: { cards: Card[]; setCards: SetCards }) {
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
      <FocusHand
        cards={cards}
        onDecide={(id, stage) =>
          setCards((cs) => cs.map((c) => (c.id === id ? { ...c, stage } : c)))
        }
        onReset={() => setCards(CARDS)}
        bench
      />
    </div>
  );
}

/* ——————————————————————————— 5. deck aberto ——————————————————————————— */

function Leque({
  cards,
  onDecide,
}: {
  cards: Card[];
  onDecide: (id: string, stage: Stage) => void;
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
              <BotFace bot={bot} size={28} mood={STAGE_MOOD[c.stage]} />
            </button>
            {on && (
              <div className="bt-leque-body" data-side={side}>
                <div className="bt-leque-text">
                  <div className="bt-leque-top">
                    <Status tone={STAGE_TONE[c.stage]}>{stageLabel(c.stage)}</Status>
                    <FlipButton to="chat" text="Conversar" onClick={() => setSide("bench")} />
                  </div>
                  <h3>{c.title}</h3>
                  <div className="bt-big-bot">
                    <BotFace bot={bot} size={40} mood={STAGE_MOOD[c.stage]} live />
                    <span>
                      <b>{bot.name}</b>
                      <small>{bot.role}</small>
                    </span>
                  </div>
                  <p className="dd-muted">{c.summary}</p>
                  <AskBox card={c}>
                    <AskActions
                      card={c}
                      onApprove={() => onDecide(c.id, "pronto")}
                      onReturn={() => onDecide(c.id, "fazendo")}
                    />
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
                  <Bench key={c.id} card={c} chat tab={tab} onTab={setTab} />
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
              {bot ? (
                <BotFace bot={bot} size={24} />
              ) : (
                <span className="bt-who" style={{ width: 24, height: 24 }}>
                  Vc
                </span>
              )}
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
  setCards,
  deckId,
  setDeckId,
  goDecks,
  goMesa,
  seeOnTable,
}: {
  cards: Card[];
  setCards: SetCards;
  deckId: string;
  setDeckId: (id: string) => void;
  goDecks: () => void;
  goMesa: () => void;
  seeOnTable: (id: string) => void;
}) {
  const deck = deckOf(deckId) ?? DECKS[0]!;
  // Um deck guardado tem os cards dele fora da mesa.
  const kept = SHELVED.find((s) => s.deck.id === deck.id);
  const cards = kept ? kept.cards : allCards.filter((c) => c.deck === deck.id);
  const count = (id: string) => allCards.filter((c) => c.deck === id).length;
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
              : `${cards.filter((c) => c.stage === "pronto").length} de ${cards.length} prontos`}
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
          <Leque
            key={deck.id}
            cards={cards}
            onDecide={(id, stage) =>
              setCards((cs) => cs.map((c) => (c.id === id ? { ...c, stage } : c)))
            }
          />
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
