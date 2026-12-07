import { useState, type ReactNode } from "react";
import {
  Button,
  Chip,
  NumberInput,
  SegmentedControl,
  Select,
  TextInput,
  Textarea,
} from "@mantine/core";
import { Check, DiceFive, FolderOpen, LockSimple } from "@phosphor-icons/react";
import { BRAND, DUDOO_MOODS, Panel, Status, type DuDooMood, type Tone } from "@deckdoo/design";
import { SKILLS, type Bot } from "./data.js";
import { BotFace, useAttend } from "./face.js";
import { GEO_SHAPES, type BotShapeName } from "./shapes.js";

/*
 * O gerador de DuDoos: quem cria um bot escolhe a forma, o olhar e a cor, ou sorteia. O rosto é
 * sempre da família (os olhos do DuDoo, e só eles mexem); o resto é o cadastro de um agente. Quem
 * ele é: o nome, o papel, a personalidade (a alma) e, separadas dela, as instruções de operação.
 * O que ele pode: cada ferramenta com o efeito (lê, escreve, envia) e a regra (faz sozinho,
 * pergunta antes, nunca), começando no mais apertado. Os limites: os tetos e o volume de avisos.
 * O que ele sabe fazer: as skills. E dá para trazer um bot pronto, de uma pasta. Os oito bots que
 * vêm prontos têm o objeto do papel deles; os criados aqui usam geometria simples, e quem dá o
 * papel é o nome.
 */

interface Look {
  shape: BotShapeName;
  color: string;
  rest: DuDooMood;
}

const COLORS: { name: string; hex: string }[] = [
  { name: "Limão", hex: BRAND.lime },
  { name: "Ciano", hex: BRAND.cyan },
  { name: "Céu", hex: BRAND.sky },
  { name: "Amarelo", hex: BRAND.yellow },
  { name: "Laranja", hex: BRAND.orange },
  { name: "Coral", hex: BRAND.coral },
  { name: "Magenta", hex: BRAND.magenta },
  { name: "Roxo", hex: BRAND.purple },
  { name: "Marinho", hex: BRAND.navy },
];

const LOOKS = Object.keys(DUDOO_MOODS) as DuDooMood[];

// A lista de modelos vem do workspace; estes nomes são exemplo.
const MODELS = [
  { value: "capaz", label: "Fable 5.2 · o mais capaz" },
  { value: "equilibrado", label: "Sonnet 5.5 · equilibrado" },
  { value: "rapido", label: "Haiku 5.5 · rápido e barato" },
];

type Effect = "le" | "escreve" | "envia";
type Rule = "faz" | "pergunta" | "nunca";

const EFFECT: Record<Effect, { label: string; tone: Tone }> = {
  le: { label: "Lê", tone: "neutral" },
  escreve: { label: "Escreve", tone: "info" },
  envia: { label: "Envia", tone: "attention" },
};

/**
 * O que o bot pode: cada linha é uma ferramenta (ou um grupo delas) com o efeito dela. As três
 * últimas ainda não existem; ficam à vista, desligadas, para o estudo não prometer o que não há.
 */
const CAPS: { id: string; group: string; label: string; effect: Effect; soon?: boolean }[] = [
  { id: "records.read", group: "Registros", label: "Ler clientes, leads e pedidos", effect: "le" },
  { id: "records.write", group: "Registros", label: "Criar e mudar registros", effect: "escreve" },
  { id: "slides", group: "Slides", label: "Montar carrossel e apresentação", effect: "escreve" },
  { id: "timer", group: "Agenda", label: "Marcar um lembrete para si", effect: "escreve" },
  { id: "note", group: "Memória", label: "Anotar o que aprendeu", effect: "escreve" },
  { id: "email", group: "E-mail", label: "Enviar e-mail", effect: "envia" },
  { id: "whatsapp", group: "WhatsApp", label: "Enviar mensagem", effect: "envia" },
  {
    id: "browser",
    group: "Navegador",
    label: "Abrir páginas e clicar",
    effect: "escreve",
    soon: true,
  },
  {
    id: "sheets",
    group: "Planilhas",
    label: "Ler e editar planilhas",
    effect: "escreve",
    soon: true,
  },
  { id: "ads", group: "Anúncios", label: "Ver e mudar campanhas", effect: "envia", soon: true },
];

/** O ponto de partida é o mais apertado: ler ele faz; o resto, pergunta antes. */
const TIGHT: Record<string, Rule> = Object.fromEntries(
  CAPS.map((c) => [c.id, c.soon ? "nunca" : c.effect === "le" ? "faz" : "pergunta"]),
);

const RULES: { value: Rule; label: string }[] = [
  { value: "faz", label: "Faz sozinho" },
  { value: "pergunta", label: "Pergunta" },
  { value: "nunca", label: "Nunca" },
];

const VOLUME: Record<string, string> = {
  quieto: "Só fala quando termina, trava ou precisa de você.",
  normal: "Avisa também a cada etapa que fecha.",
  falante: "Conta o que está fazendo enquanto faz.",
};

/** A pasta de exemplo do "Trazer um bot": o que cada arquivo vira no cadastro. */
const FOLDER: { file: string; becomes: string; found: string }[] = [
  { file: "SOUL.md", becomes: "Personalidade", found: "1 página" },
  { file: "AGENTS.md", becomes: "Instruções", found: "14 linhas" },
  {
    file: "MEMORY.md",
    becomes: "Notas, com Desfazer. Nada vira regra sozinho.",
    found: "12 notas",
  },
  { file: "skills/", becomes: "Sabe fazer", found: "2 skills" },
];

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;

/** Um rosto sorteado: forma, cor e olhar (sem os de olho fechado, que parecem desligados). */
const roll = (): Look => ({
  shape: pick(GEO_SHAPES).name,
  color: pick(COLORS).hex,
  rest: pick(LOOKS.filter((m) => m !== "dormindo" && m !== "feliz")),
});

function Opt({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bt-opts">
      <span className="dd-eyebrow">{label}</span>
      <div>{children}</div>
    </div>
  );
}

export function Maker({ onCreate }: { onCreate: (bot: Bot) => void }) {
  const [look, setLook] = useState<Look>({
    shape: "pentagono",
    color: BRAND.orange,
    rest: "curioso",
  });
  const [ideas, setIdeas] = useState<Look[]>(() => Array.from({ length: 6 }, roll));
  const [name, setName] = useState("Faro");
  const [role, setRole] = useState("Estratégia e pauta");
  const [persona, setPersona] = useState(
    "Direto e curioso. Pergunta antes de gastar e avisa quando não sabe.",
  );
  const [rules, setRules] = useState(
    "Antes de propor uma pauta, ler os números da semana. Parar e perguntar se o pedido não tiver prazo.",
  );
  const [model, setModel] = useState("equilibrado");
  const [caps, setCaps] = useState<Record<string, Rule>>(TIGHT);
  const [perDay, setPerDay] = useState<number | string>(300);
  const [perCard, setPerCard] = useState<number | string>(60);
  const [volume, setVolume] = useState("quieto");
  const [skills, setSkills] = useState<string[]>(["pauta"]);
  const [bring, setBring] = useState<"closed" | "open" | "done">("closed");
  const { attend, bind } = useAttend();
  const bot: Bot = {
    id: "novo",
    name: name.trim() || "Sem nome",
    role: role.trim() || "Sem papel",
    greet: look.rest === "piscada" ? "empolgado" : "piscada",
    ...look,
  };
  const live = CAPS.filter((c) => !c.soon);
  const count = (rule: Rule) => live.filter((c) => caps[c.id] === rule).length;
  const groups = [...new Set(live.filter((c) => caps[c.id] !== "nunca").map((c) => c.group))];

  const useFolder = () => {
    setName("Faro");
    setRole("Estratégia e pauta");
    setPersona("Curioso e econômico. Prefere uma pergunta boa a três tentativas.");
    setRules(
      "Ler a pauta e os números antes de abrir um card. Um card por entrega. Sem prazo, perguntar.",
    );
    setSkills(["pauta", "relatorio-semanal"]);
    setBring("done");
  };

  return (
    <div className="bt-make">
      <Panel className="bt-make-preview" {...bind}>
        <BotFace bot={bot} size={176} mood={look.rest} live attend={attend} label={bot.name} />
        <b>{bot.name}</b>
        <span className="dd-muted">{bot.role}</span>
        <ul className="bt-art-chips">
          {groups.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <p className="bt-make-sum dd-num">
          Faz sozinho {count("faz")} · pergunta {count("pergunta")} · nunca {count("nunca")}
        </p>
        <div className="bt-make-ideas">
          <span className="dd-eyebrow">Sugestões</span>
          <div>
            {ideas.map((idea, i) => (
              <button
                key={i}
                type="button"
                className="bt-opt"
                aria-label={`Usar a sugestão ${i + 1}`}
                onClick={() => setLook(idea)}
              >
                <BotFace bot={{ ...bot, ...idea }} size={40} mood={idea.rest} />
              </button>
            ))}
          </div>
          <div className="bt-make-start">
            <Button
              variant="default"
              size="xs"
              leftSection={<DiceFive size={16} />}
              onClick={() => {
                const next = Array.from({ length: 6 }, roll);
                setIdeas(next);
                setLook(next[0]!);
              }}
            >
              Sortear
            </Button>
            <Button
              variant="default"
              size="xs"
              leftSection={<FolderOpen size={16} />}
              aria-expanded={bring !== "closed"}
              onClick={() => setBring(bring === "closed" ? "open" : "closed")}
            >
              Trazer um bot
            </Button>
          </div>
        </div>
      </Panel>

      <div className="bt-make-form">
        {bring !== "closed" && (
          <Panel title="Trazer um bot">
            <div className="bt-bring">
              <div className="bt-bring-drop" data-done={bring === "done" || undefined}>
                <FolderOpen size={26} />
                <b>{bring === "done" ? "Pasta “faro” lida" : "Solte aqui a pasta do bot"}</b>
                <span className="dd-muted">
                  O formato que os bots do mercado usam. O rosto você escolhe aqui.
                </span>
                {bring === "open" && (
                  <Button variant="default" size="xs" onClick={useFolder}>
                    Usar a pasta de exemplo
                  </Button>
                )}
              </div>
              <ul>
                {FOLDER.map((f) => (
                  <li key={f.file} data-done={bring === "done" || undefined}>
                    <code className="dd-mono">{f.file}</code>
                    <span>{f.becomes}</span>
                    {bring === "done" && (
                      <small className="dd-num">
                        <Check size={13} /> {f.found}
                      </small>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </Panel>
        )}

        <Panel title="O rosto">
          <Opt label="Forma">
            {GEO_SHAPES.map((g) => (
              <button
                key={g.name}
                type="button"
                className="bt-opt"
                title={g.label}
                aria-label={g.label}
                aria-pressed={look.shape === g.name}
                onClick={() => setLook({ ...look, shape: g.name })}
              >
                <BotFace bot={{ ...bot, shape: g.name }} size={40} />
              </button>
            ))}
          </Opt>
          <Opt label="Olhar">
            {LOOKS.map((m) => (
              <button
                key={m}
                type="button"
                className="bt-opt"
                title={m}
                aria-label={m}
                aria-pressed={look.rest === m}
                onClick={() => setLook({ ...look, rest: m })}
              >
                <BotFace bot={bot} size={40} mood={m} />
              </button>
            ))}
          </Opt>
          <Opt label="Cor">
            {COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                className="bt-swatch"
                title={c.name}
                aria-label={c.name}
                aria-pressed={look.color === c.hex}
                style={{ background: c.hex }}
                onClick={() => setLook({ ...look, color: c.hex })}
              />
            ))}
          </Opt>
        </Panel>

        <Panel title="Quem ele é">
          <div className="bt-make-fields">
            <TextInput label="Nome" value={name} onChange={(e) => setName(e.currentTarget.value)} />
            <TextInput
              label="Papel"
              value={role}
              onChange={(e) => setRole(e.currentTarget.value)}
            />
            <Textarea
              label="Personalidade"
              description="Como ele fala e decide. Vira a alma do bot."
              autosize
              minRows={2}
              value={persona}
              onChange={(e) => setPersona(e.currentTarget.value)}
            />
            <Textarea
              className="bt-make-wide"
              label="Instruções"
              description="Como ele trabalha: os passos, o que conferir, quando parar. Fica separado da personalidade."
              autosize
              minRows={2}
              value={rules}
              onChange={(e) => setRules(e.currentTarget.value)}
            />
            <Select
              label="Modelo"
              description="A lista vem do workspace."
              data={MODELS}
              value={model}
              allowDeselect={false}
              onChange={(v) => v && setModel(v)}
            />
          </div>
        </Panel>

        <Panel title="O que ele pode">
          <p className="bt-make-note dd-muted">
            Cada ferramenta tem um efeito, e você diz o que o bot faz com ela. Começa no mais
            apertado: ler ele faz sozinho; o que escreve ou sai do workspace, pergunta antes.
          </p>
          <ul className="bt-caps">
            {CAPS.map((c) => (
              <li key={c.id} data-soon={c.soon || undefined}>
                <span>
                  <b>{c.group}</b>
                  <small>{c.label}</small>
                </span>
                <Status tone={c.soon ? "neutral" : EFFECT[c.effect].tone}>
                  {c.soon ? "Em breve" : EFFECT[c.effect].label}
                </Status>
                <SegmentedControl
                  size="xs"
                  aria-label={`${c.group}: ${c.label}`}
                  disabled={c.soon}
                  data={RULES}
                  value={caps[c.id]}
                  onChange={(v) => setCaps({ ...caps, [c.id]: v as Rule })}
                />
              </li>
            ))}
            <li data-locked>
              <span>
                <b>Memória</b>
                <small>Criar uma regra, que passa a entrar em toda rodada</small>
              </span>
              <Status tone="info">Escreve</Status>
              <span className="bt-cap-lock">
                <LockSimple size={13} /> Pergunta sempre
              </span>
            </li>
          </ul>
        </Panel>

        <Panel title="Limites">
          <div className="bt-make-fields">
            <NumberInput
              label="Teto por dia"
              description="Em créditos, somando todos os cards."
              min={0}
              step={50}
              value={perDay}
              onChange={setPerDay}
            />
            <NumberInput
              label="Teto por card"
              description="Bateu no teto, o card fica parado e espera uma pessoa."
              min={0}
              step={10}
              value={perCard}
              onChange={setPerCard}
            />
          </div>
          <Opt label="Volume de avisos">
            <SegmentedControl
              value={volume}
              onChange={setVolume}
              data={[
                { value: "quieto", label: "Quieto" },
                { value: "normal", label: "Normal" },
                { value: "falante", label: "Falante" },
              ]}
            />
            <span className="bt-make-volume dd-muted">{VOLUME[volume]}</span>
          </Opt>
        </Panel>

        <Panel title="Sabe fazer">
          <p className="bt-make-note dd-muted">
            As skills são receitas de trabalho. Entram sob demanda: o bot carrega a que o card pede.
          </p>
          <Chip.Group multiple value={skills} onChange={setSkills}>
            <div className="bt-make-skills">
              {SKILLS.map((s) => (
                <Chip key={s.id} value={s.id} size="sm" title={s.text}>
                  {s.name}
                </Chip>
              ))}
            </div>
          </Chip.Group>
        </Panel>

        <div className="bt-make-actions">
          <span className="dd-muted">Dá para trocar o rosto e o resto depois.</span>
          <Button onClick={() => onCreate({ ...bot, id: `feito-${Date.now()}` })}>
            Criar o bot
          </Button>
        </div>
      </div>
    </div>
  );
}
