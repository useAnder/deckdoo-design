import { useState, type Dispatch, type SetStateAction } from "react";
import { Button, TextInput } from "@mantine/core";
import { MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { Block, EmptyState, PillTabs } from "@deckdoo/design";
import { BOTS, DECKS, SHELVED, botOf, type Card, type Deck } from "./data.js";
import { BotFace, BotStack, useAttend } from "./face.js";
import { DeckFan, DeckProgress } from "./shelf.js";

/*
 * A biblioteca de decks: todos os decks num lugar só. Em cima, os que têm trabalho andando (os
 * que esperam você primeiro); embaixo, os guardados, que saíram da mesa. Cada deck é a mesma
 * pilha em leque da home: o mouse espia, o clique abre. Daqui também nasce um deck novo.
 */

type Filter = "todos" | "vez" | "andamento" | "guardados";

interface Entry {
  deck: Deck;
  cards: Card[];
  /** A data em que o deck foi guardado; sem ela, o deck está na mesa. */
  closed?: string;
}

function LibDeck({
  entry,
  openDeck,
  seeOnTable,
}: {
  entry: Entry;
  openDeck: (id: string) => void;
  seeOnTable: (id: string) => void;
}) {
  const { deck, cards, closed } = entry;
  const waiting = cards.filter((c) => c.stage === "vez").length;
  const done = cards.filter((c) => c.stage === "pronto").length;
  const bots = [...new Set(cards.map((c) => c.bot))].map(botOf);
  return (
    <div className="bt-lib-deck" data-shelved={closed ? true : undefined}>
      <DeckFan
        deck={deck}
        cards={cards}
        onOpen={() => openDeck(deck.id)}
        label={
          <span className="bt-lib-label">
            <b>{deck.name}</b>
            {cards.length > 0 && <DeckProgress cards={cards} />}
            <span className="bt-lib-meta dd-num">
              {waiting > 0 && (
                <em>{waiting === 1 ? "1 espera você" : `${waiting} esperam você`}</em>
              )}
              <span className="dd-muted">
                {cards.length === 0
                  ? "Vazio. Arraste cards da mesa."
                  : closed
                    ? `${cards.length} cards · guardado em ${closed}`
                    : `${done} de ${cards.length} prontos`}
              </span>
            </span>
            {bots.length > 0 && <BotStack bots={bots} size={20} max={5} />}
          </span>
        }
      />
      {!closed && (
        <button type="button" className="bt-lib-link" onClick={() => seeOnTable(deck.id)}>
          Ver na mesa
        </button>
      )}
    </div>
  );
}

export function Biblioteca({
  cards,
  setCards,
  openDeck,
  seeOnTable,
  createDeck,
}: {
  cards: Card[];
  setCards: Dispatch<SetStateAction<Card[]>>;
  openDeck: (id: string) => void;
  seeOnTable: (id: string) => void;
  createDeck: (name: string) => Deck;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");
  const [name, setName] = useState("");
  const [hint, setHint] = useState(true);
  const { attend, bind } = useAttend();

  const waitingIn = (e: Entry) => e.cards.filter((c) => c.stage === "vez").length;
  const active: Entry[] = DECKS.map((deck) => ({
    deck,
    cards: cards.filter((c) => c.deck === deck.id),
  })).sort((a, b) => waitingIn(b) - waitingIn(a));
  const shelved: Entry[] = SHELVED;

  const q = query.trim().toLowerCase();
  const match = (e: Entry) =>
    !q ||
    e.deck.name.toLowerCase().includes(q) ||
    e.cards.some((c) => c.title.toLowerCase().includes(q));
  const showActive = active.filter(
    (e) => match(e) && filter !== "guardados" && (filter !== "vez" || waitingIn(e) > 0),
  );
  const showShelved = shelved.filter(
    (e) => match(e) && (filter === "todos" || filter === "guardados"),
  );

  // Os dois avulsos do exemplo tratam do mesmo assunto: o DuDoo sugere juntar.
  const loose = cards.filter((c) => !c.deck && (c.id === "c12" || c.id === "c14"));
  const join = () => {
    const deck = createDeck("Tráfego e medição");
    const ids = loose.map((c) => c.id);
    setCards((cs) => cs.map((c) => (ids.includes(c.id) ? { ...c, deck: deck.id } : c)));
  };

  return (
    <>
      <div className="bt-lib-bar">
        <TextInput
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          placeholder="Buscar um deck ou um card"
          aria-label="Buscar um deck ou um card"
          leftSection={<MagnifyingGlass size={16} />}
        />
        <PillTabs
          value={filter}
          onChange={(v) => setFilter(v as Filter)}
          tabs={[
            { value: "todos", label: "Todos", count: active.length + shelved.length },
            {
              value: "vez",
              label: "Esperam você",
              count: active.filter((e) => waitingIn(e) > 0).length || undefined,
            },
            { value: "andamento", label: "Na mesa", count: active.length },
            { value: "guardados", label: "Guardados", count: shelved.length },
          ]}
        />
        <form
          className="bt-composer"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            createDeck(name.trim());
            setName("");
            setFilter("todos");
          }}
        >
          <TextInput
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            placeholder="Dê um nome. Vira um deck."
            aria-label="Nome do deck novo"
            leftSection={<Plus size={16} />}
          />
          <Button type="submit" variant="default" disabled={!name.trim()}>
            Criar o deck
          </Button>
        </form>
      </div>

      {hint && loose.length === 2 && filter === "todos" && !q && (
        <Block className="bt-lib-hint" {...bind}>
          <BotFace bot={BOTS[0]!} size={44} mood="curioso" live attend={attend} label="DuDoo" />
          <p>
            <b>Dois cards avulsos tratam do mesmo assunto.</b>{" "}
            <span className="dd-muted">
              {loose.map((c) => c.title).join(" e ")}. Quer juntar os dois num deck?
            </span>
          </p>
          <Button variant="subtle" color="gray" size="xs" onClick={() => setHint(false)}>
            Agora não
          </Button>
          <Button variant="default" size="xs" onClick={join}>
            Juntar num deck
          </Button>
        </Block>
      )}

      {showActive.length > 0 && (
        <section className="bt-sec">
          <header>
            <h2>Na mesa</h2>
            <p className="dd-muted">
              Os decks com trabalho andando. Os que esperam você vêm primeiro. O mouse espia os
              cards; o clique abre o deck.
            </p>
          </header>
          <div className="bt-lib-grid">
            {showActive.map((e) => (
              <LibDeck key={e.deck.id} entry={e} openDeck={openDeck} seeOnTable={seeOnTable} />
            ))}
          </div>
        </section>
      )}

      {showShelved.length > 0 && (
        <section className="bt-sec">
          <header>
            <h2>Guardados</h2>
            <p className="dd-muted">
              Trabalho que terminou. Sai da mesa e da home, e fica aqui com tudo o que entregou.
            </p>
          </header>
          <div className="bt-lib-grid">
            {showShelved.map((e) => (
              <LibDeck key={e.deck.id} entry={e} openDeck={openDeck} seeOnTable={seeOnTable} />
            ))}
          </div>
        </section>
      )}

      {showActive.length + showShelved.length === 0 && (
        <EmptyState title="Nenhum deck por aqui">
          {q ? `Nada com “${query.trim()}”. Tente outro nome.` : "Nenhum deck neste filtro."}
        </EmptyState>
      )}
    </>
  );
}
