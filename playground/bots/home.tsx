import { useEffect, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react";
import { Button, Kbd, TextInput } from "@mantine/core";
import {
  ArrowBendUpLeft,
  ArrowRight,
  ArrowUUpLeft,
  ChatCircleDots,
  Plus,
  ShieldSlash,
} from "@phosphor-icons/react";
import { Count, EmptyState, Panel, SceneAllClear } from "@deckdoo/design";
import { Bench, BigCard, OpenCard, OverrideConfirm } from "./card.js";
import {
  BOTS,
  CARDS,
  DECKS,
  STAGES,
  botOf,
  cardMood,
  decideCard,
  guessBot,
  isMine,
  type Card,
  type Verdict,
} from "./data.js";
import { BotFace, useAttend } from "./face.js";
import { DeckFan } from "./shelf.js";

/*
 * A home do app de bots, uma seção embaixo da outra: a sua vez (o card em foco, com a mão num
 * menu ao lado), a mesa resumida e os decks. Três perguntas, nesta ordem: o que precisa de mim,
 * como anda o resto, por onde eu entro em cada trabalho. O campo de cima dá um card novo sem sair
 * daqui.
 */

/**
 * A sua vez: o card em foco, com os que vêm depois atrás dele, as três ações e a mão em leque.
 * Seta para a direita aprova, para a esquerda devolve, espaço vira para a conversa. Com `bench`,
 * a bancada do card fica ao lado. Na mão só entra o que espera **você**: o card que espera outra
 * pessoa da equipe fica na mesa, com o nome dela. O card parado (teto, falha) também vem para a
 * mão, com Continuar no lugar do verbo e o Cancelar. No parado por voltas as saídas são três:
 * Cancelar, Seguir assim (que pede confirmação, e não tem atalho de teclado) e Continuar.
 */
export function FocusHand({
  cards,
  onDecide,
  onReset,
  bench = false,
  count = true,
  menu = false,
}: {
  cards: Card[];
  onDecide: (id: string, verdict: Verdict) => void;
  onReset: () => void;
  bench?: boolean;
  count?: boolean;
  /** A mão vira um menu ao lado do card (a home), no lugar do leque embaixo dele. */
  menu?: boolean;
}) {
  const [pick, setPick] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [leave, setLeave] = useState<"left" | "right" | undefined>();
  // O card em que você pediu para seguir assim: a confirmação aparece no lugar dos botões.
  const [sureId, setSureId] = useState<string | null>(null);
  const hand = cards.filter((c) => c.stage === "vez" && isMine(c));
  const current = hand.find((c) => c.id === pick) ?? hand[0];
  const working = cards.filter((c) => c.stage === "fazendo").length;

  const decide = (dir: "left" | "right", verdict?: Verdict) => {
    if (!current || leave) return;
    // No parado por voltas não tem Devolver: a seta para a esquerda não decide nada.
    if (dir === "left" && !verdict && current.halt?.kind === "voltas") return;
    setLeave(dir);
    window.setTimeout(() => {
      onDecide(
        current.id,
        verdict ?? (dir === "left" ? "return" : current.halt ? "continue" : "approve"),
      );
      setLeave(undefined);
      setFlipped(false);
      setPick(null);
      setSureId(null);
    }, 260);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /input|textarea|select|button/i.test(t.tagName)) return;
      if (document.querySelector(".bt-open")) return;
      // Com a confirmação do "Seguir assim" na tela, as setas não decidem: Esc volta.
      if (sureId && sureId === current?.id) {
        if (e.key === "Escape") setSureId(null);
        return;
      }
      if (e.key === "ArrowRight") decide("right");
      else if (e.key === "ArrowLeft") decide("left");
      else if (e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!current)
    return (
      <Panel className="bt-vez-empty">
        <EmptyState
          art={<SceneAllClear />}
          title="Mão limpa"
          action={
            <Button variant="default" onClick={onReset}>
              Recomeçar o exemplo
            </Button>
          }
        >
          Nada espera você. A turma segue com {working} cards em andamento.
        </EmptyState>
      </Panel>
    );

  const mid = (hand.length - 1) / 2;
  const laps = current.halt?.kind === "voltas";
  const sure = laps && sureId === current.id;
  const stage = (
    <div className="bt-vez-stage">
      {count && (
        <p className="bt-vez-count">
          <b className="dd-num">{hand.length}</b>{" "}
          {hand.length === 1 ? "card espera você" : "cards esperam você"}
        </p>
      )}
      <div className="bt-vez-focus">
        {hand.length > 2 && <span className="bt-ghost" data-n="2" aria-hidden />}
        {hand.length > 1 && <span className="bt-ghost" data-n="1" aria-hidden />}
        <BigCard
          key={current.id}
          card={current}
          flipped={flipped}
          onFlip={setFlipped}
          leave={leave}
        />
      </div>
      <div className="bt-vez-actions" data-sure={sure || undefined}>
        {sure && (
          <OverrideConfirm
            card={current}
            size="sm"
            onBack={() => setSureId(null)}
            onConfirm={() => decide("right", "override")}
          />
        )}
        {!sure && current.halt && (
          <Button variant="subtle" color="gray" onClick={() => decide("left", "cancel")}>
            Cancelar
          </Button>
        )}
        {!sure &&
          (laps ? (
            <Button
              variant="default"
              leftSection={<ShieldSlash size={16} />}
              onClick={() => setSureId(current.id)}
            >
              Seguir assim
            </Button>
          ) : (
            <Button
              variant="default"
              leftSection={<ArrowBendUpLeft size={16} />}
              rightSection={<Kbd size="xs">←</Kbd>}
              onClick={() => decide("left")}
            >
              Devolver
            </Button>
          ))}
        {!sure && (
          <>
            <Button
              variant="subtle"
              color="gray"
              leftSection={flipped ? <ArrowUUpLeft size={16} /> : <ChatCircleDots size={16} />}
              rightSection={<Kbd size="xs">espaço</Kbd>}
              onClick={() => setFlipped(!flipped)}
            >
              {flipped ? "Voltar ao card" : "Conversar"}
            </Button>
            <Button rightSection={<ArrowRight size={16} />} onClick={() => decide("right")}>
              {current.halt?.action ?? current.ask?.action ?? "Aprovar"}
            </Button>
          </>
        )}
      </div>
      {!menu && hand.length > 1 && (
        <div className="bt-hand" role="listbox" aria-label="A sua mão">
          {hand.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="option"
              aria-selected={c.id === current.id}
              className="bt-hand-card"
              data-active={c.id === current.id || undefined}
              style={{ "--i": i - mid, "--a": Math.abs(i - mid) } as CSSProperties}
              onClick={() => {
                setPick(c.id);
                setFlipped(false);
              }}
            >
              <BotFace bot={botOf(c.bot)} size={22} mood={cardMood(c)} />
              <b>{c.title}</b>
            </button>
          ))}
        </div>
      )}
    </div>
  );
  if (menu)
    return (
      <div className="bt-vez-split">
        {stage}
        <div className="bt-vez-menu" role="listbox" aria-label="A sua mão">
          <header>
            <b>Na sua mão</b>
            <Count>{hand.length}</Count>
          </header>
          {hand.map((c) => (
            <button
              key={c.id}
              type="button"
              role="option"
              aria-selected={c.id === current.id}
              className="bt-vez-item"
              data-halt={!!c.halt || undefined}
              data-active={c.id === current.id || undefined}
              onClick={() => {
                setPick(c.id);
                setFlipped(false);
              }}
            >
              <BotFace bot={botOf(c.bot)} size={30} mood={cardMood(c)} />
              <span>
                <b>{c.title}</b>
                <small>{c.halt?.reason ?? c.ask?.text ?? c.summary}</small>
              </span>
              <time>{c.when}</time>
            </button>
          ))}
        </div>
      </div>
    );
  if (!bench) return stage;
  return (
    <div className="bt-vez-main">
      {stage}
      <Bench key={current.id} card={current} />
    </div>
  );
}

function MiniCard({ card, onOpen }: { card: Card; onOpen: () => void }) {
  return (
    <button
      type="button"
      className="bt-mini"
      data-fresh={card.fresh || undefined}
      title={card.title}
      onClick={onOpen}
    >
      <BotFace bot={botOf(card.bot)} size={22} mood={cardMood(card)} />
      <span>{card.title}</span>
    </button>
  );
}

const BRIEF_MAX = 4;

const HOME_DECKS = 4;

export function Home({
  cards,
  setCards,
  goMesa,
  goDecks,
  openDeck,
  talk,
}: {
  cards: Card[];
  setCards: Dispatch<SetStateAction<Card[]>>;
  goMesa: () => void;
  goDecks: () => void;
  openDeck: (id: string) => void;
  /** Abre a conversa com o DuDoo (a linha direta): o campo de cima é o começo dela. */
  talk: () => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const { attend, bind } = useAttend();
  const waiting = cards.filter((c) => c.stage === "vez" && isMine(c)).length;
  const others = cards.filter((c) => c.stage === "vez" && !isMine(c)).length;
  const working = cards.filter((c) => c.stage === "fazendo").length;
  const open = cards.find((c) => c.id === openId);
  // Na home, os decks com card esperando você vêm primeiro; o resto fica na biblioteca.
  const waitingIn = (id: string) => cards.filter((c) => c.deck === id && c.stage === "vez").length;
  const decks = DECKS.filter((d) => cards.some((c) => c.deck === d.id && c.stage !== "pronto"))
    .sort((a, b) => waitingIn(b.id) - waitingIn(a.id))
    .slice(0, HOME_DECKS);

  const decide = (id: string, verdict: Verdict) =>
    setCards((cs) => cs.map((c) => (c.id === id ? decideCard(c, verdict) : c)));
  const give = () => {
    const title = text.trim();
    if (!title) return;
    setCards((cs) => [
      {
        id: `n${cs.length + 1}`,
        title,
        bot: guessBot(title),
        stage: "fila",
        summary: "Acabou de entrar. Espera a vez.",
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

  return (
    <div className="bt-home">
      <header className="bt-home-hello" {...bind}>
        <BotFace
          bot={BOTS[0]!}
          size={56}
          mood={waiting > 0 ? "curioso" : "feliz"}
          live
          attend={attend}
          label="DuDoo"
        />
        <div>
          <h2>
            {waiting === 0
              ? "Mão limpa."
              : waiting === 1
                ? "1 card espera você."
                : `${waiting} cards esperam você.`}
          </h2>
          <p className="dd-muted">
            A turma segue com {working} em andamento.
            {others > 0 &&
              (others === 1
                ? " Mais 1 card espera outra pessoa."
                : ` Mais ${others} esperam outras pessoas.`)}
          </p>
        </div>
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
          <Button type="submit" disabled={!text.trim()}>
            Dar o card
          </Button>
          <Button
            variant="subtle"
            color="gray"
            leftSection={<ChatCircleDots size={16} />}
            onClick={talk}
          >
            Conversar
          </Button>
        </form>
      </header>

      <section className="bt-home-vez">
        <span className="dd-eyebrow">Sua vez</span>
        <FocusHand
          cards={cards}
          onDecide={decide}
          onReset={() => setCards(CARDS)}
          count={false}
          menu
        />
      </section>

      <Panel
        className="bt-brief"
        title="Na mesa"
        actions={
          <Button
            variant="default"
            size="xs"
            rightSection={<ArrowRight size={14} />}
            onClick={goMesa}
          >
            Abrir a mesa
          </Button>
        }
      >
        <div className="bt-brief-cols">
          {STAGES.map((s) => {
            const list = cards.filter((c) => c.stage === s.id);
            return (
              <div key={s.id} className="bt-brief-col" data-stage={s.id}>
                <div className="bt-brief-head">
                  <b>{s.label}</b>
                  <Count>{list.length}</Count>
                </div>
                {list.slice(0, BRIEF_MAX).map((c) => (
                  <MiniCard key={c.id} card={c} onOpen={() => setOpenId(c.id)} />
                ))}
                {list.length > BRIEF_MAX && (
                  <button type="button" className="bt-brief-more" onClick={goMesa}>
                    mais {list.length - BRIEF_MAX}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      <section className="bt-home-decks">
        <header>
          <span className="dd-eyebrow">Seus decks</span>
          <span className="dd-muted">O toque abre o deck; o mouse espia os cards.</span>
          <Button
            variant="default"
            size="xs"
            rightSection={<ArrowRight size={14} />}
            onClick={goDecks}
          >
            Ver todos os decks
          </Button>
        </header>
        <div className="bt-decks">
          {decks.map((d) => (
            <DeckFan
              key={d.id}
              deck={d}
              cards={cards.filter((c) => c.deck === d.id)}
              onOpen={() => openDeck(d.id)}
            />
          ))}
        </div>
      </section>

      {open && (
        <OpenCard
          card={open}
          onClose={() => setOpenId(null)}
          onDecide={(c, verdict) => {
            decide(c.id, verdict);
            setOpenId(null);
          }}
          onChange={(c) => setCards((cs) => cs.map((x) => (x.id === c.id ? c : x)))}
        />
      )}
    </div>
  );
}
