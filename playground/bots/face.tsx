import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import {
  BRAND,
  DUDOO_MOODS,
  dudooExpression,
  useDuDooMotion,
  type DuDooExpression,
  type DuDooEye,
  type DuDooMood,
} from "@deckdoo/design";
import type { Bot } from "./data.js";
import { BOT_SHAPES, type BotShape } from "./shapes.js";

/**
 * O rosto de um bot: o objeto do papel dele com os olhos do DuDoo, num círculo na cor do bot (o
 * círculo é de quem fala, como o avatar do DuDoo; o quadrado é do app). Só os olhos mexem, com o
 * vocabulário e o motor do DuDoo (`DUDOO_MOODS`, `useDuDooMotion`): o corpo não estica nem quica.
 *
 * Duas tintas, como o mascote e o ícone de app: na cor clara o corpo é cheio, o olho é furo e a
 * pupila é tinta; na escura vale o desenho inverso (contorno, branco do olho pintado, pupila
 * furada). A pupila nunca fica branca.
 *
 * Parado (`live` desligado), é o desenho do `mood`. Vivo, pisca e tem a vida própria do mood; com
 * `attend` (o ponteiro está no card, na raia ou na linha dele), faz o gesto dele e segue o
 * ponteiro com o olhar. "Um rosto vivo por vez": quem liga o `live` é quem tem a atenção.
 */

const TILE = 100;
const GLYPH = 58;
const OUTLINE = 2.4;
const MAX_SHUT = 0.9;
const CLOSED = 0.7;

/** A tinta sobre a cor: marinho nas claras, papel nas escuras (a conta do `SuiteAppIcon`). */
function inkOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return BRAND.ink;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1]!.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
  return lum > 0.3 ? BRAND.ink : BRAND.paper;
}

function eyeGeometry(cx: number, cy: number, r0: number, eye: DuDooEye, ex: DuDooExpression) {
  const r = r0 * eye.size;
  const shut = eye.top + eye.bottom;
  const scale = shut > MAX_SHUT ? MAX_SHUT / shut : 1;
  const pr = r0 * 0.42 * ex.pupil;
  const travel = Math.max(0, r - pr - r0 * 0.1);
  let [lx, ly] = eye.look ?? ex.look;
  const len = Math.hypot(lx, ly);
  if (len > 1) {
    lx /= len;
    ly /= len;
  }
  const closed = eye.arc !== undefined;
  const w = r * 0.78;
  const lift = (eye.arc ?? 0) * r * 0.5;
  return {
    cx,
    cy,
    r,
    tilt: eye.tilt,
    topY: cy - r + eye.top * scale * 2 * r,
    bottomY: cy + r - eye.bottom * scale * 2 * r,
    px: cx + lx * travel,
    py: cy + ly * travel,
    pr,
    pupil: !closed && shut < CLOSED,
    closed,
    arc: `M${cx - w},${cy + lift * 0.5}Q${cx},${cy - lift * 1.5} ${cx + w},${cy + lift * 0.5}`,
    stroke: r0 * 0.31 * eye.size,
  };
}

function Glyph({
  shape,
  ex,
  ink,
  inverse,
  id,
}: {
  shape: BotShape;
  ex: DuDooExpression;
  ink: string;
  inverse: boolean;
  id: string;
}) {
  const eyes = (["left", "right"] as const).map((side, i) => ({
    side,
    g: eyeGeometry(shape.eyes[i]!, shape.y, shape.r, ex[side], ex),
  }));
  /** O que fica de olho aberto: entre as duas pálpebras. */
  const lids = (side: string, child: ReactNode) => (
    <g key={side} clipPath={`url(#${id}-${side}-top)`}>
      <g clipPath={`url(#${id}-${side}-bottom)`}>{child}</g>
    </g>
  );
  return (
    <>
      <defs>
        {eyes.map(({ side, g }) => (
          <g key={side}>
            <clipPath id={`${id}-${side}-top`}>
              <rect
                x={g.cx - 14}
                y={g.topY}
                width={28}
                height={28}
                transform={`rotate(${g.tilt} ${g.cx} ${g.topY})`}
              />
            </clipPath>
            <clipPath id={`${id}-${side}-bottom`}>
              <rect x={g.cx - 14} y={g.bottomY - 28} width={28} height={28} />
            </clipPath>
            <clipPath id={`${id}-${side}-ball`}>
              <circle cx={g.cx} cy={g.cy} r={g.r} />
            </clipPath>
          </g>
        ))}
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          {inverse
            ? // Na tinta clara, só a pupila sai (do branco do olho).
              eyes.map(
                ({ side, g }) =>
                  g.pupil && <circle key={side} cx={g.px} cy={g.py} r={g.pr} fill="#000" />,
              )
            : // Na escura, saem do corpo o olho (ou o corte do olho fechado) e os furos.
              eyes.map(({ side, g }) =>
                g.closed ? (
                  <path
                    key={side}
                    d={g.arc}
                    fill="none"
                    stroke="#000"
                    strokeWidth={g.stroke}
                    strokeLinecap="round"
                  />
                ) : (
                  lids(side, <circle cx={g.cx} cy={g.cy} r={g.r} fill="#000" />)
                ),
              )}
          {!inverse &&
            shape.pieces.map((p, i) =>
              p.kind === "hole" ? <path key={i} d={p.d} fill="#000" /> : null,
            )}
        </mask>
      </defs>

      <g
        mask={inverse ? undefined : `url(#${id}-m)`}
        fill={ink}
        stroke={ink}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {shape.pieces.map((p, i) => {
          if (p.kind === "body")
            return inverse ? (
              <path key={i} d={p.d} transform={p.t} fill="none" strokeWidth={OUTLINE} />
            ) : (
              <path key={i} d={p.d} transform={p.t} stroke="none" />
            );
          if (p.kind === "line") return <path key={i} d={p.d} fill="none" strokeWidth={p.w} />;
          return inverse ? <path key={i} d={p.d} stroke="none" /> : null;
        })}
      </g>

      {inverse ? (
        <g mask={`url(#${id}-m)`}>
          {eyes.map(({ side, g }) =>
            g.closed ? (
              <path
                key={side}
                d={g.arc}
                fill="none"
                stroke={ink}
                strokeWidth={g.stroke}
                strokeLinecap="round"
              />
            ) : (
              lids(side, <circle cx={g.cx} cy={g.cy} r={g.r} fill={ink} />)
            ),
          )}
        </g>
      ) : (
        eyes.map(
          ({ side, g }) =>
            g.pupil &&
            lids(
              side,
              <g clipPath={`url(#${id}-${side}-ball)`}>
                <circle cx={g.px} cy={g.py} r={g.pr} fill={ink} />
              </g>,
            ),
        )
      )}
    </>
  );
}

interface FaceProps {
  bot: Bot;
  size?: number;
  /** Uma expressão do vocabulário do DuDoo ou uma sob medida. */
  mood?: DuDooMood | DuDooExpression;
  /** Sem rótulo, o rosto é enfeite (o nome do bot está ao lado). */
  label?: string;
  className?: string;
}

const resolve = (m: DuDooMood | DuDooExpression) => (typeof m === "string" ? DUDOO_MOODS[m] : m);

function Tile({
  bot,
  size = 40,
  ex,
  label,
  className,
  boxRef,
}: Omit<FaceProps, "mood"> & { ex: DuDooExpression; boxRef?: Ref<HTMLSpanElement> }) {
  const id = useId().replace(/[^\w-]/g, "");
  const ink = inkOn(bot.color);
  const k = GLYPH / 24;
  const off = (TILE - GLYPH) / 2;
  return (
    <span
      ref={boxRef}
      className={className ? `bt-face ${className}` : "bt-face"}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ width: size, height: size } as CSSProperties}
    >
      <svg viewBox={`0 0 ${TILE} ${TILE}`} width={size} height={size}>
        <circle cx={TILE / 2} cy={TILE / 2} r={TILE / 2} fill={bot.color} />
        <g transform={`translate(${off} ${off}) scale(${k})`}>
          <Glyph
            shape={BOT_SHAPES[bot.shape]}
            ex={ex}
            ink={ink}
            inverse={ink !== BRAND.ink}
            id={`bt${id}`}
          />
        </g>
      </svg>
    </span>
  );
}

function LiveFace({ bot, mood = "neutro", attend, ...rest }: FaceProps & { attend: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const [look, setLook] = useState<[number, number] | null>(null);
  const [greeting, setGreeting] = useState(false);

  useEffect(() => {
    if (!attend) {
      setLook(null);
      setGreeting(false);
      return;
    }
    // Chegou a atenção: o gesto dele primeiro, depois o olhar acompanha o ponteiro.
    setGreeting(true);
    const timer = window.setTimeout(() => setGreeting(false), 750);
    let last = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / (r.width * 1.1));
      setLook([Math.round((dx / d) * k * 10) / 10, Math.round((dy / d) * k * 10) / 10]);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
    };
  }, [attend]);

  const target: DuDooMood | DuDooExpression = !attend
    ? mood
    : greeting
      ? bot.greet
      : look
        ? dudooExpression({ look })
        : mood;
  const ex = useDuDooMotion(target);
  return <Tile bot={bot} ex={ex} boxRef={box} {...rest} />;
}

export function BotFace({
  live = false,
  attend = false,
  ...props
}: FaceProps & {
  /** Vivo: pisca e tem a vida do mood. */
  live?: boolean;
  /** O ponteiro está com ele: faz o gesto e segue o ponteiro com o olhar. */
  attend?: boolean;
}) {
  if (live || attend) return <LiveFace {...props} attend={attend} />;
  return <Tile {...props} ex={resolve(props.mood ?? "neutro")} />;
}

/** Os rostos de um grupo, sobrepostos (os bots de um deck). */
export function BotStack({
  bots,
  size = 22,
  max = 4,
}: {
  bots: Bot[];
  size?: number;
  max?: number;
}) {
  return (
    <span className="bt-stack">
      {bots.slice(0, max).map((b) => (
        <BotFace key={b.id} bot={b} size={size} />
      ))}
      {bots.length > max && <span className="bt-stack-more dd-num">+{bots.length - max}</span>}
    </span>
  );
}

/** Liga o `attend` do rosto enquanto o ponteiro está no contêiner. */
export function useAttend() {
  const [attend, setAttend] = useState(false);
  return {
    attend,
    bind: {
      onPointerEnter: () => setAttend(true),
      onPointerLeave: () => setAttend(false),
    },
  };
}
