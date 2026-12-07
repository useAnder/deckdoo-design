import { useState, type CSSProperties, type ReactNode } from "react";
import { Count } from "@deckdoo/design";
import { DeckChip, StepDots } from "./card.js";
import { STAGES, STAGE_MOOD, botOf, type Card, type Deck } from "./data.js";
import { BotFace, BotStack } from "./face.js";

/*
 * Os decks junto com a mesa: a prateleira. Cada deck é uma pilha fechada em cima da mesa, com o
 * andamento e os bots. Um clique mostra só ele na mesa; soltar um card em cima junta o card ao
 * deck.
 */

/** O andamento de um deck: uma barra com um trecho por casa, do tamanho de quantos cards tem. */
export function DeckProgress({ cards }: { cards: Card[] }) {
  return (
    <span className="bt-deck-prog">
      {STAGES.map((s) => {
        const n = cards.filter((c) => c.stage === s.id).length;
        return n > 0 ? (
          <i key={s.id} data-stage={s.id} style={{ flexGrow: n }} title={`${s.label}: ${n}`} />
        ) : null;
      })}
    </span>
  );
}

export function ShelfDeck({
  deck,
  cards,
  active,
  onPick,
  onDropCard,
}: {
  deck: Deck;
  cards: Card[];
  active: boolean;
  onPick: () => void;
  onDropCard: (id: string) => void;
}) {
  const [over, setOver] = useState(false);
  const waiting = cards.filter((c) => c.stage === "vez").length;
  const bots = [...new Set(cards.map((c) => c.bot))].map(botOf);
  return (
    <button
      type="button"
      className="bt-shelf-deck"
      aria-pressed={active}
      data-over={over || undefined}
      onClick={onPick}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData("text/plain");
        if (id) onDropCard(id);
      }}
    >
      <span className="bt-shelf-pile" aria-hidden>
        {cards.slice(0, 3).map((c, i) => (
          <i key={c.id} style={{ "--i": i - 1, "--bt-c": botOf(c.bot).color } as CSSProperties} />
        ))}
      </span>
      <span className="bt-shelf-text">
        <b>{deck.name}</b>
        <DeckProgress cards={cards} />
        <small className="dd-muted dd-num">
          {over
            ? "Solte para juntar"
            : `${cards.filter((c) => c.stage === "pronto").length} de ${cards.length} prontos`}
        </small>
      </span>
      {waiting > 0 && <Count>{waiting}</Count>}
      <BotStack bots={bots} size={20} max={3} />
    </button>
  );
}

/**
 * O deck fechado, grande: a pilha que abre em leque com o mouse e abre inteiro no clique. É a
 * porta de cada trabalho na home ("Seus decks").
 */
export function DeckFan({
  deck,
  cards,
  onOpen,
  label,
}: {
  deck: Deck;
  cards: Card[];
  onOpen: () => void;
  /** O que vai embaixo da pilha, no lugar da etiqueta com os bots (a biblioteca põe mais). */
  label?: ReactNode;
}) {
  const shown = cards.slice(0, 5);
  const mid = (shown.length - 1) / 2;
  const bots = [...new Set(cards.map((c) => c.bot))].map(botOf);
  return (
    <button type="button" className="bt-fan" onClick={onOpen}>
      <span className="bt-fan-cards">
        {shown.length === 0 && (
          <span className="bt-fan-card" data-empty style={{ "--i": 0, "--a": 0 } as CSSProperties}>
            Sem cards ainda
          </span>
        )}
        {shown.map((c, i) => (
          <span
            key={c.id}
            className="bt-fan-card"
            style={{ "--i": i - mid, "--a": Math.abs(i - mid) } as CSSProperties}
          >
            <BotFace bot={botOf(c.bot)} size={24} mood={STAGE_MOOD[c.stage]} />
            <b>{c.title}</b>
            <StepDots steps={c.steps} />
          </span>
        ))}
      </span>
      {label ?? (
        <span className="bt-fan-label">
          <DeckChip deck={deck} count={cards.length} />
          <BotStack bots={bots} size={22} />
        </span>
      )}
    </button>
  );
}
