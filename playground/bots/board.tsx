import { useState } from "react";
import {
  ActionIcon,
  Button,
  Checkbox,
  MultiSelect,
  NumberInput,
  SegmentedControl,
  Select,
  TagsInput,
  TextInput,
  Tooltip,
} from "@mantine/core";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Checks,
  Copy,
  DotsSixVertical,
  HandPalm,
  LockSimple,
  Plus,
  ShieldCheck,
  Trash,
  Tray,
} from "@phosphor-icons/react";
import { Count, Panel, PillTabs } from "@deckdoo/design";
import { PersonFace } from "./card.js";
import {
  BOARDS,
  BOTS,
  CARD_BOT,
  PEOPLE,
  SKILLS,
  boardOf,
  botOf,
  gateText,
  isPerson,
  stepDoer,
  stepMode,
  stepOf,
  type Board,
  type Bot,
  type Card,
  type Step,
} from "./data.js";
import { BotFace } from "./face.js";

/*
 * O board: as colunas da mesa quando ela é vista por etapa, e a tela de montar um. O board é o
 * caminho de um tipo de trabalho (pedido, pesquisa, texto, arte, revisão de marca): cada coluna
 * tem quem faz, as skills, o modo e a conferência na saída. O estado do card (na fila, fazendo,
 * sua vez, pronto) é outro campo, e a mesa mostra as colunas por um ou por outro. Aqui ficam o
 * cabeçalho da coluna por etapa, o filtro de bots do alto da mesa e o editor.
 */

/** O rosto de quem faz a etapa: o bot, a pessoa, o lugar vago de "o bot do card" ou a ponta. */
export function StepFace({ step, size = 20 }: { step: Step; size?: number }) {
  if (step.end === "in") return <Tray size={size - 4} />;
  if (step.end === "out") return <Checks size={size - 4} />;
  if (!step.who || step.who === CARD_BOT)
    return <span className="bt-anybot" style={{ width: size, height: size }} aria-hidden />;
  return isPerson(step.who) ? (
    <PersonFace who={step.who} size={size} />
  ) : (
    <BotFace bot={botOf(step.who)} size={size} />
  );
}

const doerOf = (step: Step) =>
  step.end === "in" ? "Quem pede" : step.end === "out" ? "Fim do caminho" : stepDoer(step);

/**
 * O cabeçalho de uma coluna na mesa por etapa: o nome, quantos cards, quem faz e se a etapa segue
 * sozinha ou para e pergunta. O escudo diz que ela confere algo na saída (o que, no toque).
 */
export function StepHead({ step, count, over }: { step: Step; count: number; over?: boolean }) {
  const gate = gateText(step.gate);
  const stops = step.asks || (!!step.who && isPerson(step.who));
  return (
    <div className="bt-col-head bt-step-head" data-end={step.end} data-over={over || undefined}>
      <b>{step.name}</b>
      <Count>{count}</Count>
      <span className="bt-step-who">
        <StepFace step={step} />
        {doerOf(step)}
      </span>
      <small className="dd-muted bt-step-mode">
        {!step.end && (stops ? <HandPalm size={12} /> : <ArrowRight size={12} />)}
        {stepMode(step)}
        {gate && (
          <Tooltip label={gate} openDelay={200}>
            <span className="bt-step-gate" tabIndex={0} aria-label={gate}>
              <ShieldCheck size={13} />
            </span>
          </Tooltip>
        )}
      </small>
    </div>
  );
}

/**
 * O filtro de bots do alto da mesa: a fileira de rostos da vista "O bot". Mais de um por vez; a
 * mesa mostra só os cards deles. Com um só, o atalho para a página dele. Em tela estreita, onde
 * a raia por bot não cabe, é ele que faz o papel dela.
 */
export function BotFilter({
  bots,
  cards,
  picked,
  onPick,
  onOpen,
}: {
  bots: Bot[];
  /** Os cards que estão na mesa agora (antes deste filtro): cada rosto leva quantos são dele. */
  cards: Card[];
  picked: string[];
  onPick: (ids: string[]) => void;
  onOpen: (id: string) => void;
}) {
  const toggle = (id: string) =>
    onPick(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const only = picked.length === 1 ? botOf(picked[0]!) : undefined;
  return (
    <div className="bt-botfilter">
      <span className="dd-eyebrow">Bots</span>
      <div className="dd-tabs" role="group" aria-label="Mostrar só os cards destes bots">
        <button
          type="button"
          className="dd-tab"
          aria-pressed={picked.length === 0}
          data-active={picked.length === 0 || undefined}
          onClick={() => onPick([])}
        >
          Todos
        </button>
        {bots.map((b) => {
          const n = cards.filter((c) => c.bot === b.id).length;
          const on = picked.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              className="dd-tab"
              aria-pressed={on}
              data-active={on || undefined}
              data-empty={n === 0 || undefined}
              onClick={() => toggle(b.id)}
            >
              <BotFace bot={b} size={20} />
              {b.name}
              <Count>{n}</Count>
            </button>
          );
        })}
      </div>
      {only && (
        <Button
          variant="default"
          size="xs"
          rightSection={<ArrowRight size={14} />}
          onClick={() => onOpen(only.id)}
        >
          Abrir {only.name}
        </Button>
      )}
      {picked.length > 1 && (
        <Button variant="subtle" color="gray" size="xs" onClick={() => onPick([])}>
          Limpar
        </Button>
      )}
    </div>
  );
}

/* ——————————————————————————— montar um board ——————————————————————————— */

const WHO = [
  { group: "Bots", items: BOTS.map((b) => ({ value: b.id, label: b.name })) },
  { group: "Do card", items: [{ value: CARD_BOT, label: "O bot do card" }] },
  { group: "Pessoas", items: PEOPLE.map((p) => ({ value: p.id, label: p.name })) },
];

const SKILL_DATA = SKILLS.map((s) => ({ value: s.id, label: s.name }));

const blank = (): Board => ({
  id: `b${BOARDS.length + 1}`,
  name: "",
  note: "",
  steps: [
    { id: "pedido", name: "Pedido", end: "in" },
    { id: `e${Date.now()}`, name: "Fazendo", who: CARD_BOT },
    { id: "pronto", name: "Pronto", end: "out" },
  ],
});

/** Uma coluna no editor: o nome, quem faz, o modo e, embaixo, as skills e a conferência na saída. */
function StepRow({
  step,
  index,
  locked,
  cards,
  canUp,
  canDown,
  dragging,
  onChange,
  onMove,
  onRemove,
  onGrab,
  onOver,
}: {
  step: Step;
  index: number;
  /** O board simples não muda. */
  locked: boolean;
  /** Quantos cards estão nesta coluna agora: com card dentro, ela não sai. */
  cards: number;
  canUp: boolean;
  canDown: boolean;
  dragging: boolean;
  onChange: (step: Step) => void;
  onMove: (by: -1 | 1) => void;
  onRemove?: () => void;
  onGrab: (id: string | null) => void;
  onOver: () => void;
}) {
  const person = !!step.who && isPerson(step.who);
  const gate = step.gate ?? {};
  const setGate = (next: Step["gate"]) => {
    const clean = {
      artifact: next?.artifact,
      fields: next?.fields?.length ? next.fields : undefined,
      laps: next?.laps || undefined,
    };
    onChange({
      ...step,
      gate: clean.artifact !== undefined || clean.fields || clean.laps ? clean : undefined,
    });
  };
  return (
    <li
      className="bt-bstep"
      data-end={step.end}
      data-dragging={dragging || undefined}
      onDragOver={(e) => {
        e.preventDefault();
        onOver();
      }}
    >
      <div className="bt-bstep-main">
        {step.end || locked ? (
          <span
            className="bt-bstep-grip"
            title={step.end ? "As pontas não saem do lugar" : undefined}
          >
            <LockSimple size={15} />
          </span>
        ) : (
          <span
            className="bt-bstep-grip"
            data-grab
            draggable
            title="Arraste para mudar a ordem"
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", step.id);
              const row = e.currentTarget.closest("li");
              if (row) e.dataTransfer.setDragImage(row, 18, 24);
              onGrab(step.id);
            }}
            onDragEnd={() => onGrab(null)}
          >
            <DotsSixVertical size={16} weight="bold" />
          </span>
        )}
        <span className="bt-bstep-n dd-num">{String(index + 1).padStart(2, "0")}</span>
        <TextInput
          aria-label="Nome da coluna"
          value={step.name}
          disabled={locked || !!step.end}
          onChange={(e) => onChange({ ...step, name: e.currentTarget.value })}
        />
        {step.end ? (
          <span className="bt-bstep-end">
            <StepFace step={step} />
            {step.end === "in"
              ? "A entrada: o card chega aqui, por quem pede."
              : "A saída: o card entregue, com os artefatos."}
          </span>
        ) : (
          <>
            <Select
              aria-label="Quem faz"
              data={WHO}
              value={step.who ?? CARD_BOT}
              allowDeselect={false}
              disabled={locked}
              leftSection={<StepFace step={step} size={18} />}
              onChange={(v) =>
                v && onChange({ ...step, who: v, asks: isPerson(v) ? true : step.asks })
              }
            />
            <SegmentedControl
              size="xs"
              aria-label="Modo da etapa"
              disabled={locked || person}
              value={person || step.asks ? "ask" : "auto"}
              onChange={(v) => onChange({ ...step, asks: v === "ask" })}
              data={[
                { value: "auto", label: "Segue sozinha" },
                { value: "ask", label: person ? "Espera a pessoa" : "Para e pergunta" },
              ]}
            />
            <span className="bt-bstep-tools">
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label="Subir a coluna"
                disabled={locked || !canUp}
                onClick={() => onMove(-1)}
              >
                <ArrowUp size={15} />
              </ActionIcon>
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label="Descer a coluna"
                disabled={locked || !canDown}
                onClick={() => onMove(1)}
              >
                <ArrowDown size={15} />
              </ActionIcon>
              <Tooltip
                label={
                  cards > 0
                    ? `Tem ${cards} ${cards === 1 ? "card" : "cards"} aqui. Mova antes de tirar a coluna.`
                    : "Tirar a coluna"
                }
              >
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  aria-label="Tirar a coluna"
                  disabled={locked || !onRemove || cards > 0}
                  onClick={onRemove}
                >
                  <Trash size={15} />
                </ActionIcon>
              </Tooltip>
            </span>
          </>
        )}
      </div>
      {step.end !== "out" && (
        <div className="bt-bstep-more">
          {!step.end && (
            <MultiSelect
              label="Skills"
              placeholder={step.skills?.length ? undefined : "O bot carrega as que o card pedir"}
              data={SKILL_DATA}
              value={step.skills ?? []}
              disabled={locked || person}
              onChange={(v) => onChange({ ...step, skills: v })}
            />
          )}
          <div className="bt-bstep-gate">
            <span className="bt-bstep-label">
              <ShieldCheck size={14} /> Conferência na saída
            </span>
            <div>
              {!step.end && (
                <>
                  <Checkbox
                    label="O artefato existe"
                    checked={gate.artifact !== undefined}
                    disabled={locked}
                    onChange={(e) =>
                      setGate({ ...gate, artifact: e.currentTarget.checked ? "" : undefined })
                    }
                  />
                  <TextInput
                    aria-label="Qual artefato"
                    placeholder="Qual (o artefato)"
                    value={gate.artifact ?? ""}
                    disabled={locked || gate.artifact === undefined}
                    onChange={(e) => setGate({ ...gate, artifact: e.currentTarget.value })}
                  />
                </>
              )}
              <TagsInput
                aria-label="Campos obrigatórios"
                placeholder={gate.fields?.length ? undefined : "Campos obrigatórios"}
                value={gate.fields ?? []}
                disabled={locked}
                onChange={(v) => setGate({ ...gate, fields: v })}
              />
              {!step.end && (
                <span className="bt-bstep-laps">
                  Teto de voltas
                  <NumberInput
                    aria-label="Teto de voltas"
                    placeholder="Sem"
                    min={0}
                    max={9}
                    value={gate.laps ?? ""}
                    disabled={locked}
                    onChange={(v) =>
                      setGate({ ...gate, laps: typeof v === "number" ? v : undefined })
                    }
                  />
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

/**
 * Montar um board: criar e editar as colunas. De cada uma, o nome, quem faz (um bot fixo, "o bot
 * do card" ou uma pessoa), as skills, o modo (segue sozinha ou para e pergunta) e a conferência na
 * saída (o artefato existe, os campos obrigatórios, o teto de voltas). A ordem muda arrastando
 * pela alça, ou pelas setas. O pedido e o pronto são as pontas de todo board: não saem do lugar.
 */
export function BoardMaker({
  boardId,
  setBoardId,
  cards,
  onSave,
  seeOnTable,
}: {
  /** O board aberto; sem isso, um novo. */
  boardId: string | null;
  setBoardId: (id: string | null) => void;
  cards: Card[];
  onSave: (board: Board) => void;
  seeOnTable: (id: string) => void;
}) {
  const saved = BOARDS.find((b) => b.id === boardId);
  const [draft, setDraft] = useState<Board>(() =>
    saved ? { ...saved, steps: saved.steps.map((s) => ({ ...s })) } : blank(),
  );
  const [grab, setGrab] = useState<string | null>(null);
  const [dirty, setDirty] = useState(!saved);
  const locked = !!draft.simple;
  const mine = cards.filter((c) => boardOf(c).id === draft.id);
  const middle = draft.steps.filter((s) => !s.end);

  const set = (next: Board) => {
    setDraft(next);
    setDirty(true);
  };
  const setStep = (step: Step) =>
    set({ ...draft, steps: draft.steps.map((s) => (s.id === step.id ? step : s)) });
  const place = (id: string, at: number) => {
    const from = draft.steps.findIndex((s) => s.id === id);
    // As pontas ficam: uma coluna do meio só troca de lugar com outra do meio.
    if (from < 1 || at < 1 || at > draft.steps.length - 2 || from === at) return;
    const steps = [...draft.steps];
    const [moved] = steps.splice(from, 1);
    steps.splice(at, 0, moved!);
    set({ ...draft, steps });
  };
  const add = () => {
    const steps = [...draft.steps];
    steps.splice(steps.length - 1, 0, { id: `e${Date.now()}`, name: "Nova etapa", who: CARD_BOT });
    set({ ...draft, steps });
  };
  const copy = (): Board => ({
    ...draft,
    id: `b${BOARDS.length + 1}`,
    name: `${draft.name} (cópia)`,
    simple: undefined,
    steps: draft.steps.map((s) => ({ ...s })),
  });

  return (
    <div className="bt-bmake">
      <div className="bt-bmake-bar">
        <PillTabs
          value={boardId ?? "novo"}
          onChange={(v) => setBoardId(v === "novo" ? null : v)}
          tabs={[
            ...BOARDS.map((b) => ({ value: b.id, label: b.name })),
            { value: "novo", label: "Novo board", icon: <Plus size={14} /> },
          ]}
        />
      </div>

      <div className="bt-bmake-cols">
        <Panel className="bt-bmake-side">
          <span className="dd-eyebrow">O caminho</span>
          <b className="bt-bmake-name">{draft.name || "Sem nome"}</b>
          <span className="dd-muted bt-bmake-sum dd-num">
            {draft.steps.length} colunas · {mine.length} {mine.length === 1 ? "card" : "cards"} na
            mesa
          </span>
          <ol className="bt-path">
            {draft.steps.map((s) => {
              const gate = gateText(s.gate);
              const n = mine.filter((c) => stepOf(c).id === s.id).length;
              return (
                <li key={s.id} data-end={s.end}>
                  <StepFace step={s} size={24} />
                  <span>
                    <b>{s.name || "Sem nome"}</b>
                    <small>
                      {doerOf(s)} · {stepMode(s).toLowerCase()}
                    </small>
                    {gate && (
                      <small className="bt-path-gate">
                        <ShieldCheck size={12} /> {gate}
                      </small>
                    )}
                  </span>
                  {n > 0 && <Count>{n}</Count>}
                </li>
              );
            })}
          </ol>
          <p className="dd-muted bt-bmake-foot">
            As colunas são as etapas. O estado do card (na fila, fazendo, sua vez, pronto) fica no
            card, e a mesa mostra por um ou por outro.
          </p>
        </Panel>

        <div className="bt-make-form">
          <Panel title={saved ? "O board" : "Um board novo"}>
            {locked && (
              <p className="bt-make-note dd-muted">
                O Geral é o caminho de qualquer card e não muda: entra, o bot do card faz, sai. Para
                um caminho seu, parta de uma cópia.
              </p>
            )}
            <div className="bt-make-fields bt-bmake-fields">
              <TextInput
                label="Nome"
                placeholder="Por exemplo: Lançamentos"
                value={draft.name}
                disabled={locked}
                onChange={(e) => set({ ...draft, name: e.currentTarget.value })}
              />
              <TextInput
                label="Para que serve"
                placeholder="Uma linha: que tipo de trabalho passa por aqui"
                value={draft.note}
                disabled={locked}
                onChange={(e) => set({ ...draft, note: e.currentTarget.value })}
              />
            </div>
          </Panel>

          <Panel title="As colunas">
            <p className="bt-make-note dd-muted">
              Cada coluna é uma etapa: quem faz, com quais skills, se segue sozinha ou para e
              pergunta, e o que o card precisa ter para sair dela. A ordem muda arrastando pela
              alça.
            </p>
            <ol className="bt-bsteps">
              {draft.steps.map((s, i) => (
                <StepRow
                  key={s.id}
                  step={s}
                  index={i}
                  locked={locked}
                  cards={mine.filter((c) => stepOf(c).id === s.id).length}
                  canUp={i > 1}
                  canDown={i < draft.steps.length - 2}
                  dragging={grab === s.id}
                  onChange={setStep}
                  onMove={(by) => place(s.id, i + by)}
                  onRemove={
                    middle.length > 1
                      ? () => set({ ...draft, steps: draft.steps.filter((x) => x.id !== s.id) })
                      : undefined
                  }
                  onGrab={setGrab}
                  onOver={() => grab && place(grab, i)}
                />
              ))}
            </ol>
            {!locked && (
              <Button
                className="bt-bmake-add"
                variant="default"
                size="xs"
                leftSection={<Plus size={14} />}
                onClick={add}
              >
                Mais uma coluna
              </Button>
            )}
          </Panel>

          <div className="bt-make-actions">
            <span className="dd-muted">
              {locked
                ? "O Geral não muda."
                : dirty
                  ? "Os cards que já estão no board ficam na coluna em que estão."
                  : "Salvo."}
            </span>
            {saved && (
              <Button variant="default" onClick={() => seeOnTable(saved.id)}>
                Ver na mesa
              </Button>
            )}
            {locked ? (
              <Button leftSection={<Copy size={16} />} onClick={() => onSave(copy())}>
                Fazer uma cópia
              </Button>
            ) : (
              <Button
                disabled={!dirty || !draft.name.trim()}
                onClick={() => {
                  onSave(draft);
                  setDirty(false);
                }}
              >
                {saved ? "Salvar o board" : "Criar o board"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
