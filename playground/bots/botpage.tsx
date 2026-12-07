import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { ActionIcon, Button } from "@mantine/core";
import {
  Alarm,
  Brain,
  Lightning,
  Notebook,
  PaperPlaneTilt,
  Plus,
  Repeat,
} from "@phosphor-icons/react";
import { Panel, PillTabs } from "@deckdoo/design";
import { CardTag, Chat, NoteLine, OpenCard, RuleAsk } from "./card.js";
import {
  MEMOS,
  ME,
  SKILLS,
  botOf,
  diaryOf,
  doingOf,
  guessBot,
  lineOf,
  looksLikeWork,
  moodOf,
  nameIn,
  newCard,
  personOf,
  type Bot,
  type Card,
  type TrailItem,
  type Verdict,
} from "./data.js";
import { BotFace, BotStack, useAttend } from "./face.js";

/*
 * A página de um bot. Na frente, a **linha direta**: a conversa contínua de você com ele, sempre a
 * mesma (não existe "nova conversa"), resumida de tempos em tempos. Os cards são conversas à
 * parte; deles sobe para cá só o desfecho, numa linha com a etiqueta do card, e a pergunta que é
 * para você. Ao lado, o que o bot guarda e faz fora de um card: a memória (as regras e as notas),
 * os lembretes abertos, o diário (o que a equipe vê em comum) e o que ele sabe fazer. Com o
 * DuDoo, esta conversa é a porta de "dar o card".
 */

type SideTab = "memoria" | "lembretes" | "diario" | "skills";

const sideTab = (value: SideTab, label: string, icon: ReactNode, count?: number) => ({
  value,
  label,
  icon,
  count,
});

/** A linha direta: a conversa, o campo de falar e o card que nasce de um pedido. */
function Line({
  bot,
  cards,
  setCards,
  decide,
  onOpenCard,
}: {
  bot: Bot;
  cards: Card[];
  setCards: Dispatch<SetStateAction<Card[]>>;
  decide: (id: string, verdict: Verdict) => void;
  onOpenCard: (id: string) => void;
}) {
  // A conversa de exemplo é montada uma vez, com os cards de quando a página abriu: o estado de
  // cada card continua ao vivo, pela etiqueta.
  const [line] = useState(() => lineOf(bot.id, cards));
  const [said, setSaid] = useState<TrailItem[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const say = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setSaid((x) => [...x, { who: ME, text, when: "agora" }]);
    setTyping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      if (!looksLikeWork(text)) {
        setSaid((x) => [
          ...x,
          { who: bot.id, text: "Anotado. Sigo assim daqui para a frente.", when: "agora" },
        ]);
        return;
      }
      // O pedido que é trabalho vira um card. O DuDoo escolhe quem pega; os outros pegam eles mesmos.
      const taker = bot.id === "dudoo" ? guessBot(text) : bot.id;
      const card = newCard(text, taker, cards);
      setCards((cs) => [card, ...cs]);
      setSaid((x) => [
        ...x,
        {
          who: bot.id,
          kind: "born",
          card: card.id,
          when: "agora",
          text:
            taker === bot.id
              ? "Virou um card. Fico com ele e aviso aqui quando terminar."
              : `Virou um card. Dei para ${botOf(taker).name}.`,
        },
      ]);
    }, 1300);
  };

  return (
    <section className="bt-line dd-inverse" aria-label={`Linha direta com ${bot.name}`}>
      <header className="bt-line-head">
        <span className="bt-eyebrow">Linha direta</span>
        <small>Sempre a mesma conversa. Cada card tem a dele, à parte.</small>
      </header>
      <Chat
        items={[...line.items, ...said]}
        fold={line.fold}
        typing={typing ? bot.id : undefined}
        cards={cards}
        onOpenCard={onOpenCard}
        onDecide={decide}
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
          placeholder={
            bot.id === "dudoo"
              ? "Peça ao DuDoo. O que for trabalho vira um card."
              : `Fale com ${bot.name}`
          }
          aria-label={`Fale com ${bot.name}`}
        />
        <ActionIcon type="submit" variant="filled" size={30} aria-label="Enviar">
          <PaperPlaneTilt size={15} />
        </ActionIcon>
      </form>
    </section>
  );
}

function Side({
  bot,
  cards,
  change,
  onOpenCard,
}: {
  bot: Bot;
  cards: Card[];
  change: (card: Card) => void;
  onOpenCard: (id: string) => void;
}) {
  const [tab, setTab] = useState<SideTab>("memoria");
  const [scope, setScope] = useState<"bot" | "workspace">("bot");
  const mine = cards.filter((c) => c.bot === bot.id && c.stage !== "cancelado");
  const wakes = mine.flatMap((c) => (c.wakes ?? []).map((w) => ({ card: c, wake: w })));
  const routines = mine.filter((c) => c.repeat);
  const diary = diaryOf(bot.id, cards);
  const skills = SKILLS.filter((s) => s.bots.includes(bot.id));
  const rules = MEMOS.filter(
    (m) =>
      m.kind === "regra" &&
      (scope === "workspace" || m.scope === "workspace" || m.scope === bot.id),
  );
  const notes = MEMOS.filter(
    (m) => m.kind === "nota" && (scope === "workspace" || m.scope === bot.id),
  );
  return (
    <Panel className="bt-bot-side">
      <div className="bt-bench-tabs">
        <PillTabs
          value={tab}
          onChange={(v) => setTab(v as SideTab)}
          tabs={[
            sideTab("memoria", "Memória", <Brain size={16} />),
            sideTab(
              "lembretes",
              "Lembretes",
              <Alarm size={16} />,
              wakes.length + routines.length || undefined,
            ),
            sideTab("diario", "Diário", <Notebook size={16} />),
            sideTab("skills", "Sabe fazer", <Lightning size={16} />, skills.length || undefined),
          ]}
        />
      </div>

      {tab === "memoria" && (
        <div className="bt-memory">
          <div className="bt-scope" role="tablist" aria-label="De quem é a memória">
            <button
              type="button"
              role="tab"
              aria-selected={scope === "bot"}
              onClick={() => setScope("bot")}
            >
              {bot.name}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === "workspace"}
              onClick={() => setScope("workspace")}
            >
              Workspace todo
            </button>
          </div>
          <span className="bt-eyebrow">Regras · entram em toda rodada</span>
          <ul>
            {rules.map((m) => (
              <li key={m.id} className="bt-rule">
                <span>{m.text}</span>
                <small>
                  {m.scope === "workspace" ? "Do workspace" : `Só ${botOf(m.scope).name}`} ·{" "}
                  {personOf(m.by).name} guardou em {m.when}
                </small>
              </li>
            ))}
          </ul>
          <span className="bt-eyebrow">Quer que vire regra</span>
          <RuleAsk key={bot.id} bot={bot.id} />
          <span className="bt-eyebrow">Notas · o bot grava sozinho</span>
          <ul>
            {notes.map((m) => (
              <NoteLine key={m.id} memo={m} />
            ))}
            {notes.length === 0 && <li className="bt-bench-empty">Nenhuma nota ainda.</li>}
          </ul>
        </div>
      )}

      {tab === "lembretes" && (
        <div className="bt-wakes">
          {wakes.map(({ card, wake }) => (
            <div key={wake.id} className="bt-wake">
              <Alarm size={18} />
              <span>
                <b>{wake.when}</b>
                <small>{wake.note}</small>
                <CardTag card={card} onOpen={() => onOpenCard(card.id)} />
              </span>
              <Button
                size="compact-xs"
                variant="subtle"
                color="gray"
                onClick={() =>
                  change({ ...card, wakes: (card.wakes ?? []).filter((w) => w.id !== wake.id) })
                }
              >
                Cancelar
              </Button>
            </div>
          ))}
          {routines.map((c) => (
            <div key={c.id} className="bt-wake" data-repeat>
              <Repeat size={18} />
              <span>
                <b>{c.repeat}</b>
                <small>Rotina: o card volta sozinho.</small>
                <CardTag card={c} onOpen={() => onOpenCard(c.id)} />
              </span>
            </div>
          ))}
          {wakes.length + routines.length === 0 && (
            <p className="bt-bench-empty">
              Nenhuma hora marcada. O lembrete que {bot.name} marcar para voltar a um card aparece
              aqui.
            </p>
          )}
          <p className="bt-bench-note">
            O lembrete é do bot: ele marca sozinho, e qualquer pessoa da equipe cancela.
          </p>
        </div>
      )}

      {tab === "diario" && (
        <div className="bt-diary">
          <p className="bt-bench-note">
            O que {bot.name} fez, em que card, e o que avisou a quem. É o que a equipe vê em comum:
            a linha direta de cada pessoa é só dela.
          </p>
          <ol>
            {diary.map((d, i) => {
              const card = cards.find((c) => c.id === d.card);
              return (
                <li key={i}>
                  <time>{d.when}</time>
                  <span>
                    <span>{d.text}</span>
                    {card && <CardTag card={card} onOpen={() => onOpenCard(card.id)} />}
                    <small data-quiet={!d.told || undefined}>
                      {d.told ?? "Não avisou ninguém"}
                    </small>
                  </span>
                </li>
              );
            })}
            {diary.length === 0 && <li className="bt-bench-empty">Nada no diário ainda.</li>}
          </ol>
        </div>
      )}

      {tab === "skills" && (
        <div className="bt-skills">
          {skills.map((s) => (
            <div key={s.id} className="bt-skill">
              <Lightning size={18} />
              <span>
                <b>{s.name}</b>
                <small>{s.text}</small>
                <small className="dd-num">
                  Entrou em {s.uses} cards
                  {s.bots.length > 1 && " · também de"}
                </small>
              </span>
              {s.bots.length > 1 && (
                <BotStack bots={s.bots.filter((id) => id !== bot.id).map(botOf)} size={20} />
              )}
            </div>
          ))}
          {skills.length === 0 && (
            <p className="bt-bench-empty">{bot.name} ainda não tem skill. Ensine a primeira.</p>
          )}
          <Button variant="default" size="xs" leftSection={<Plus size={14} />}>
            Ensinar uma skill
          </Button>
          <p className="bt-bench-note">
            A skill entra sob demanda: o bot carrega a que o card pede, e não todas de uma vez.
          </p>
        </div>
      )}
    </Panel>
  );
}

export function BotPage({
  bots,
  botId,
  setBotId,
  cards,
  setCards,
  decide,
  change,
}: {
  bots: Bot[];
  botId: string;
  setBotId: (id: string) => void;
  cards: Card[];
  setCards: Dispatch<SetStateAction<Card[]>>;
  decide: (id: string, verdict: Verdict) => void;
  change: (card: Card) => void;
}) {
  const bot = bots.find((b) => b.id === botId) ?? bots[0]!;
  const [openId, setOpenId] = useState<string | null>(null);
  const { attend, bind } = useAttend();
  const open = cards.find((c) => c.id === openId);
  const mine = cards.filter((c) => c.bot === bot.id && c.stage !== "cancelado");
  const count = (stage: Card["stage"]) => mine.filter((c) => c.stage === stage).length;
  return (
    <div className="bt-botpage">
      <div className="bt-botbar">
        <PillTabs
          value={bot.id}
          onChange={setBotId}
          tabs={bots.map((b) => ({
            value: b.id,
            label: b.name,
            icon: <BotFace bot={b} size={20} />,
          }))}
        />
      </div>

      <div className="bt-bot-cols">
        <Panel className="bt-bot-id" {...bind}>
          <BotFace
            bot={bot}
            size={112}
            mood={bot.rest ?? moodOf(bot.id, cards)}
            live
            attend={attend}
            label={bot.name}
          />
          <b>{bot.name}</b>
          <span className="dd-muted">{bot.role}</span>
          <p>{doingOf(bot.id, cards)}</p>
          <dl className="dd-num">
            <div>
              <dt>Na fila</dt>
              <dd>{count("fila")}</dd>
            </div>
            <div>
              <dt>Fazendo</dt>
              <dd>{count("fazendo")}</dd>
            </div>
            <div>
              <dt>Espera alguém</dt>
              <dd>{count("vez")}</dd>
            </div>
            <div>
              <dt>Pronto</dt>
              <dd>{count("pronto")}</dd>
            </div>
          </dl>
          <small className="dd-muted">
            Você fala com {bot.name} por aqui ou dentro de um card. A conversa daqui é só de{" "}
            {nameIn(ME)}; a equipe vê o diário.
          </small>
        </Panel>

        <Line
          key={bot.id}
          bot={bot}
          cards={cards}
          setCards={setCards}
          decide={decide}
          onOpenCard={setOpenId}
        />

        <Side key={`s-${bot.id}`} bot={bot} cards={cards} change={change} onOpenCard={setOpenId} />
      </div>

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
    </div>
  );
}
