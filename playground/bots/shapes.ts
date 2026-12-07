import { roundedRectPath as rr } from "@deckdoo/design";

/*
 * O desenho de cada bot: o objeto do papel dele com os olhos do DuDoo, num quadro de 24 × 24. É
 * a regra do ícone de cada app (`docs/marca.md`, "O ícone de cada app") levada para os bots: o
 * olho tem cerca de 1/5 da largura do corpo, o da direita passa da borda, nada ao lado dos olhos
 * (vira orelha) nem embaixo deles (vira boca). O que acompanha o objeto fica em cima ou é o
 * próprio contorno.
 */

export type BotPiece =
  /** Corpo: cheio na tinta escura, contorno na clara. `t` é um `transform` do desenho. */
  | { kind: "body"; d: string; t?: string }
  /** Traço (o cabo da lupa, a flecha do alvo): igual nas duas. */
  | { kind: "line"; d: string; w: number }
  /** Furo cheio (a perfuração do filme): furo na escura, cheio na clara. */
  | { kind: "hole"; d: string };

export interface BotShape {
  pieces: BotPiece[];
  /** Os centros dos olhos em x, a altura e o raio. */
  eyes: [number, number];
  y: number;
  r: number;
}

/** O D do mascote (`deckdoo-mark.svg`, 114,4 × 125,3), posto no quadro de 24 pelo `t`. */
const D =
  "M20.95,0H49.94C62.04,0,73,2.72,82.81,8.17C92.62,13.62,100.33,21.12,105.96,30.69C111.59,40.25,114.4,50.91,114.4,62.65C114.4,74.39,111.59,85.05,105.96,94.61C100.33,104.18,92.62,111.68,82.81,117.13C73,122.58,62.04,125.3,49.94,125.3H20.95C9.38,125.3,0,115.92,0,104.35V20.95C0,9.38,9.38,0,20.95,0Z";
const DK = 24 / 125.3;
const DX = (24 - 114.4 * DK) / 2;

const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** O selo: um círculo de borda ondulada, com `lobes` gomos. */
function seal(cx: number, cy: number, r: number, wave: number, lobes: number): string {
  const n = lobes * 12;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r + wave * Math.cos(a * lobes);
    return `${(cx + k * Math.cos(a)).toFixed(2)} ${(cy + k * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join("L")}z`;
}

/** Um polígono de cantos arredondados (o canto vira uma curva de raio `r` ao longo das arestas). */
function poly(pts: [number, number][], r: number): string {
  const n = pts.length;
  const f = (p: number[]) => `${p[0]!.toFixed(2)} ${p[1]!.toFixed(2)}`;
  const toward = (p: [number, number], q: [number, number]) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [p[0] + ((q[0] - p[0]) * r) / d, p[1] + ((q[1] - p[1]) * r) / d];
  };
  return `${pts
    .map((p, i) => {
      const before = toward(p, pts[(i + n - 1) % n]!);
      const after = toward(p, pts[(i + 1) % n]!);
      return `${i === 0 ? "M" : "L"}${f(before)}Q${f(p)} ${f(after)}`;
    })
    .join("")}z`;
}

/** Os vértices de um polígono regular de `n` lados, com a ponta para cima. */
const ngon = (cx: number, cy: number, radius: number, n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((-90 + (i * 360) / n) * Math.PI) / 180;
    return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
  });

export const BOT_SHAPES = {
  /** O DuDoo: o próprio D. */
  dudoo: {
    pieces: [{ kind: "body", d: D, t: `translate(${DX.toFixed(3)} 0) scale(${DK.toFixed(5)})` }],
    eyes: [42.45 * DK + DX, 98.56 * DK + DX],
    y: 42.97 * DK,
    r: 24.3 * DK,
  },
  /** Pesquisa: a lupa. O cabo sai de baixo da lente, para fora, longe dos olhos. */
  lupa: {
    pieces: [
      { kind: "body", d: circle(10.6, 10.6, 10.1) },
      { kind: "line", d: "M18.9 18.9L22.2 22.2", w: 3 },
    ],
    eyes: [7.4, 17.3],
    y: 10,
    r: 3.8,
  },
  /** Texto: a página, com o canto dobrado em cima. */
  pagina: {
    pieces: [
      {
        kind: "body",
        d: "M9.5 0.5H18a3 3 0 0 1 3 3V20.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7z",
      },
    ],
    eyes: [9.4, 18.6],
    y: 11.6,
    r: 3.7,
  },
  /** Social e vídeo: o quadro de filme, com a perfuração em cima. */
  filme: {
    pieces: [
      { kind: "body", d: rr(0.5, 3, 23, 18.5, 3.4) },
      { kind: "hole", d: rr(3.4, 5.2, 2.6, 2, 0.6) },
      { kind: "hole", d: rr(8.3, 5.2, 2.6, 2, 0.6) },
      { kind: "hole", d: rr(13.2, 5.2, 2.6, 2, 0.6) },
      { kind: "hole", d: rr(18.1, 5.2, 2.6, 2, 0.6) },
    ],
    eyes: [8.8, 19.4],
    y: 14.6,
    r: 4.1,
  },
  /** Tráfego pago: o alvo, com a flecha chegando por cima. */
  alvo: {
    pieces: [
      { kind: "body", d: circle(11, 13, 10.5) },
      { kind: "line", d: "M17.6 6.4L22.4 1.6M19.4 1.6h3v3", w: 2.2 },
    ],
    eyes: [8.1, 18],
    y: 13.4,
    r: 3.8,
  },
  /** Dados: as barras do gráfico, numa peça só. */
  barras: {
    pieces: [
      {
        kind: "body",
        d: "M0.5 11.6a2.5 2.5 0 0 1 2.5-2.5h5V7a2.5 2.5 0 0 1 2.5-2.5h5V3A2.5 2.5 0 0 1 18 0.5h2.5A2.5 2.5 0 0 1 23 3v18a2.5 2.5 0 0 1-2.5 2.5H3A2.5 2.5 0 0 1 0.5 21z",
      },
    ],
    eyes: [8.6, 19.2],
    y: 15.8,
    r: 3.9,
  },
  /** Marca e revisão: o selo de conferido. */
  selo: {
    pieces: [{ kind: "body", d: seal(12, 12, 10.7, 0.85, 10) }],
    eyes: [8.5, 18.6],
    y: 11.4,
    r: 3.8,
  },
  /** Atendimento: o crachá, com a presilha em cima. */
  cracha: {
    pieces: [
      { kind: "body", d: rr(1, 5, 22, 18.5, 3.4) },
      { kind: "line", d: "M8.5 2.3h7", w: 2.6 },
    ],
    eyes: [9, 19.4],
    y: 13.8,
    r: 4.1,
  },

  /*
   * As formas do gerador: geometria simples, para o bot que a pessoa cria. A mesma regra dos
   * olhos (o da direita encosta na borda), sem objeto: quem dá o papel é o nome.
   */
  circulo: { pieces: [{ kind: "body", d: circle(12, 12, 11.2) }], eyes: [9, 19], y: 11.4, r: 3.9 },
  quadrado: {
    pieces: [{ kind: "body", d: rr(1, 1, 22, 22, 6.5) }],
    eyes: [9.2, 19.4],
    y: 11.4,
    r: 4,
  },
  pilula: {
    pieces: [{ kind: "body", d: rr(0.5, 5, 23, 14, 7) }],
    eyes: [9.2, 18.6],
    y: 12,
    r: 3.6,
  },
  domo: {
    pieces: [
      {
        kind: "body",
        d: "M1 17.5a11 11 0 0 1 22 0v2a2.5 2.5 0 0 1-2.5 2.5h-17a2.5 2.5 0 0 1-2.5-2.5z",
      },
    ],
    eyes: [8.8, 18.6],
    y: 15.2,
    r: 3.7,
  },
  triangulo: {
    pieces: [
      {
        kind: "body",
        d: poly(
          [
            [12, 1.2],
            [23.3, 21.8],
            [0.7, 21.8],
          ],
          3.6,
        ),
      },
    ],
    eyes: [8.6, 16.6],
    y: 15.8,
    r: 3.3,
  },
  losango: {
    pieces: [
      {
        kind: "body",
        d: poly(
          [
            [12, 0.6],
            [23.4, 12],
            [12, 23.4],
            [0.6, 12],
          ],
          3.8,
        ),
      },
    ],
    eyes: [8.4, 17.6],
    y: 12,
    r: 3.6,
  },
  pentagono: {
    pieces: [{ kind: "body", d: poly(ngon(12, 12.7, 12, 5), 3) }],
    eyes: [8.8, 18.6],
    y: 12.2,
    r: 3.8,
  },
  hexagono: {
    pieces: [{ kind: "body", d: poly(ngon(12, 12, 11.8, 6), 3) }],
    eyes: [8.6, 18.4],
    y: 11.6,
    r: 3.8,
  },
  escudo: {
    pieces: [
      {
        kind: "body",
        d: "M12 1.2l9.5 3.3v7.4c0 5.6-4 9.3-9.5 11-5.5-1.7-9.5-5.4-9.5-11V4.5z",
      },
    ],
    eyes: [8.6, 17.9],
    y: 10.6,
    r: 3.6,
  },
  gota: {
    pieces: [
      {
        kind: "body",
        d: "M12 1C12 1 20.5 8.5 20.5 14.5a8.5 8.5 0 0 1-17 0C3.5 8.5 12 1 12 1z",
      },
    ],
    eyes: [8.6, 16.8],
    y: 14.6,
    r: 3.4,
  },
  flor: {
    pieces: [{ kind: "body", d: seal(12, 12, 9.8, 1.5, 6) }],
    eyes: [8.6, 18],
    y: 11.6,
    r: 3.7,
  },
  nuvem: {
    pieces: [
      {
        kind: "body",
        d: "M6.5 20.5A5 5 0 0 1 5.4 10.6A6.5 6.5 0 0 1 17.6 9A5.8 5.8 0 0 1 17.8 20.5z",
      },
    ],
    eyes: [9, 17.8],
    y: 14.4,
    r: 3.5,
  },
  fantasma: {
    pieces: [
      {
        kind: "body",
        d: "M3 12a9 9 0 0 1 18 0v10.2l-3-2.4-3 2.4-3-2.4-3 2.4-3-2.4-3 2.4z",
      },
    ],
    eyes: [8.8, 17.8],
    y: 11.6,
    r: 3.6,
  },
} satisfies Record<string, BotShape>;

export type BotShapeName = keyof typeof BOT_SHAPES;

/** As formas que o gerador oferece, com o nome de cada uma. */
export const GEO_SHAPES: { name: BotShapeName; label: string }[] = [
  { name: "circulo", label: "Círculo" },
  { name: "quadrado", label: "Quadrado" },
  { name: "pilula", label: "Pílula" },
  { name: "domo", label: "Domo" },
  { name: "triangulo", label: "Triângulo" },
  { name: "losango", label: "Losango" },
  { name: "pentagono", label: "Pentágono" },
  { name: "hexagono", label: "Hexágono" },
  { name: "escudo", label: "Escudo" },
  { name: "gota", label: "Gota" },
  { name: "flor", label: "Flor" },
  { name: "nuvem", label: "Nuvem" },
  { name: "fantasma", label: "Fantasma" },
  { name: "dudoo", label: "O D do DuDoo" },
];
