import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ActionIcon, Button, Tooltip } from "@mantine/core";
import {
  ArrowBendUpLeft,
  ArrowRight,
  ArrowSquareOut,
  ArrowUUpLeft,
  ArrowsOutSimple,
  Brain,
  CardsThree,
  ChatCircleDots,
  Check,
  FileText,
  Globe,
  HandPalm,
  Images,
  Link as LinkIcon,
  Paperclip,
  PaperPlaneTilt,
  ShieldCheck,
  Table,
  Wrench,
  X,
} from "@phosphor-icons/react";
import { PillTabs, Status, type Tone } from "@deckdoo/design";
import {
  STAGES,
  STAGE_MOOD,
  botOf,
  deckOf,
  stageLabel,
  type Artifact,
  type Card,
  type Deck,
  type Stage,
  type TrailItem,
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
};

export function DeckChip({ deck, count }: { deck?: Deck; count?: number }) {
  return (
    <span className="bt-deck-chip" data-loose={deck ? undefined : true}>
      {deck && <CardsThree size={13} />}
      {deck ? deck.name : "Avulso"}
      {count !== undefined && <b className="dd-num">{count}</b>}
    </span>
  );
}

export function StepDots({ steps }: { steps: [number, number] }) {
  const [done, total] = steps;
  return (
    <span className="bt-steps" title={`${done} de ${total} passos`}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} data-done={i < done || undefined} />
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

function Who({ who, size = 20 }: { who: string; size?: number }) {
  if (who === "voce")
    return (
      <span className="bt-who" style={{ width: size, height: size }}>
        Vc
      </span>
    );
  if (who === "gate")
    return (
      <span className="bt-who" data-gate style={{ width: size, height: size }}>
        <ShieldCheck size={size * 0.62} />
      </span>
    );
  return <BotFace bot={botOf(who)} size={size} />;
}

export function Trail({ items, size }: { items: TrailItem[]; size?: number }) {
  return (
    <ol className="bt-trail">
      {items.map((t, i) => (
        <li key={i} data-kind={t.kind ?? "msg"}>
          <Who who={t.who} size={size} />
          <span className="bt-trail-text">
            {t.kind === "handoff" && <em>Passagem · </em>}
            {t.text}
          </span>
          <time>{t.when}</time>
        </li>
      ))}
    </ol>
  );
}

/**
 * A conversa do card, no verso dele: o padrão de chat (a sua fala à direita, a do bot à esquerda
 * com o rosto), com o que não é fala no meio, em linha: a ferramenta usada, a passagem de um bot
 * para o outro e a conferência da coluna. Reaproveita as classes de fala do pacote
 * (`.dd-chat-row`, `.dd-bubble`); o `ChatBubble` de lá só conhece o rosto do DuDoo.
 */
export function Chat({ items, typing }: { items: TrailItem[]; typing?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items.length, typing]);
  return (
    <div className="bt-chat" ref={box}>
      {items.map((t, i) => {
        const kind = t.kind ?? "msg";
        if (kind === "tool")
          return (
            <p key={i} className="bt-chat-tool">
              <Wrench size={13} />
              <code className="dd-mono">{t.text}</code>
              <span>{botOf(t.who).name}</span>
              <time>{t.when}</time>
            </p>
          );
        if (kind === "gate")
          return (
            <p key={i} className="bt-chat-note">
              <ShieldCheck size={14} />
              {t.text}
            </p>
          );
        const mine = t.who === "voce";
        const first = items[i - 1]?.who !== t.who || (items[i - 1]?.kind ?? "msg") !== "msg";
        return (
          <div key={i} className="dd-chat-row dd-chat-enter" data-mine={mine || undefined}>
            {!mine &&
              (first || kind === "handoff" ? (
                <BotFace bot={botOf(t.who)} size={28} />
              ) : (
                <span className="dd-chat-gap" />
              ))}
            <div className="dd-bubble" data-mine={mine || undefined}>
              {!mine && (first || kind === "handoff") && (
                <small className="bt-chat-who">
                  {botOf(t.who).name}
                  {kind === "handoff" && " · passou o card adiante"}
                  <time>{t.when}</time>
                </small>
              )}
              {t.text}
            </div>
          </div>
        );
      })}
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
  onApprove,
  hideDeck,
}: {
  card: Card;
  onOpen?: (card: Card) => void;
  onApprove?: (card: Card) => void;
  hideDeck?: boolean;
}) {
  const [flipped, setFlipped] = useState(false);
  const { attend, bind } = useAttend();
  const bot = botOf(card.bot);
  return (
    <article
      className="bt-card"
      data-stage={card.stage}
      data-flipped={flipped || undefined}
      data-fresh={card.fresh || undefined}
      {...bind}
    >
      <div className="bt-card-inner">
        <div className="bt-card-side bt-card-front" inert={flipped}>
          <div className="bt-card-top">
            {!hideDeck && <DeckChip deck={deckOf(card.deck)} />}
            <span className="bt-card-when">{card.when}</span>
            <FlipButton to="chat" onClick={() => setFlipped(true)} />
          </div>
          <button type="button" className="bt-card-title" onClick={() => onOpen?.(card)}>
            {card.title}
          </button>
          <p className="bt-card-text">{card.ask?.text ?? card.summary}</p>
          <div className="bt-card-foot">
            <BotFace bot={bot} size={26} mood={STAGE_MOOD[card.stage]} attend={attend} />
            <span className="bt-card-bot">{bot.name}</span>
            <span className="bt-card-meta">
              <StepDots steps={card.steps} />
              {card.artifacts.length > 0 && (
                <span className="bt-clip dd-num">
                  <Paperclip size={13} />
                  {card.artifacts.length}
                </span>
              )}
            </span>
            {card.ask && card.stage === "vez" && (
              <Button size="compact-xs" color="inverse" onClick={() => onApprove?.(card)}>
                {card.ask.action}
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

export function StageRail({ stage }: { stage: Stage }) {
  const at = STAGES.findIndex((s) => s.id === stage);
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

const ARTIFACT_ICON: Record<Artifact["kind"], ReactNode> = {
  carrossel: <Images size={15} />,
  doc: <FileText size={15} />,
  planilha: <Table size={15} />,
  link: <LinkIcon size={15} />,
};

export function AskBox({ card, children }: { card: Card; children?: ReactNode }) {
  if (!card.ask) return null;
  return (
    <div className="bt-ask">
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
      {children}
    </div>
  );
}

/**
 * A conversa de um card com o campo de falar: o que você diz entra no chat e o bot responde em
 * seguida (a resposta é de exemplo). Vai dentro de um lugar invertido (`.dd-inverse`): o verso do
 * card grande e o painel do deck aberto.
 */
export function CardChat({ card }: { card: Card }) {
  const bot = botOf(card.bot);
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState<TrailItem[]>([]);
  const [typing, setTyping] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const say = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setSaid((x) => [...x, { who: "voce", text, when: "agora" }]);
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setSaid((x) => [
        ...x,
        { who: card.bot, text: "Entendi. Ajusto isso e volto neste card.", when: "agora" },
      ]);
    }, 1400);
  };
  return (
    <>
      <Chat items={[...card.trail, ...said]} typing={typing ? card.bot : undefined} />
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
    <article className="bt-big" data-flipped={flipped || undefined} data-leave={leave}>
      <div className="bt-card-inner">
        <div className="bt-card-side bt-big-front" inert={flipped}>
          <div className="bt-card-top">
            <DeckChip deck={deckOf(card.deck)} />
            <span className="bt-card-when dd-mono">#{card.id}</span>
            <FlipButton to="chat" text="Conversar" onClick={() => onFlip(true)} />
          </div>
          <h3 className="bt-big-title">{card.title}</h3>
          <div className="bt-big-bot" {...bind}>
            <BotFace bot={bot} size={44} mood={STAGE_MOOD[card.stage]} live attend={attend} />
            <span>
              <b>{bot.name}</b>
              <small>{bot.role}</small>
            </span>
            <Status tone={STAGE_TONE[card.stage]}>{stageLabel(card.stage)}</Status>
          </div>
          <StageRail stage={card.stage} />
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
            <span>
              {card.steps[0]} de {card.steps[1]} passos
            </span>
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

export type BenchTab = "conversa" | "artefatos" | "navegador" | "ferramentas" | "memoria";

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

/**
 * A bancada: o que o card produziu e usou, ao lado dele. Artefatos (o que ficou pronto),
 * Navegador (o que o bot está vendo, com "Assumir"), Ferramentas (cada chamada com o efeito
 * dela e a conferência da coluna) e Memória (o que ele usou e o que quer lembrar). Com `chat`
 * (o deck aberto, onde o card não vira), a conversa é a primeira aba e a bancada abre nela. Quem
 * passa `tab` e `onTab` guarda a aba por fora (ela continua a mesma de um card para o outro).
 */
export function Bench({
  card,
  chat = false,
  tab: tabProp,
  onTab,
}: {
  card: Card;
  chat?: boolean;
  tab?: BenchTab;
  onTab?: (tab: BenchTab) => void;
}) {
  const [own, setOwn] = useState<BenchTab>(chat ? "conversa" : "artefatos");
  const tab = tabProp ?? own;
  const setTab = onTab ?? setOwn;
  const [kept, setKept] = useState<"none" | "kept" | "dropped">("none");
  const bot = botOf(card.bot);
  const live = card.stage === "fazendo";
  const tools = card.trail.filter((t) => t.kind === "tool");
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
              <li>Tom de voz: próximo, direto, sem gírias.</li>
              <li>A cliente não usa a palavra “promoção”.</li>
              <li>Fotos sempre com modelos reais, nunca banco de imagens.</li>
            </ul>
            <span className="bt-eyebrow">Quer lembrar</span>
            <div className="bt-memory-ask">
              <p>“As quintas às 9h abrem mais e-mails nesta lista.”</p>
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
                  {kept === "kept" ? "Guardado na memória do workspace." : "Dispensado."}
                </small>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

/* ——————————————————————————— o card aberto ——————————————————————————— */

export function AskActions({
  card,
  onApprove,
  onReturn,
}: {
  card: Card;
  onApprove: () => void;
  onReturn: () => void;
}) {
  if (!card.ask || card.stage !== "vez") return null;
  return (
    <div className="bt-ask-actions">
      <Button
        variant="default"
        size="xs"
        leftSection={<ArrowBendUpLeft size={14} />}
        onClick={onReturn}
      >
        Devolver
      </Button>
      <Button size="xs" onClick={onApprove}>
        {card.ask.action}
      </Button>
    </div>
  );
}

/** O card aberto: ele, grande, com a frente e o verso, e a bancada ao lado. Esc fecha. */
export function OpenCard({
  card,
  onClose,
  onApprove,
  onReturn,
}: {
  card: Card;
  onClose: () => void;
  onApprove: (card: Card) => void;
  onReturn: (card: Card) => void;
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
            actions={
              <AskActions
                card={card}
                onApprove={() => onApprove(card)}
                onReturn={() => onReturn(card)}
              />
            }
          />
        </div>
        <Bench key={card.id} card={card} />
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
