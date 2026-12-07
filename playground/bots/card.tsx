import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ActionIcon, Button, Tooltip } from "@mantine/core";
import {
  Alarm,
  ArrowBendUpLeft,
  ArrowCounterClockwise,
  ArrowRight,
  ArrowSquareOut,
  ArrowUUpLeft,
  ArrowsOutSimple,
  Brain,
  CardsThree,
  ChatCircleDots,
  Check,
  Checks,
  ClockCounterClockwise,
  FileText,
  Globe,
  HandPalm,
  Images,
  Link as LinkIcon,
  Paperclip,
  PaperPlaneTilt,
  Path,
  PauseCircle,
  Repeat,
  ShieldCheck,
  ShieldSlash,
  ShieldWarning,
  Table,
  Wrench,
  X,
} from "@phosphor-icons/react";
import { PillTabs, Status, type Tone } from "@deckdoo/design";
import {
  ME,
  MEMOS,
  RULE_ASK,
  STAGES,
  boardOf,
  botOf,
  cardLabel,
  cardMood,
  deckOf,
  isHalted,
  isMine,
  isPerson,
  lapCapOf,
  nameIn,
  personOf,
  stepAt,
  stepLabel,
  stepOf,
  turnOf,
  type Artifact,
  type Card,
  type Deck,
  type Memo,
  type Stage,
  type TrailItem,
  type Verdict,
} from "./data.js";
import { BotFace, useAttend } from "./face.js";

/*
 * As peças do card: a etiqueta do deck, o card da mesa (a frente e, no verso, a conversa), a
 * pilha, o card grande e a bancada (artefatos, navegador, ferramentas e memória). Só estudo, na cozinha: nada daqui é
 * peça do pacote.
 */

export const STAGE_TONE: Record<Stage, Tone> = {
  fila: "neutral",
  fazendo: "info",
  vez: "attention",
  pronto: "ok",
  cancelado: "neutral",
};

/** O tom do card: o da casa, ou o do parado (sóbrio, sem cara de erro: quem fala é a interface). */
export const cardTone = (c: Card): Tone => (isHalted(c) ? "danger" : STAGE_TONE[c.stage]);

export function DeckChip({ deck, count }: { deck?: Deck; count?: number }) {
  return (
    <span
      className="bt-deck-chip"
      data-loose={deck ? undefined : true}
      title={deck?.repeats ? `Rotina: os cards deste deck voltam ${deck.repeats}` : undefined}
    >
      {deck && (deck.repeats ? <Repeat size={13} /> : <CardsThree size={13} />)}
      {deck ? deck.name : "Avulso"}
      {count !== undefined && <b className="dd-num">{count}</b>}
    </span>
  );
}

/** Os pontos do card: as colunas do board dele, até a etapa em que está. */
export function StepDots({ card }: { card: Card }) {
  const [at, total] = stepAt(card);
  return (
    <span className="bt-steps" title={stepLabel(card)}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} data-done={i < at || undefined} data-current={i === at - 1 || undefined} />
      ))}
    </span>
  );
}

/** O botão que vira o card: para a conversa (`to="chat"`) ou de volta para a frente. */
export function FlipButton({
  to,
  onClick,
  text,
}: {
  to: "chat" | "front";
  onClick: () => void;
  text?: string;
}) {
  const label = to === "chat" ? "Conversar" : "Voltar para o card";
  return (
    <Tooltip label={label} disabled={!!text} openDelay={400}>
      <button type="button" className="bt-flip" aria-label={label} onClick={onClick}>
        {to === "chat" ? <ChatCircleDots size={15} /> : <ArrowUUpLeft size={15} />}
        {text}
      </button>
    </Tooltip>
  );
}

/** O avatar de uma pessoa da equipe: as iniciais na cor dela. Os bots têm rosto; as pessoas, não. */
export function PersonFace({ who, size = 20 }: { who: string; size?: number }) {
  const p = personOf(who);
  return (
    <span
      className="bt-who"
      data-person
      title={p.name}
      style={
        {
          width: size,
          height: size,
          fontSize: Math.max(8, size * 0.42),
          "--bt-c": p.color,
        } as CSSProperties
      }
    >
      {p.initials}
    </span>
  );
}

function Who({ who, size = 20 }: { who: string; size?: number }) {
  if (isPerson(who)) return <PersonFace who={who} size={size} />;
  if (who === "gate")
    return (
      <span className="bt-who" data-gate style={{ width: size, height: size }}>
        <ShieldCheck size={size * 0.62} />
      </span>
    );
  return <BotFace bot={botOf(who)} size={size} />;
}

const whoName = (who: string) => (isPerson(who) ? personOf(who).name : botOf(who).name);

export function Trail({ items, size }: { items: TrailItem[]; size?: number }) {
  return (
    <ol className="bt-trail">
      {items.map((t, i) => (
        <li key={i} data-kind={t.kind ?? "msg"}>
          <Who who={t.who} size={size} />
          <span className="bt-trail-text">
            {t.kind === "handoff" && <em>Passagem · </em>}
            {t.kind === "decision" && <em>{whoName(t.who)} </em>}
            {t.text}
          </span>
          <time>{t.when}</time>
        </li>
      ))}
    </ol>
  );
}

/**
 * As marcas do card: a etapa do board ("Arte · 4 de 7"), as voltas, a conferência por cima da qual
 * ele passou ("seguiu sem Revisão de marca"), o lembrete que o faz dormir ("volta qui 18h") e a
 * rotina. No board simples a etapa é o estado, e a marca dela não aparece; na mesa por etapa quem
 * diz a etapa é a coluna (`hideStep`). Com `onBoard`, a marca da etapa abre o board dela. A volta
 * além do teto ("volta 4 de 3") só acontece à mão: aparece em outro tom e não trava o card.
 */
export function CardMarks({
  card,
  hideStep,
  lead,
  onBoard,
}: {
  card: Card;
  hideStep?: boolean;
  /** O que vai na frente das marcas (na mesa por etapa, a etiqueta do deck). */
  lead?: ReactNode;
  onBoard?: (board: string) => void;
}) {
  const open = card.stage !== "pronto" && card.stage !== "cancelado";
  const wake = open ? card.wakes?.[0] : undefined;
  const board = boardOf(card);
  const step = !hideStep && !board.simple && card.stage !== "cancelado" ? stepLabel(card) : "";
  const cap = lapCapOf(card);
  const laps = open && card.laps ? `volta ${card.laps}${cap ? ` de ${cap}` : ""}` : "";
  const past = !!cap && (card.laps ?? 0) > cap;
  const waived = card.stage !== "cancelado" ? card.waived : undefined;
  if (!wake && !card.repeat && !step && !laps && !lead && !waived) return null;
  return (
    <span className="bt-marks">
      {lead}
      {step &&
        (onBoard ? (
          <button
            type="button"
            className="bt-mark"
            data-step
            title={`Board ${board.name}: ver por etapa`}
            onClick={() => onBoard(board.id)}
          >
            <Path size={12} /> {step}
          </button>
        ) : (
          <span className="bt-mark" data-step title={`Board ${board.name}`}>
            <Path size={12} /> {step}
          </span>
        ))}
      {laps && (
        <span
          className="bt-mark"
          data-past={past || undefined}
          title={
            past
              ? "Além do teto: quem devolveu foi uma pessoa, e a decisão dela não trava o card"
              : "Quantas vezes o card voltou para uma etapa anterior"
          }
        >
          <ArrowUUpLeft size={12} /> {laps}
        </span>
      )}
      {waived && (
        <span
          className="bt-mark"
          data-waived
          title={`${personOf(waived.by).name} liberou, ${waived.when}: o card seguiu sem essa conferência`}
        >
          <ShieldSlash size={12} /> seguiu sem {waived.step}
        </span>
      )}
      {wake && (
        <span className="bt-mark" data-wake title={wake.note}>
          <Alarm size={12} /> volta {wake.when}
        </span>
      )}
      {card.repeat && (
        <span className="bt-mark" title="Rotina: o card volta sozinho">
          <Repeat size={12} /> {card.repeat}
        </span>
      )}
    </span>
  );
}

/**
 * A etiqueta de um card dentro de uma conversa (a linha direta, a sala): o bot, o título e o
 * estado, ao vivo. O clique abre o card. É o que sobe de um card para a conversa: nunca a
 * transcrição dele.
 */
export function CardTag({
  card,
  onOpen,
  fresh,
}: {
  card: Card;
  onOpen?: () => void;
  fresh?: boolean;
}) {
  const inner = (
    <>
      <BotFace bot={botOf(card.bot)} size={20} mood={cardMood(card)} />
      <b>{card.title}</b>
      <Status tone={cardTone(card)}>{cardLabel(card)}</Status>
    </>
  );
  return onOpen ? (
    <button type="button" className="bt-tag" data-fresh={fresh || undefined} onClick={onOpen}>
      {inner}
    </button>
  ) : (
    <span className="bt-tag" data-fresh={fresh || undefined}>
      {inner}
    </span>
  );
}

/** O texto de uma fala, com as menções (`@Pena`, `@todos`) em destaque. */
function rich(text: string): ReactNode {
  return text.split(/(@[\wÀ-ÿ]+)/g).map((part, i) =>
    part.startsWith("@") ? (
      <b key={i} className="bt-mention">
        {part}
      </b>
    ) : (
      part
    ),
  );
}

/**
 * A conversa: do card (no verso dele), da linha direta com um bot e da sala. O padrão de chat (a
 * sua fala à direita; a dos bots e a das outras pessoas à esquerda, com o rosto e o nome), com o
 * que não é fala no meio, em linha: a ferramenta usada, a passagem de um bot para o outro, a
 * conferência da coluna, a hora marcada, a decisão de uma pessoa, o desfecho de um card com a
 * etiqueta dele, a pergunta e a rodada de `@todos`. Com `fold`, a parte antiga (já resumida para
 * o modelo) fica recolhida atrás da marca "Resumido até aqui". Reaproveita as classes de fala do
 * pacote (`.dd-chat-row`, `.dd-bubble`); o `ChatBubble` de lá só conhece o rosto do DuDoo.
 */
export function Chat({
  items,
  typing,
  fold,
  cards,
  onOpenCard,
  onDecide,
  queueNote,
}: {
  items: TrailItem[];
  typing?: string;
  fold?: Card["fold"];
  /** Os cards, para as etiquetas mostrarem o estado ao vivo. */
  cards?: Card[];
  onOpenCard?: (id: string) => void;
  onDecide?: (id: string, verdict: Verdict) => void;
  /** O que dizer embaixo da fala que espera a próxima rodada. */
  queueNote?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [unfolded, setUnfolded] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items.length, typing]);

  const tag = (id?: string, fresh?: boolean) => {
    const c = cards?.find((x) => x.id === id);
    return c ? (
      <CardTag card={c} fresh={fresh} onOpen={onOpenCard ? () => onOpenCard(c.id) : undefined} />
    ) : null;
  };

  const row = (t: TrailItem, i: number, list: TrailItem[], key: string) => {
    const kind = t.kind ?? "msg";
    if (kind === "tool")
      return (
        <p key={key} className="bt-chat-tool">
          <Wrench size={13} />
          <code className="dd-mono">{t.text}</code>
          <span>{botOf(t.who).name}</span>
          <time>{t.when}</time>
        </p>
      );
    if (kind === "gate")
      return (
        <p key={key} className="bt-chat-note">
          <ShieldCheck size={14} />
          {t.text}
        </p>
      );
    if (kind === "decision")
      return (
        <p key={key} className="bt-chat-note" data-decision>
          <PersonFace who={t.who} size={18} />
          <span>
            <b>{personOf(t.who).name}</b> {t.text}
          </span>
          <time>{t.when}</time>
        </p>
      );
    // O que o bot fez sem ter o que dizer: fica o registro, sem fala.
    if (kind === "timer" || kind === "wake" || kind === "read")
      return (
        <p key={key} className="bt-chat-quiet">
          {kind === "timer" ? (
            <Alarm size={13} />
          ) : kind === "wake" ? (
            <ClockCounterClockwise size={13} />
          ) : (
            <Checks size={13} />
          )}
          <span>{t.text}</span>
          <time>{t.when}</time>
        </p>
      );
    if (kind === "round")
      return (
        <div key={key} className="bt-round">
          <span className="bt-eyebrow">Rodada de @todos · {t.when}</span>
          <ul>
            {(t.replies ?? []).map((r) => (
              <li key={r.who}>
                <BotFace bot={botOf(r.who)} size={22} />
                <b>{botOf(r.who).name}</b>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
          {(t.passed ?? []).length > 0 && (
            <p className="bt-round-passed">
              <span>
                {t.passed!.map((id) => (
                  <BotFace key={id} bot={botOf(id)} size={16} mood="dormindo" />
                ))}
              </span>
              {t.passed!.map((id) => botOf(id).name).join(", ")}{" "}
              {t.passed!.length === 1 ? "passou a vez" : "passaram a vez"}
            </p>
          )}
        </div>
      );
    if (kind === "outcome" || kind === "born" || kind === "ask") {
      const c = cards?.find((x) => x.id === t.card);
      const open = !!c && c.stage === "vez" && isMine(c);
      return (
        <div key={key} className="dd-chat-row dd-chat-enter">
          <BotFace bot={botOf(t.who)} size={28} />
          <div className="bt-chat-card" data-kind={kind}>
            <small className="bt-chat-who">
              {botOf(t.who).name}
              {kind === "outcome" && " · desfecho"}
              {kind === "born" && " · abriu um card"}
              {kind === "ask" && (c?.halt ? " · parou" : " · pergunta para você")}
              <time>{t.when}</time>
            </small>
            {kind === "born" && <span>{rich(t.text)}</span>}
            {tag(t.card, kind === "born")}
            {kind !== "born" && <span>{t.text}</span>}
            {kind === "ask" && c && open && onDecide && (
              <div className="bt-chat-card-actions">
                {c.halt && (
                  <Button
                    size="compact-xs"
                    variant="subtle"
                    color="gray"
                    onClick={() => onDecide(c.id, "cancel")}
                  >
                    Cancelar
                  </Button>
                )}
                <Button
                  size="compact-xs"
                  variant="default"
                  onClick={() => onDecide(c.id, "return")}
                >
                  Devolver
                </Button>
                <Button
                  size="compact-xs"
                  onClick={() => onDecide(c.id, c.halt ? "continue" : "approve")}
                >
                  {c.halt?.action ?? c.ask?.action ?? "Aprovar"}
                </Button>
              </div>
            )}
            {kind === "ask" && c && !open && (
              <small className="bt-chat-card-done">Respondida.</small>
            )}
          </div>
        </div>
      );
    }
    const mine = t.who === ME;
    const person = isPerson(t.who);
    const prev = list[i - 1];
    const first = prev?.who !== t.who || (prev?.kind ?? "msg") !== "msg";
    const head = first || kind === "handoff";
    return (
      <div key={key} className="dd-chat-row dd-chat-enter" data-mine={mine || undefined}>
        {!mine &&
          (head ? (
            person ? (
              <PersonFace who={t.who} size={28} />
            ) : (
              <BotFace bot={botOf(t.who)} size={28} />
            )
          ) : (
            <span className="dd-chat-gap" />
          ))}
        <div className="bt-chat-turn" data-mine={mine || undefined}>
          <div className="dd-bubble" data-mine={mine || undefined}>
            {!mine && head && (
              <small className="bt-chat-who">
                {whoName(t.who)}
                {kind === "handoff" && " · passou o card adiante"}
                <time>{t.when}</time>
              </small>
            )}
            {rich(t.text)}
          </div>
          {t.queued && (
            <small className="bt-chat-queued">
              <ClockCounterClockwise size={12} /> {queueNote ?? "Na fila: entra na próxima rodada"}
            </small>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bt-chat" ref={box}>
      {fold && (
        <>
          {unfolded && fold.items.map((t, i) => row(t, i, fold.items, `f${i}`))}
          <div className="bt-chat-fold">
            <span className="bt-eyebrow">Resumido até aqui</span>
            <p>{fold.text}</p>
            <button type="button" aria-expanded={unfolded} onClick={() => setUnfolded(!unfolded)}>
              {unfolded
                ? "Recolher o que veio antes"
                : `Ver as ${fold.items.length} falas de antes`}
            </button>
          </div>
        </>
      )}
      {items.map((t, i) => row(t, i, items, `i${i}`))}
      {typing && (
        <div className="dd-chat-row dd-chat-enter">
          <BotFace bot={botOf(typing)} size={28} mood="pensando" live />
          <div className="dd-bubble bt-chat-typing" aria-label="Escrevendo">
            <i />
            <i />
            <i />
          </div>
        </div>
      )}
    </div>
  );
}

/* ——————————————————————————— o card da mesa ——————————————————————————— */

export function BoardCard({
  card,
  onOpen,
  onDecide,
  hideDeck,
  pill,
  onBoard,
}: {
  card: Card;
  onOpen?: (card: Card) => void;
  onDecide?: (card: Card, verdict: Verdict) => void;
  hideDeck?: boolean;
  /** Na mesa por etapa: a coluna diz a etapa, e o card leva a pílula do estado. */
  pill?: boolean;
  /** A marca da etapa abre o board dela. */
  onBoard?: (board: string) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const { attend, bind } = useAttend();
  const bot = botOf(card.bot);
  const turn = turnOf(card);
  const halted = isHalted(card);
  return (
    <article
      className="bt-card"
      data-stage={card.stage}
      data-halt={halted || undefined}
      data-flipped={flipped || undefined}
      data-fresh={card.fresh || undefined}
      {...bind}
    >
      <div className="bt-card-inner">
        <div className="bt-card-side bt-card-front" inert={flipped}>
          <div className="bt-card-top">
            {pill
              ? card.stage !== "pronto" && <Status tone={cardTone(card)}>{cardLabel(card)}</Status>
              : !hideDeck && <DeckChip deck={deckOf(card.deck)} />}
            <span className="bt-card-when">{card.when}</span>
            <FlipButton to="chat" onClick={() => setFlipped(true)} />
          </div>
          <button type="button" className="bt-card-title" onClick={() => onOpen?.(card)}>
            {card.title}
          </button>
          {halted ? (
            <p className="bt-card-text" data-halt>
              <PauseCircle size={15} /> {card.halt!.reason}
            </p>
          ) : card.bounce ? (
            <p className="bt-card-text" data-bounce>
              <ShieldWarning size={15} /> {card.bounce}
            </p>
          ) : (
            <p className="bt-card-text">{card.ask?.text ?? card.summary}</p>
          )}
          <CardMarks
            card={card}
            hideStep={pill}
            onBoard={onBoard}
            lead={
              pill && !hideDeck && card.deck ? <DeckChip deck={deckOf(card.deck)} /> : undefined
            }
          />
          <div className="bt-card-foot">
            <BotFace bot={bot} size={26} mood={cardMood(card)} attend={attend} />
            <span className="bt-card-bot">{bot.name}</span>
            <span className="bt-card-meta">
              {!pill && <StepDots card={card} />}
              {card.artifacts.length > 0 && (
                <span className="bt-clip dd-num">
                  <Paperclip size={13} />
                  {card.artifacts.length}
                </span>
              )}
            </span>
            {/* De quem é a vez: o seu card tem o botão; o de outra pessoa, o nome dela. */}
            {turn &&
              (turn === ME ? (
                <Button
                  size="compact-xs"
                  color="inverse"
                  onClick={() => onDecide?.(card, halted ? "continue" : "approve")}
                >
                  {card.halt?.action ?? card.ask?.action ?? "Aprovar"}
                </Button>
              ) : (
                <span className="bt-turn" title={`Espera ${personOf(turn).name}`}>
                  <PersonFace who={turn} size={18} />
                  {personOf(turn).name}
                </span>
              ))}
            {card.stage === "cancelado" && onDecide && (
              <Button size="compact-xs" variant="default" onClick={() => onDecide(card, "reopen")}>
                Reabrir
              </Button>
            )}
          </div>
        </div>
        <div className="bt-card-side bt-card-back dd-inverse" inert={!flipped}>
          <div className="bt-card-top">
            <span className="bt-eyebrow">Conversa</span>
            <span className="bt-card-when dd-num">{card.cost}</span>
            <FlipButton to="front" onClick={() => setFlipped(false)} />
          </div>
          <Trail items={card.trail.slice(-3)} size={18} />
          <button type="button" className="bt-card-open" onClick={() => onOpen?.(card)}>
            Abrir o card
            <ArrowsOutSimple size={13} />
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * A pilha: três cards ou mais na mesma casa ficam um atrás do outro, só com a primeira linha de
 * cada à vista. Um clique abre; "Recolher" fecha. Com `deck`, a pilha leva a etiqueta dele no
 * alto (o deck fechado sobre a mesa).
 */
export function Pile({
  cards,
  deck,
  render,
  min = 3,
}: {
  cards: Card[];
  deck?: Deck;
  render: (card: Card) => ReactNode;
  min?: number;
}) {
  const [open, setOpen] = useState(false);
  const piled = cards.length >= min && !open;
  return (
    <div className="bt-pile" data-piled={piled || undefined}>
      {(deck || (cards.length >= min && open)) && (
        <div className="bt-pile-head">
          {deck ? <DeckChip deck={deck} count={cards.length} /> : <span />}
          {cards.length >= min && open && (
            <button type="button" className="bt-pile-toggle" onClick={() => setOpen(false)}>
              Recolher
            </button>
          )}
        </div>
      )}
      {cards.map((c, i) => {
        const peek = piled && i < cards.length - 1;
        return (
          <div
            key={c.id}
            className="bt-pile-item"
            data-peek={peek || undefined}
            style={{ "--bt-depth": cards.length - 1 - i } as CSSProperties}
            onClick={peek ? () => setOpen(true) : undefined}
            title={peek ? "Abrir a pilha" : undefined}
          >
            <div inert={peek}>{render(c)}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ——————————————————————————— o card grande ——————————————————————————— */

/**
 * O trilho do card aberto. No board simples são as casas do estado, como sempre foi. No board com
 * caminho são as etapas dele (o estado fica na pílula, ao lado do bot): só a etapa atual leva o
 * nome, as outras dizem o delas no toque.
 */
export function StageRail({ card }: { card: Card }) {
  const board = boardOf(card);
  if (board.simple) {
    const at = STAGES.findIndex((s) => s.id === card.stage);
    return (
      <ol className="bt-rail">
        {STAGES.map((s, i) => (
          <li key={s.id} data-done={i < at || undefined} data-current={i === at || undefined}>
            <i aria-hidden />
            {s.label}
          </li>
        ))}
      </ol>
    );
  }
  const at = card.stage === "cancelado" ? -1 : stepAt(card)[0] - 1;
  return (
    <ol className="bt-rail" data-path>
      {board.steps.map((s, i) => (
        <li
          key={s.id}
          title={s.name}
          data-done={i < at || undefined}
          data-current={i === at || undefined}
          data-side={i >= board.steps.length / 2 ? "end" : undefined}
        >
          <i aria-hidden />
          <span>{i === at ? `${s.name} · ${i + 1} de ${board.steps.length}` : s.name}</span>
        </li>
      ))}
    </ol>
  );
}

const ARTIFACT_ICON: Record<Artifact["kind"], ReactNode> = {
  carrossel: <Images size={15} />,
  doc: <FileText size={15} />,
  planilha: <Table size={15} />,
  link: <LinkIcon size={15} />,
};

/**
 * A caixa que pede uma pessoa: a pergunta do card (com o antes e o depois, e para quem ela é) ou,
 * no card parado, o motivo. Depois da resposta, fica quem respondeu e quando.
 */
export function AskBox({ card, children }: { card: Card; children?: ReactNode }) {
  const answer = [...card.trail].reverse().find((t) => t.kind === "decision");
  if (card.stage === "cancelado")
    return (
      <div className="bt-ask" data-closed>
        <span className="bt-ask-to">
          <PersonFace who={card.closed?.by ?? ME} size={18} />
          Cancelado por {nameIn(card.closed?.by)}, {card.closed?.when}
        </span>
        <p>O card saiu da mesa. Fica no deck dele, esmaecido, e dá para reabrir.</p>
        {children}
      </div>
    );
  if (card.halt && card.stage === "vez")
    return (
      <div className="bt-ask" data-halt>
        <span className="bt-ask-to">
          <PauseCircle size={16} /> Parado · espera {nameIn(turnOf(card))}
        </span>
        <strong>{card.halt.reason}</strong>
        {card.halt.detail && (
          <dl>
            {card.halt.detail.map((d) => (
              <div key={d.label}>
                <dt>{d.label}</dt>
                <dd>
                  <span>{d.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
        {card.halt.asked && (
          <div className="bt-ask-asked">
            <span>
              <BotFace bot={botOf(card.halt.asked.who)} size={18} />A última devolução, de{" "}
              {botOf(card.halt.asked.who).name}, pediu
            </span>
            <p>{card.halt.asked.text}</p>
          </div>
        )}
        {children}
      </div>
    );
  if (!card.ask) return null;
  return (
    <div className="bt-ask">
      {card.stage === "vez" && (
        <span className="bt-ask-to">
          <PersonFace who={turnOf(card) ?? ME} size={18} />
          Pergunta para {nameIn(turnOf(card))}
        </span>
      )}
      <strong>{card.ask.text}</strong>
      {card.ask.changes && (
        <dl>
          {card.ask.changes.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>
                {c.before && <s>{c.before}</s>}
                {c.before && <ArrowRight size={12} />}
                <span>{c.after}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {card.stage !== "vez" && answer && (
        <small className="bt-ask-done">
          <Check size={13} /> {personOf(answer.who).name} {answer.text}, {answer.when}
        </small>
      )}
      {children}
    </div>
  );
}

/**
 * A conversa de um card com o campo de falar: o que você diz entra no chat e o bot responde (a
 * resposta é de exemplo). Com o bot trabalhando, a fala não o interrompe: fica na fila, espera o
 * fim do passo, e várias falas seguidas recebem uma resposta só. Vai dentro de um lugar invertido
 * (`.dd-inverse`): o verso do card grande e o painel do deck aberto.
 */
export function CardChat({ card }: { card: Card }) {
  const bot = botOf(card.bot);
  const busy = card.stage === "fazendo";
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState<TrailItem[]>([]);
  const [typing, setTyping] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const answer = (text: string) => {
    setTyping(true);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setSaid((x) => [...x, { who: card.bot, text, when: "agora" }]);
    }, 1400);
  };
  const say = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    window.clearTimeout(timer.current);
    if (!busy) {
      setSaid((x) => [...x, { who: ME, text, when: "agora" }]);
      answer("Entendi. Ajusto isso e volto neste card.");
      return;
    }
    // O bot está no meio de um passo: a fala espera. Cada fala nova adia a leitura.
    setSaid((x) => [...x, { who: ME, text, when: "agora", queued: true }]);
    setTyping(false);
    timer.current = window.setTimeout(() => {
      setSaid((x) => {
        const n = x.filter((t) => t.queued).length;
        const read: TrailItem = {
          who: card.bot,
          kind: "read",
          when: "agora",
          text:
            n === 1
              ? `${bot.name} terminou o passo e leu a sua mensagem.`
              : `${bot.name} terminou o passo e leu as ${n} mensagens juntas.`,
        };
        return [...x.map((t) => ({ ...t, queued: false })), read];
      });
      answer("Li tudo de uma vez. Ajusto no próximo passo e sigo daqui.");
    }, 3600);
  };
  return (
    <>
      <Chat
        items={[...card.trail, ...said]}
        fold={card.fold}
        typing={typing ? card.bot : undefined}
        queueNote={`Na fila: entra quando ${bot.name} terminar este passo`}
      />
      <form
        className="bt-steer"
        onSubmit={(e) => {
          e.preventDefault();
          say();
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.currentTarget.value)}
          placeholder={`Fale com ${bot.name}`}
          aria-label={`Fale com ${bot.name}`}
        />
        <ActionIcon type="submit" variant="filled" size={30} aria-label="Enviar">
          <PaperPlaneTilt size={15} />
        </ActionIcon>
      </form>
    </>
  );
}

export function BigCard({
  card,
  flipped,
  onFlip,
  actions,
  leave,
}: {
  card: Card;
  flipped: boolean;
  onFlip: (flipped: boolean) => void;
  /** Os botões da pergunta, dentro do card (o card aberto). Na mão, ficam embaixo, fora dele. */
  actions?: ReactNode;
  leave?: "left" | "right";
}) {
  const bot = botOf(card.bot);
  const { attend, bind } = useAttend();
  return (
    <article
      className="bt-big"
      data-stage={card.stage}
      data-flipped={flipped || undefined}
      data-leave={leave}
    >
      <div className="bt-card-inner">
        <div className="bt-card-side bt-big-front" inert={flipped}>
          <div className="bt-card-top">
            <DeckChip deck={deckOf(card.deck)} />
            <span className="bt-card-when dd-mono">#{card.id}</span>
            <FlipButton to="chat" text="Conversar" onClick={() => onFlip(true)} />
          </div>
          <h3 className="bt-big-title">{card.title}</h3>
          <div className="bt-big-bot" {...bind}>
            <BotFace bot={bot} size={44} mood={cardMood(card)} live attend={attend} />
            <span>
              <b>{bot.name}</b>
              <small>{bot.role}</small>
            </span>
            <Status tone={cardTone(card)}>{cardLabel(card)}</Status>
          </div>
          <StageRail card={card} />
          <CardMarks card={card} hideStep />
          <p className="bt-big-text">{card.summary}</p>
          <AskBox card={card}>{actions}</AskBox>
          {card.artifacts.length > 0 && (
            <ul className="bt-art-chips">
              {card.artifacts.map((a) => (
                <li key={a.name}>
                  {ARTIFACT_ICON[a.kind]}
                  <span>{a.name}</span>
                  <small>{a.meta}</small>
                </li>
              ))}
            </ul>
          )}
          <div className="bt-big-foot dd-num">
            <span>{card.when}</span>
            <span>{card.cost}</span>
            <span>Board {boardOf(card).name}</span>
          </div>
        </div>
        <div className="bt-card-side bt-big-back dd-inverse" inert={!flipped}>
          <div className="bt-card-top">
            <span className="bt-eyebrow">Conversa do card</span>
            <FlipButton to="front" text="Card" onClick={() => onFlip(false)} />
          </div>
          <CardChat card={card} />
        </div>
      </div>
    </article>
  );
}

/* ——————————————————————————— a bancada ——————————————————————————— */

export type BenchTab =
  "conversa" | "artefatos" | "navegador" | "ferramentas" | "memoria" | "lembretes";

function effectOf(tool: string): { label: string; tone: Tone } {
  if (/agendar|enviar|send|whatsapp/i.test(tool)) return { label: "Envia", tone: "attention" };
  if (/criar|update|gravar/i.test(tool)) return { label: "Escreve", tone: "info" };
  return { label: "Lê", tone: "neutral" };
}

function ArtifactTile({ a, color }: { a: Artifact; color: string }) {
  return (
    <li className="bt-art" data-kind={a.kind} style={{ "--bt-c": color } as CSSProperties}>
      <div className="bt-art-view" aria-hidden>
        {a.kind === "carrossel" &&
          [1, 2, 3, 4, 5].map((n) => (
            <span key={n} className="bt-slide">
              <b>{n === 1 ? "O verão chegou do seu tamanho" : ""}</b>
              <i />
              <i />
              <small className="dd-num">{n}/5</small>
            </span>
          ))}
        {a.kind === "doc" && (
          <span className="bt-paper">
            <b />
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
        {a.kind === "planilha" && (
          <span className="bt-grid-mini">
            {Array.from({ length: 20 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        )}
        {a.kind === "link" && (
          <span className="bt-link-mini">
            <Globe size={22} />
          </span>
        )}
      </div>
      <div className="bt-art-info">
        {ARTIFACT_ICON[a.kind]}
        <span>
          <b>{a.name}</b>
          <small>{a.meta}</small>
        </span>
        <Tooltip label="Abrir">
          <ActionIcon size="sm" aria-label={`Abrir ${a.name}`}>
            <ArrowSquareOut size={15} />
          </ActionIcon>
        </Tooltip>
      </div>
    </li>
  );
}

/**
 * Uma aba da bancada. O rótulo vai junto do ícone (e não no `label` da aba) para a aba poder
 * encolher: quando falta largura, só a aba aberta mostra o nome; as outras ficam no ícone.
 */
const benchTab = (value: BenchTab, label: string, icon: ReactNode, count?: number) => ({
  value,
  label: "",
  count,
  icon: (
    <span className="bt-tab-in" title={label}>
      {icon}
      <span className="bt-tab-label">{label}</span>
    </span>
  ),
});

/** Uma nota da memória: quem anotou, sobre o quê, e o Desfazer (o bot grava sem perguntar). */
export function NoteLine({ memo }: { memo: Memo }) {
  const [undone, setUndone] = useState(false);
  return (
    <li className="bt-note" data-undone={undone || undefined}>
      <BotFace bot={botOf(memo.scope)} size={20} />
      <span>
        <span className="bt-note-text">{memo.text}</span>
        <small>
          {botOf(memo.scope).name} anotou{memo.about ? ` · ${memo.about}` : ""} · {memo.when}
        </small>
      </span>
      <Button
        size="compact-xs"
        variant="subtle"
        color="gray"
        leftSection={undone ? undefined : <ArrowCounterClockwise size={12} />}
        onClick={() => setUndone(!undone)}
      >
        {undone ? "Refazer" : "Desfazer"}
      </Button>
    </li>
  );
}

/** O que o bot quer que vire regra: a única escrita da memória que pede uma pessoa. */
export function RuleAsk({ bot }: { bot: string }) {
  const [kept, setKept] = useState<"none" | "kept" | "dropped">("none");
  return (
    <div className="bt-memory-ask">
      <p>“{RULE_ASK[bot] ?? RULE_ASK.dudoo}”</p>
      {kept === "none" ? (
        <div>
          <Button
            size="compact-sm"
            variant="subtle"
            color="gray"
            onClick={() => setKept("dropped")}
          >
            Dispensar
          </Button>
          <Button size="compact-sm" color="inverse" onClick={() => setKept("kept")}>
            Guardar
          </Button>
        </div>
      ) : (
        <small>
          {kept === "kept"
            ? "Virou regra do workspace. Entra em toda rodada."
            : "Dispensado. Fica só como nota."}
        </small>
      )}
    </div>
  );
}

/**
 * A bancada: o que o card produziu e usou, ao lado dele. Artefatos (o que ficou pronto),
 * Navegador (o que o bot está vendo, com "Assumir"), Ferramentas (cada chamada com o efeito
 * dela e a conferência da coluna), Memória (o que ele usou, o que anotou sozinho e o que quer
 * que vire regra) e Lembretes (as horas marcadas do card, com cancelar). Com `chat` (o deck
 * aberto, onde o card não vira), a conversa é a primeira aba e a bancada abre nela. Quem passa
 * `tab` e `onTab` guarda a aba por fora (ela continua a mesma de um card para o outro).
 */
export function Bench({
  card,
  chat = false,
  tab: tabProp,
  onTab,
  onChange,
}: {
  card: Card;
  chat?: boolean;
  tab?: BenchTab;
  onTab?: (tab: BenchTab) => void;
  /** O card mudou pela bancada (um lembrete cancelado). Sem isso, a mudança fica só aqui. */
  onChange?: (card: Card) => void;
}) {
  const [own, setOwn] = useState<BenchTab>(chat ? "conversa" : "artefatos");
  const tab = tabProp ?? own;
  const setTab = onTab ?? setOwn;
  const [gone, setGone] = useState<string[]>([]);
  const bot = botOf(card.bot);
  const live = card.stage === "fazendo";
  const tools = card.trail.filter((t) => t.kind === "tool");
  const wakes = (card.wakes ?? []).filter((w) => !gone.includes(w.id));
  const rules = MEMOS.filter(
    (m) => m.kind === "regra" && (m.scope === "workspace" || m.scope === card.bot),
  );
  const born = MEMOS.filter((m) => m.kind === "nota" && m.card === card.id);
  const notes =
    born.length > 0
      ? born
      : MEMOS.filter((m) => m.kind === "nota" && m.scope === card.bot).slice(0, 1);
  const cancelWake = (id: string) => {
    setGone((g) => [...g, id]);
    onChange?.({ ...card, wakes: (card.wakes ?? []).filter((w) => w.id !== id) });
  };
  return (
    <aside className="bt-bench" aria-label="Bancada do card" data-tab={tab}>
      <div className="bt-bench-tabs">
        <PillTabs
          value={tab}
          onChange={(v) => setTab(v as BenchTab)}
          tabs={[
            ...(chat ? [benchTab("conversa", "Conversa", <ChatCircleDots size={16} />)] : []),
            benchTab(
              "artefatos",
              "Artefatos",
              <Paperclip size={16} />,
              card.artifacts.length || undefined,
            ),
            benchTab("navegador", "Navegador", <Globe size={16} />),
            benchTab(
              "ferramentas",
              "Ferramentas",
              <Wrench size={16} />,
              tools.length + (card.ask ? 1 : 0) || undefined,
            ),
            benchTab("memoria", "Memória", <Brain size={16} />),
            benchTab(
              "lembretes",
              "Lembretes",
              <Alarm size={16} />,
              wakes.length + (card.repeat ? 1 : 0) || undefined,
            ),
          ]}
        />
      </div>
      <div className="bt-bench-body">
        {tab === "conversa" && (
          <div className="bt-bench-chat dd-inverse">
            <CardChat card={card} />
          </div>
        )}
        {tab === "artefatos" &&
          (card.artifacts.length > 0 ? (
            <ul className="bt-arts">
              {card.artifacts.map((a) => (
                <ArtifactTile key={a.name} a={a} color={bot.color} />
              ))}
            </ul>
          ) : (
            <p className="bt-bench-empty">
              Este card ainda não entregou nada. O que ele produzir aparece aqui.
            </p>
          ))}
        {tab === "navegador" && (
          <div className="bt-browser" style={{ "--bt-c": bot.color } as CSSProperties}>
            <div className="bt-browser-bar">
              <i />
              <i />
              <i />
              <span className="bt-browser-url dd-mono">business.facebook.com/adsmanager</span>
              <Status tone={live ? "ok" : "neutral"}>{live ? "Ao vivo" : "Última sessão"}</Status>
            </div>
            <div className="bt-browser-page" aria-hidden>
              <span className="bt-sk" style={{ width: "38%", height: 18 }} />
              <div className="bt-browser-row">
                <span className="bt-sk" style={{ height: 64 }} />
                <span className="bt-sk" style={{ height: 64 }} />
                <span className="bt-sk" style={{ height: 64 }} />
              </div>
              <span className="bt-sk" style={{ width: "100%", height: 12 }} />
              <span className="bt-sk" style={{ width: "92%", height: 12 }} />
              <span className="bt-sk" style={{ width: "70%", height: 12 }} />
              <span className="bt-sk" style={{ width: "100%", height: 96 }} />
              <span className="bt-cursor" data-live={live || undefined}>
                <svg viewBox="0 0 16 16" width="16" height="16">
                  <path d="M2 1l11 6-5 1.4L6 14z" />
                </svg>
                <b>{bot.name}</b>
              </span>
            </div>
            <div className="bt-browser-foot">
              <BotFace bot={bot} size={24} mood={live ? "focado" : "neutro"} live={live} />
              <span>
                {live ? `${bot.name} está navegando` : `O que ${bot.name} viu por último`}
              </span>
              <Button size="compact-sm" variant="default" leftSection={<HandPalm size={14} />}>
                Assumir
              </Button>
            </div>
          </div>
        )}
        {tab === "ferramentas" && (
          <>
            <ul className="bt-tools">
              {tools.map((t, i) => {
                const fx = effectOf(t.text);
                return (
                  <li key={i}>
                    <code className="dd-mono">{t.text}</code>
                    <Status tone={fx.tone}>{fx.label}</Status>
                    <span className="bt-tool-state">
                      <Check size={13} /> {t.when}
                    </span>
                  </li>
                );
              })}
              {card.ask && (
                <li data-pending>
                  <code className="dd-mono">{card.ask.action.toLowerCase()}: espera o seu sim</code>
                  <Status tone="attention">Envia</Status>
                  <span className="bt-tool-state">Parada</span>
                </li>
              )}
              {tools.length === 0 && !card.ask && (
                <li className="bt-bench-empty">Nenhuma ferramenta usada ainda.</li>
              )}
            </ul>
            <div className="bt-gate">
              <span className="bt-eyebrow">
                <ShieldCheck size={14} /> Conferência da coluna (código, sem modelo)
              </span>
              <ul>
                <li data-ok>O artefato existe</li>
                <li data-ok>Os campos obrigatórios estão preenchidos</li>
                <li data-ok>
                  Voltas: <span className="dd-num">1 de 3</span>
                </li>
                <li data-ok={!card.ask || undefined}>
                  {card.ask ? "Enviar para fora pede uma pessoa" : "Nada sai para fora"}
                </li>
              </ul>
            </div>
          </>
        )}
        {tab === "memoria" && (
          <div className="bt-memory">
            <span className="bt-eyebrow">Usou neste card</span>
            <ul>
              {rules.map((m) => (
                <li key={m.id}>{m.text}</li>
              ))}
            </ul>
            <span className="bt-eyebrow">Anotou</span>
            <ul>
              {notes.map((m) => (
                <NoteLine key={m.id} memo={m} />
              ))}
            </ul>
            <span className="bt-eyebrow">Quer que vire regra</span>
            <RuleAsk bot={card.bot} />
            <p className="bt-bench-note">
              A nota o bot grava sozinho, e dá para desfazer. A regra passa a entrar em toda rodada:
              só vale com o sim de uma pessoa.
            </p>
          </div>
        )}
        {tab === "lembretes" && (
          <div className="bt-wakes">
            {card.repeat && (
              <div className="bt-wake" data-repeat>
                <Repeat size={18} />
                <span>
                  <b>{card.repeat}</b>
                  <small>Rotina: o card volta sozinho, com a mesma instrução.</small>
                </span>
              </div>
            )}
            {wakes.map((w) => (
              <div key={w.id} className="bt-wake">
                <Alarm size={18} />
                <span>
                  <b>{w.when}</b>
                  <small>{w.note}</small>
                  <small>Marcado por {isPerson(w.by) ? nameIn(w.by) : botOf(w.by).name}</small>
                </span>
                <Button
                  size="compact-xs"
                  variant="subtle"
                  color="gray"
                  onClick={() => cancelWake(w.id)}
                >
                  Cancelar
                </Button>
              </div>
            ))}
            {wakes.length === 0 && !card.repeat && (
              <p className="bt-bench-empty">
                Nenhuma hora marcada. Quando o bot marcar um lembrete para voltar a este card, ele
                aparece aqui, e você pode cancelar.
              </p>
            )}
            <p className="bt-bench-note">
              Ser acordado não obriga o bot a falar: sem novidade, fica só um registro na conversa.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

/* ——————————————————————————— o card aberto ——————————————————————————— */

/** A etapa cuja conferência devolveu o card parado por voltas, e a etapa para onde ele segue. */
function overrideOf(card: Card) {
  const steps = boardOf(card).steps;
  const gate = steps.find((s) => s.id === card.halt?.asked?.step) ?? stepOf(card);
  return { gate, next: steps[steps.indexOf(gate) + 1] ?? steps[steps.length - 1]! };
}

/**
 * A confirmação do "Seguir assim". Ele passa por cima de uma conferência, então não é um clique
 * só: diz o que vai ser pulado, para onde o card vai e que fica gravado quem liberou. O botão é
 * escuro, sem o acento, que fica para o "Continuar".
 */
export function OverrideConfirm({
  card,
  onBack,
  onConfirm,
  size = "xs",
}: {
  card: Card;
  onBack: () => void;
  onConfirm: () => void;
  size?: "xs" | "sm";
}) {
  const { gate, next } = overrideOf(card);
  return (
    <div className="bt-ask-sure" role="group" aria-label="Confirmar seguir assim">
      <p>
        <ShieldSlash size={16} />
        <span>
          O card vai para <b>{next.name}</b> sem a conferência de <b>{gate.name}</b>. Fica gravado
          que você liberou.
        </span>
      </p>
      <div className="bt-ask-actions">
        <Button variant="subtle" color="gray" size={size} onClick={onBack}>
          Voltar
        </Button>
        <Button
          color="inverse"
          size={size}
          leftSection={<ShieldSlash size={14} />}
          onClick={onConfirm}
        >
          Seguir sem a conferência
        </Button>
      </div>
    </div>
  );
}

/**
 * As três saídas do card parado por voltas, no lugar do verbo da pergunta: Cancelar, Seguir assim
 * (que pede confirmação) e Continuar, que libera mais uma volta e é a ação principal.
 */
function LapExits({ card, onDecide }: { card: Card; onDecide: (verdict: Verdict) => void }) {
  const [sure, setSure] = useState(false);
  if (sure)
    return (
      <OverrideConfirm
        card={card}
        onBack={() => setSure(false)}
        onConfirm={() => onDecide("override")}
      />
    );
  return (
    <>
      <div className="bt-ask-actions">
        <Button variant="subtle" color="gray" size="xs" onClick={() => onDecide("cancel")}>
          Cancelar
        </Button>
        <Button
          variant="default"
          size="xs"
          leftSection={<ShieldSlash size={14} />}
          onClick={() => setSure(true)}
        >
          Seguir assim
        </Button>
        <Button size="xs" onClick={() => onDecide("continue")}>
          {card.halt?.action ?? "Continuar"}
        </Button>
      </div>
      <p className="bt-ask-hint">
        Continuar libera mais uma volta. Seguir assim passa por cima da conferência.
      </p>
    </>
  );
}

/**
 * Os botões de quem decide. Na pergunta: Devolver e o verbo dela. No parado: Cancelar, Devolver
 * e Continuar. No parado por voltas: Cancelar, Seguir assim e Continuar. No cancelado: Reabrir. O
 * card que espera outra pessoa não tem botão: só o nome dela.
 */
export function AskActions({
  card,
  onDecide,
}: {
  card: Card;
  onDecide: (verdict: Verdict) => void;
}) {
  if (card.stage === "cancelado")
    return (
      <div className="bt-ask-actions">
        <Button variant="default" size="xs" onClick={() => onDecide("reopen")}>
          Reabrir
        </Button>
      </div>
    );
  if (card.stage !== "vez" || (!card.ask && !card.halt)) return null;
  if (!isMine(card))
    return (
      <p className="bt-ask-other">
        Só {nameIn(turnOf(card))} responde. Você pode conversar no card enquanto isso.
      </p>
    );
  if (card.halt?.kind === "voltas") return <LapExits card={card} onDecide={onDecide} />;
  return (
    <div className="bt-ask-actions">
      {card.halt && (
        <Button variant="subtle" color="gray" size="xs" onClick={() => onDecide("cancel")}>
          Cancelar
        </Button>
      )}
      <Button
        variant="default"
        size="xs"
        leftSection={<ArrowBendUpLeft size={14} />}
        onClick={() => onDecide("return")}
      >
        Devolver
      </Button>
      <Button size="xs" onClick={() => onDecide(card.halt ? "continue" : "approve")}>
        {card.halt?.action ?? card.ask?.action}
      </Button>
    </div>
  );
}

/** O card aberto: ele, grande, com a frente e o verso, e a bancada ao lado. Esc fecha. */
export function OpenCard({
  card,
  onClose,
  onDecide,
  onChange,
}: {
  card: Card;
  onClose: () => void;
  onDecide: (card: Card, verdict: Verdict) => void;
  onChange?: (card: Card) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div
      className="bt-open"
      role="dialog"
      aria-modal="true"
      aria-label={card.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bt-open-in">
        <div className="bt-open-card">
          <BigCard
            card={card}
            flipped={flipped}
            onFlip={setFlipped}
            actions={<AskActions card={card} onDecide={(v) => onDecide(card, v)} />}
          />
        </div>
        <Bench key={card.id} card={card} onChange={onChange} />
        <ActionIcon
          className="bt-open-close"
          variant="default"
          size={36}
          onClick={onClose}
          aria-label="Fechar o card"
        >
          <X size={16} />
        </ActionIcon>
      </div>
    </div>
  );
}
