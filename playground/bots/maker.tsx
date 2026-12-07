import { useState, type ReactNode } from "react";
import { Button, Chip, Select, TextInput, Textarea } from "@mantine/core";
import { DiceFive } from "@phosphor-icons/react";
import { BRAND, DUDOO_MOODS, Panel, type DuDooMood } from "@deckdoo/design";
import type { Bot } from "./data.js";
import { BotFace, useAttend } from "./face.js";
import { GEO_SHAPES, type BotShapeName } from "./shapes.js";

/*
 * O gerador de DuDoos: quem cria um bot escolhe a forma, o olhar e a cor, ou sorteia. O rosto é
 * sempre da família (os olhos do DuDoo, e só eles mexem); o resto é o cadastro de um agente:
 * nome, papel, personalidade, modelo e ferramentas. Os oito bots que vêm prontos têm o objeto do
 * papel deles; os criados aqui usam geometria simples, e quem dá o papel é o nome.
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

const MODELS = [
  { value: "capaz", label: "Fable 5.2 · o mais capaz" },
  { value: "equilibrado", label: "Sonnet 5.5 · equilibrado" },
  { value: "rapido", label: "Haiku 5.5 · rápido e barato" },
];

const TOOLS = [
  "Navegador",
  "Slides",
  "Registros",
  "Planilhas",
  "E-mail",
  "WhatsApp",
  "Anúncios",
  "Agenda",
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
  const [model, setModel] = useState("equilibrado");
  const [tools, setTools] = useState<string[]>(["Navegador", "Planilhas"]);
  const { attend, bind } = useAttend();
  const bot: Bot = {
    id: "novo",
    name: name.trim() || "Sem nome",
    role: role.trim() || "Sem papel",
    greet: look.rest === "piscada" ? "empolgado" : "piscada",
    ...look,
  };
  return (
    <div className="bt-make">
      <Panel className="bt-make-preview" {...bind}>
        <BotFace bot={bot} size={176} mood={look.rest} live attend={attend} label={bot.name} />
        <b>{bot.name}</b>
        <span className="dd-muted">{bot.role}</span>
        <ul className="bt-art-chips">
          {tools.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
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
        </div>
      </Panel>

      <div className="bt-make-form">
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
            <Select
              label="Modelo"
              data={MODELS}
              value={model}
              allowDeselect={false}
              onChange={(v) => v && setModel(v)}
            />
          </div>
          <Opt label="Ferramentas">
            <Chip.Group multiple value={tools} onChange={setTools}>
              {TOOLS.map((t) => (
                <Chip key={t} value={t} size="sm">
                  {t}
                </Chip>
              ))}
            </Chip.Group>
          </Opt>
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
