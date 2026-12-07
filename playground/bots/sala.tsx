import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ActionIcon, Button } from "@mantine/core";
import { ArrowRight, At, PaperPlaneTilt, UsersThree } from "@phosphor-icons/react";
import { Panel } from "@deckdoo/design";
import { CardTag, Chat, OpenCard, PersonFace } from "./card.js";
import {
  BOTS,
  ME,
  PEOPLE,
  botOf,
  guessBot,
  looksLikeWork,
  newCard,
  type Card,
  type TrailItem,
  type Verdict,
} from "./data.js";
import { BotFace, BotStack } from "./face.js";

/*
 * A sala: o chat em grupo da mesa, com as pessoas e os bots dela. É a entrada sem curva de
 * aprendizado (um campo de conversa não intimida; um board vazio, sim) e o diário do que acontece
 * na mesa. O que ela não faz é executar: trabalho em chat não tem dono, estado nem "pronto", então
 * o pedido que exige mais que uma resposta curta vira um card, que aparece aqui com o estado ao
 * vivo, e o desfecho dele volta para cá.
 *
 * Quem responde: `@nome` chama só aquele bot; sem menção, responde o DuDoo, que resolve ou
 * encaminha; `@todos` pede uma rodada única, em que cada bot responde curto ou passa a vez. Bot
 * não chama bot na sala: a passagem de um para o outro é pela mesa.
 */

const ROOM: TrailItem[] = [
  {
    who: "voce",
    text: "Preciso de um carrossel do lançamento do Verão para sexta.",
    when: "seg 9h02",
  },
  {
    who: "dudoo",
    text: "Virou um card. Dei para @Reel, com o texto da @Pena.",
    when: "seg 9h03",
    kind: "born",
    card: "c03",
  },
  {
    who: "lupa",
    text: "42 termos, 9 com intenção de compra. O melhor: “moda praia plus size”.",
    when: "seg 9h21",
    kind: "outcome",
    card: "c01",
  },
  {
    who: "bia",
    text: "@todos alguém tem algo para a reunião de terça com a cliente?",
    when: "seg 11h",
  },
  {
    who: "dudoo",
    text: "",
    when: "seg 11h",
    kind: "round",
    replies: [
      { who: "regua", text: "Levo os números da semana: site, anúncios e Instagram." },
      { who: "reel", text: "Mostro a prévia do carrossel." },
      { who: "lance", text: "Tenho a proposta de subir o teto do remarketing." },
    ],
    passed: ["lupa", "pena", "selo", "alo"],
  },
  { who: "caio", text: "@Lance quanto gastamos ontem no remarketing?", when: "há 3 h" },
  { who: "lance", text: "R$ 80, o teto. A campanha parou às 14h.", when: "há 3 h" },
  {
    who: "lance",
    text: "Parou e perguntou a Caio.",
    when: "há 2 h",
    kind: "outcome",
    card: "c12",
  },
  {
    who: "pena",
    text: "Agendar o e-mail para quinta, 9h?",
    when: "há 20 min",
    kind: "ask",
    card: "c06",
  },
];

type Option = { id: string; name: string; hint: string };

const MENTIONS: Option[] = [
  { id: "todos", name: "todos", hint: "Uma rodada: cada bot responde curto ou passa" },
  ...BOTS.map((b) => ({ id: b.id, name: b.name, hint: b.role })),
];

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** O que cada bot diz numa rodada de `@todos` do estudo; quem não está aqui passa a vez. */
const SHORT: Record<string, string> = {
  dudoo: "Da minha parte, a pauta da semana está de pé.",
  pena: "O post do Verão sai hoje.",
  regua: "Os números da semana fecham na sexta.",
};

export function Sala({
  cards,
  setCards,
  decide,
  change,
  goMesa,
}: {
  cards: Card[];
  setCards: Dispatch<SetStateAction<Card[]>>;
  decide: (id: string, verdict: Verdict) => void;
  change: (card: Card) => void;
  goMesa: () => void;
}) {
  const [items, setItems] = useState<TrailItem[]>(ROOM);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState<string | undefined>();
  const [sel, setSel] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // A menção: do "@" até o cursor (o estudo só olha o fim do texto).
  const at = /(?:^|\s)@([\wÀ-ÿ]*)$/.exec(draft);
  const options = at ? MENTIONS.filter((o) => fold(o.name).startsWith(fold(at[1]!))) : [];
  const picked = options[Math.min(sel, options.length - 1)];
  const pick = (o: Option) => {
    setDraft((d) => d.replace(/@[\wÀ-ÿ]*$/, `@${o.name} `));
    setSel(0);
    input.current?.focus();
  };

  const say = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setItems((x) => [...x, { who: ME, text, when: "agora" }]);
    const named = BOTS.find((b) => new RegExp(`@${fold(b.name)}\\b`).test(fold(text)));
    if (/@todos\b/i.test(text)) {
      // Uma rodada só: cada bot responde curto ou passa. Quem passa não vira fala.
      setTyping("dudoo");
      later(() => {
        setTyping(undefined);
        setItems((x) => [
          ...x,
          {
            who: "dudoo",
            text: "",
            when: "agora",
            kind: "round",
            replies: Object.entries(SHORT).map(([who, t]) => ({ who, text: t })),
            passed: BOTS.filter((b) => !(b.id in SHORT)).map((b) => b.id),
          },
        ]);
      }, 1300);
      return;
    }
    // Com menção, só aquele bot; sem menção, o DuDoo resolve ou encaminha.
    const speaker = named?.id ?? "dudoo";
    setTyping(speaker);
    later(() => {
      setTyping(undefined);
      if (!looksLikeWork(text)) {
        setItems((x) => [
          ...x,
          {
            who: speaker,
            when: "agora",
            text: named
              ? "Coisa rápida, respondo aqui mesmo: está em dia."
              : "Respondo eu: anotado, e a turma já sabe.",
          },
        ]);
        return;
      }
      const taker = named?.id ?? guessBot(text);
      const card = newCard(text, taker, cards);
      setCards((cs) => [card, ...cs]);
      setItems((x) => [
        ...x,
        {
          who: speaker,
          kind: "born",
          card: card.id,
          when: "agora",
          text: named
            ? "Virou um card. Fico com ele."
            : `Virou um card. Dei para @${botOf(taker).name}.`,
        },
      ]);
      // O estado na etiqueta é o do card, ao vivo: sai da fila sem ninguém dizer nada na sala.
      later(
        () =>
          setCards((cs) =>
            cs.map((c) =>
              c.id === card.id
                ? { ...c, stage: "fazendo", fresh: false, summary: "Começou agora." }
                : c,
            ),
          ),
        2600,
      );
    }, 1300);
  };

  const open = cards.find((c) => c.id === openId);
  // Os cards de que a sala fala, do mais novo para o mais antigo.
  const mentioned = [...new Set(items.map((t) => t.card).filter(Boolean) as string[])]
    .reverse()
    .map((id) => cards.find((c) => c.id === id))
    .filter((c): c is Card => !!c);

  return (
    <div className="bt-sala">
      <section className="bt-room dd-inverse" aria-label="A sala da mesa">
        <header className="bt-room-head">
          <div>
            <span className="bt-eyebrow">A sala da mesa</span>
            <small>Conversar é a entrada. O que for trabalho vira um card.</small>
          </div>
          <span className="bt-room-members">
            {PEOPLE.map((p) => (
              <PersonFace key={p.id} who={p.id} size={24} />
            ))}
            <BotStack bots={BOTS} size={24} max={8} />
          </span>
        </header>
        <Chat
          items={items}
          typing={typing}
          cards={cards}
          onOpenCard={setOpenId}
          onDecide={decide}
        />
        <div className="bt-room-foot">
          {options.length > 0 && (
            <ul className="bt-mentions" role="listbox" aria-label="Quem chamar">
              {options.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={o === picked}
                    data-active={o === picked || undefined}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(o)}
                  >
                    {o.id === "todos" ? (
                      <span className="bt-who" style={{ width: 26, height: 26 }}>
                        <UsersThree size={15} />
                      </span>
                    ) : (
                      <BotFace bot={botOf(o.id)} size={26} />
                    )}
                    <b>@{o.name}</b>
                    <small>{o.hint}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form
            className="bt-steer"
            onSubmit={(e) => {
              e.preventDefault();
              if (picked) pick(picked);
              else say();
            }}
          >
            <button
              type="button"
              className="bt-flip"
              aria-label="Chamar um bot"
              onClick={() => {
                setDraft((d) => (d && !d.endsWith(" ") ? `${d} @` : `${d}@`));
                input.current?.focus();
              }}
            >
              <At size={16} />
            </button>
            <input
              ref={input}
              value={draft}
              onChange={(e) => {
                setDraft(e.currentTarget.value);
                setSel(0);
              }}
              onKeyDown={(e) => {
                if (options.length === 0) return;
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  const step = e.key === "ArrowDown" ? 1 : -1;
                  setSel((s) => (s + step + options.length) % options.length);
                } else if (e.key === "Tab" && picked) {
                  e.preventDefault();
                  pick(picked);
                } else if (e.key === "Escape") {
                  setDraft((d) => d.replace(/@[\wÀ-ÿ]*$/, ""));
                }
              }}
              placeholder="Fale com a sala. @ chama um bot."
              aria-label="Fale com a sala"
            />
            <ActionIcon type="submit" variant="filled" size={30} aria-label="Enviar">
              <PaperPlaneTilt size={15} />
            </ActionIcon>
          </form>
        </div>
      </section>

      <aside className="bt-sala-side">
        <Panel
          title="Na mesa, ao vivo"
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
          <p className="dd-muted bt-sala-note">
            Os cards de que a sala fala. A etiqueta é a mesma daqui e da conversa: mostra o estado
            de agora, e o clique abre o card.
          </p>
          <div className="bt-sala-cards">
            {mentioned.map((c) => (
              <CardTag key={c.id} card={c} fresh={c.fresh} onOpen={() => setOpenId(c.id)} />
            ))}
          </div>
        </Panel>
        <Panel title="Quem responde">
          <dl className="bt-sala-rules">
            <div>
              <dt>@nome</dt>
              <dd>Só aquele bot responde.</dd>
            </div>
            <div>
              <dt>Sem menção</dt>
              <dd>O DuDoo responde: resolve ou dá o card a quem cabe.</dd>
            </div>
            <div>
              <dt>@todos</dt>
              <dd>Uma rodada só. Cada bot responde curto ou passa a vez, sem virar fala.</dd>
            </div>
            <div>
              <dt>Bot com bot</dt>
              <dd>Não se chamam aqui. A passagem de um para o outro é pela mesa.</dd>
            </div>
          </dl>
        </Panel>
      </aside>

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
