/** A Koyaka color word, or any CSS color such as "#f80" or "oklch(0.7 0.2 40)". */
export type ChartColor =
    | "primary"
    | "secondary"
    | "accent"
    | "neutral"
    | "info"
    | "success"
    | "warning"
    | "error"
    | (string & {});

export interface ChartSeries {
    name: string;
    data: number[];
    /**
     * One color for the series, or a list with one color for each bar.
     * Defaults to the next color in the palette.
     */
    color?: ChartColor | ChartColor[];
}

export type BarSide = "top" | "right" | "bottom" | "left" | "none";

export interface LayoutSeries {
    data: number[];
    /** Position in the full series list, so colors stay with their series. */
    index: number;
}

export interface LayoutOptions {
    labels: string[];
    /** Only the visible series. */
    series: LayoutSeries[];
    orientation: "vertical" | "horizontal";
    mode: "grouped" | "stacked";
    width: number;
    height: number;
    barRadius: number;
    gap: number;
    barGap: number;
    maxBarSize: number;
    grid: boolean;
    showValues: boolean;
    format: (value: number) => string;
    min?: number;
    max?: number;
}

export interface TextSpot {
    text: string;
    x: number;
    y: number;
    anchor: "start" | "middle" | "end";
    dy: string | undefined;
}

export interface BarShape {
    key: string;
    categoryIndex: number;
    d: string;
    seriesIndex: number;
    negative: boolean;
    delay: number;
    valueLabel: TextSpot | null;
}

export interface BarCategory {
    index: number;
    label: string;
    bars: BarShape[];
    area: { x: number; y: number; width: number; height: number };
    anchor: { x: number; y: number };
}

export interface BarLayout {
    width: number;
    height: number;
    horizontal: boolean;
    plot: { x0: number; x1: number; y0: number; y1: number };
    ticks: {
        value: number;
        label: string;
        pos: number;
        zero: boolean;
        line: boolean;
    }[];
    categoryLabels: TextSpot[];
    categories: BarCategory[];
}

const COLOR_WORDS: string[] = [
    "primary",
    "secondary",
    "accent",
    "neutral",
    "info",
    "success",
    "warning",
    "error",
];

// the colors a series takes when it has none of its own (neutral is skipped)
export const PALETTE: string[] = COLOR_WORDS.filter(
    (color) => color !== "neutral",
);

/** Approximate width of one character of 12px text. */
const CHAR_WIDTH = 6.6;

const compact = new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
});

const full = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

/** Short numbers for axes: 1.2K, 3M. */
export const formatCompact = (value: number): string => compact.format(value);

/** Whole numbers with separators, for tooltips: 12,345. */
export const formatFull = (value: number): string => full.format(value);

/**
 * A color word becomes a class (the stylesheet sets --chart-color from it).
 * Any other CSS color becomes the --chart-color variable itself.
 *
 * `color` is one color for the whole series, or a list with one color for
 * each category. Without a category (the legend) the first color is used. A
 * category the list does not reach gets the series' palette color.
 */
export function seriesColor(
    color: string | string[] | undefined,
    index: number,
    category?: number,
): {
    word: string | null;
    css: string | null;
    gradient: ParsedGradient | null;
} {
    const picked = Array.isArray(color) ? color[category ?? 0] : color;
    const value = picked ?? PALETTE[index % PALETTE.length]!;
    if (COLOR_WORDS.includes(value))
        return { word: value, css: null, gradient: null };

    return { word: null, css: value, gradient: parseGradient(value) };
}

// A bar is an SVG shape, and SVG cannot paint with a CSS gradient. So a color
// such as "linear-gradient(var(--primary), var(--secondary))" is read here and
// drawn as an SVG gradient with the same angle and stops.

function splitTop(text: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let current = "";

    for (const char of text) {
        if (char === "(") depth++;
        if (char === ")") depth--;

        if (char === "," && depth === 0) {
            parts.push(current.trim());
            current = "";
        } else {
            current += char;
        }
    }

    if (current.trim()) parts.push(current.trim());
    return parts;
}

const DIRECTIONS: Record<string, number> = {
    "to top": 0,
    "to top right": 45,
    "to right top": 45,
    "to right": 90,
    "to bottom right": 135,
    "to right bottom": 135,
    "to bottom": 180,
    "to bottom left": 225,
    "to left bottom": 225,
    "to left": 270,
    "to top left": 315,
    "to left top": 315,
};

const UNITS: Record<string, number> = {
    deg: 1,
    grad: 0.9,
    rad: 180 / Math.PI,
    turn: 360,
};

const round = (n: number): number => Math.round(n * 10000) / 10000;

export interface ParsedGradient {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    stops: { color: string; offset: number }[];
}

/** Reads a CSS linear-gradient(). Returns null for anything else. */
export function parseGradient(css: string): ParsedGradient | null {
    const match = /^\s*linear-gradient\(([\s\S]*)\)\s*$/i.exec(css);
    if (!match) return null;

    const parts = splitTop(match[1]);
    if (parts.length < 2) return null;

    // the first part may be a direction, an angle or "in oklch"
    let angle = 180;
    const head = parts[0].replace(/\s*\bin\s+[\w-]+(\s+[\w-]+)?$/i, "").trim();
    const asAngle = /^(-?\d*\.?\d+)(deg|grad|rad|turn)$/i.exec(head);

    if (head === "") {
        parts.shift();
    } else if (DIRECTIONS[head.toLowerCase()] !== undefined) {
        angle = DIRECTIONS[head.toLowerCase()]!;
        parts.shift();
    } else if (asAngle) {
        angle = parseFloat(asAngle[1]!) * UNITS[asAngle[2]!.toLowerCase()]!;
        parts.shift();
    }

    if (parts.length < 2) return null;

    // the color stops, with positions filled in where they were left out
    const stops: { color: string; offset: number | null }[] = parts.map(
        (part) => {
            const withPosition = /^([\s\S]*?)\s+(-?\d*\.?\d+)%$/.exec(part);
            return withPosition
                ? {
                      color: withPosition[1]!,
                      offset: parseFloat(withPosition[2]!) / 100,
                  }
                : { color: part, offset: null };
        },
    );

    const last = stops.length - 1;
    if (stops[0]!.offset === null) stops[0]!.offset = 0;
    if (stops[last]!.offset === null) stops[last]!.offset = 1;

    for (let i = 1; i < last; i++) {
        if (stops[i]!.offset !== null) continue;

        let next = i + 1;
        while (stops[next]!.offset === null) next++;

        const from = stops[i - 1]!.offset!;
        const to = stops[next]!.offset!;
        const steps = next - (i - 1);

        for (let j = i; j < next; j++) {
            stops[j]!.offset = from + ((to - from) * (j - (i - 1))) / steps;
        }
    }

    // CSS 0deg points up and turns clockwise
    const rad = (angle * Math.PI) / 180;
    const dx = Math.sin(rad) / 2;
    const dy = -Math.cos(rad) / 2;

    return {
        x1: round(0.5 - dx),
        y1: round(0.5 - dy),
        x2: round(0.5 + dx),
        y2: round(0.5 + dy),
        stops: stops.map((s) => ({
            color: s.color,
            offset: round(Math.min(1, Math.max(0, s.offset!))),
        })),
    };
}

function niceNumber(range: number, round: boolean): number {
    const exponent = Math.floor(Math.log10(range));
    const fraction = range / 10 ** exponent;
    let nice: number;

    if (round) {
        nice = fraction < 1.5 ? 1 : fraction < 3 ? 2 : fraction < 7 ? 5 : 10;
    } else {
        nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
    }

    return nice * 10 ** exponent;
}

/** Round, even steps that cover min to max, such as 0, 50, 100, 150. */
export function niceTicks(min: number, max: number, count = 5): number[] {
    if (min === max) {
        if (min === 0) return [0, 1];
        const pad = Math.abs(min) * 0.1;
        min -= pad;
        max += pad;
    }

    const range = niceNumber(max - min, false);
    const step = niceNumber(range / (count - 1), true);
    const start = Math.floor(min / step) * step;
    const end = Math.ceil(max / step) * step;

    const ticks: number[] = [];
    for (let value = start; value <= end + step / 2; value += step) {
        ticks.push(Number(value.toFixed(10)));
    }

    return ticks;
}

/** A rectangle with one end rounded, so stacked bars join cleanly. */
export function barPath(
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
    side: BarSide,
): string {
    if (w <= 0 || h <= 0) return "";

    const x2 = x + w;
    const y2 = y + h;
    const vertical = side === "top" || side === "bottom";
    const r =
        side === "none"
            ? 0
            : Math.max(
                  0,
                  Math.min(radius, (vertical ? w : h) / 2, vertical ? h : w),
              );

    switch (side) {
        case "top":
            return `M${x},${y2}V${y + r}Q${x},${y} ${x + r},${y}H${x2 - r}Q${x2},${y} ${x2},${y + r}V${y2}Z`;
        case "bottom":
            return `M${x},${y}V${y2 - r}Q${x},${y2} ${x + r},${y2}H${x2 - r}Q${x2},${y2} ${x2},${y2 - r}V${y}Z`;
        case "right":
            return `M${x},${y}H${x2 - r}Q${x2},${y} ${x2},${y + r}V${y2 - r}Q${x2},${y2} ${x2 - r},${y2}H${x}Z`;
        case "left":
            return `M${x2},${y}H${x + r}Q${x},${y} ${x},${y + r}V${y2 - r}Q${x},${y2} ${x + r},${y2}H${x2}Z`;
        default:
            return `M${x},${y}H${x2}V${y2}H${x}Z`;
    }
}

/**
 * Everything needed to draw a bar chart, in pixels. The Solid component and the
 * vanilla script both draw from this, so they always look the same.
 */
export function computeBarLayout(o: LayoutOptions): BarLayout {
    const { labels, series, width, height, format } = o;
    const horizontal = o.orientation === "horizontal";
    const stacked = o.mode === "stacked";
    const count = labels.length;

    // the value range
    let low = 0;
    let high = 0;

    for (let c = 0; c < count; c++) {
        let positive = 0;
        let negative = 0;

        for (const item of series) {
            const value = item.data[c] ?? 0;

            if (stacked) {
                if (value >= 0) positive += value;
                else negative += value;
            } else {
                high = Math.max(high, value);
                low = Math.min(low, value);
            }
        }

        if (stacked) {
            high = Math.max(high, positive);
            low = Math.min(low, negative);
        }
    }

    if (o.max !== undefined) high = Math.max(high, o.max);
    if (o.min !== undefined) low = Math.min(low, o.min);

    const tickValues = niceTicks(
        low,
        high,
        horizontal ? 5 : Math.max(3, Math.round(height / 60)),
    );
    const domainMin = tickValues[0]!;
    const domainMax = tickValues[tickValues.length - 1]!;
    const span = domainMax - domainMin;

    // room for the text on the axes
    const tickWidth =
        Math.max(...tickValues.map((t) => format(t).length)) * CHAR_WIDTH;
    const labelWidth = Math.max(0, ...labels.map((l) => l.length)) * CHAR_WIDTH;

    const margin = horizontal
        ? {
              top: 8,
              right: 24,
              bottom: 26,
              left: Math.min(labelWidth, width * 0.35) + 14,
          }
        : {
              top: o.showValues ? 22 : 10,
              right: 12,
              bottom: 30,
              left: tickWidth + 14,
          };

    const x0 = margin.left;
    const x1 = width - margin.right;
    const y0 = margin.top;
    const y1 = height - margin.bottom;

    const scale = (value: number): number =>
        horizontal
            ? x0 + ((value - domainMin) / span) * (x1 - x0)
            : y1 - ((value - domainMin) / span) * (y1 - y0);

    // the value axis
    const ticks = tickValues.map((value) => ({
        value,
        label: format(value),
        pos: scale(value),
        zero: value === 0,
        line: o.grid || value === 0,
    }));

    // sizes of one category and one bar
    const band = ((horizontal ? y1 - y0 : x1 - x0) || 1) / Math.max(count, 1);
    const inner = band * (1 - Math.min(0.9, Math.max(0, o.gap)));
    const seriesCount = Math.max(series.length, 1);

    const thickness = stacked
        ? Math.min(o.maxBarSize, inner)
        : Math.min(
              o.maxBarSize,
              (inner - o.barGap * (seriesCount - 1)) / seriesCount,
          );

    const groupSize = stacked
        ? thickness
        : thickness * seriesCount + o.barGap * (seriesCount - 1);

    const offset = (band - groupSize) / 2;

    // category labels, skipping some when they would touch
    const skip = horizontal
        ? 1
        : Math.max(1, Math.ceil((labelWidth + 10) / band));
    const categoryLabels: TextSpot[] = [];

    labels.forEach((text, c) => {
        if (c % skip !== 0) return;
        const center = (horizontal ? y0 : x0) + band * c + band / 2;

        categoryLabels.push(
            horizontal
                ? { text, x: x0 - 8, y: center, anchor: "end", dy: "0.32em" }
                : {
                      text,
                      x: center,
                      y: y1 + 20,
                      anchor: "middle",
                      dy: undefined,
                  },
        );
    });

    // the bars, one category at a time
    const categories: BarCategory[] = labels.map((label, c) => {
        const start = (horizontal ? y0 : x0) + band * c;

        // which bar ends each stack, so only its outer end is rounded
        let lastPositive = -1;
        let lastNegative = -1;
        series.forEach((item, j) => {
            const value = item.data[c] ?? 0;
            if (value > 0) lastPositive = j;
            if (value < 0) lastNegative = j;
        });

        let positive = 0;
        let negative = 0;
        const bars: BarShape[] = [];

        series.forEach((item, j) => {
            const value = item.data[c] ?? 0;
            if (value === 0) return;

            let from = 0;
            let to = value;

            if (stacked) {
                if (value >= 0) {
                    from = positive;
                    positive += value;
                    to = positive;
                } else {
                    from = negative;
                    negative += value;
                    to = negative;
                }
            }

            const a = scale(from);
            const b = scale(to);
            const lead =
                start + offset + (stacked ? 0 : j * (thickness + o.barGap));

            const outer = stacked
                ? value >= 0
                    ? j === lastPositive
                    : j === lastNegative
                : true;
            const side: BarSide = !outer
                ? "none"
                : horizontal
                  ? value >= 0
                      ? "right"
                      : "left"
                  : value >= 0
                    ? "top"
                    : "bottom";

            const d = horizontal
                ? barPath(
                      Math.min(a, b),
                      lead,
                      Math.abs(b - a),
                      thickness,
                      o.barRadius,
                      side,
                  )
                : barPath(
                      lead,
                      Math.min(a, b),
                      thickness,
                      Math.abs(b - a),
                      o.barRadius,
                      side,
                  );

            let valueLabel: TextSpot | null = null;
            if (o.showValues && !stacked) {
                valueLabel = {
                    text: format(value),
                    ...(horizontal
                        ? {
                              x:
                                  value >= 0
                                      ? Math.max(a, b) + 6
                                      : Math.min(a, b) - 6,
                              y: lead + thickness / 2,
                              anchor: value >= 0 ? "start" : "end",
                              dy: "0.32em",
                          }
                        : {
                              x: lead + thickness / 2,
                              y:
                                  value >= 0
                                      ? Math.min(a, b) - 6
                                      : Math.max(a, b) + 14,
                              anchor: "middle",
                              dy: undefined,
                          }),
                };
            }

            bars.push({
                key: `${c}-${item.index}`,
                categoryIndex: c,
                d,
                seriesIndex: item.index,
                negative: value < 0,
                delay: c * 40,
                valueLabel,
            });
        });

        return {
            index: c,
            label,
            bars,
            // the hover area and highlight cover the whole category
            area: horizontal
                ? { x: x0, y: start, width: x1 - x0, height: band }
                : { x: start, y: y0, width: band, height: y1 - y0 },
            // where a tooltip goes when it is opened from the keyboard
            anchor: horizontal
                ? { x: x0 + 20, y: start + band / 2 }
                : { x: start + band / 2, y: y0 + 10 },
        };
    });

    return {
        width,
        height,
        horizontal,
        plot: { x0, x1, y0, y1 },
        ticks,
        categoryLabels,
        categories,
    };
}

// ─── Line chart ───────────────────────────────────────────────────────────────

export type LineCurve = "linear" | "smooth" | "step";

interface Point {
    x: number;
    y: number;
}

export interface LinePoint extends Point {
    categoryIndex: number;
    value: number;
    /** ms, so dots appear as the line reaches them */
    delay: number;
}

export interface LineLayoutOptions {
    labels: string[];
    /** Only the visible series. A null leaves a gap. */
    series: { data: (number | null)[]; index: number }[];
    width: number;
    height: number;
    curve?: LineCurve;
    area?: boolean;
    grid?: boolean;
    format: (value: number) => string;
    min?: number;
    max?: number;
}

export interface LineShape {
    index: number;
    line: string;
    area: string;
    points: LinePoint[];
}

export interface LineLayout {
    width: number;
    height: number;
    plot: { x0: number; x1: number; y0: number; y1: number };
    ticks: {
        value: number;
        pos: number;
        label: string;
        line: boolean;
        zero: boolean;
    }[];
    categoryLabels: TextSpot[];
    categories: {
        index: number;
        label: string;
        area: { x: number; y: number; width: number; height: number };
        anchor: { x: number; y: number };
    }[];
    lines: LineShape[];
}

const fixed = (n: number) => Math.round(n * 100) / 100;

// A smooth curve through the points that never overshoots them (monotone cubic).
function smoothPath(points: Point[]): string | null {
    const n = points.length;
    if (n < 3) return null;

    const dx: number[] = [];
    const slope: number[] = [];

    for (let i = 0; i < n - 1; i++) {
        dx[i] = points[i + 1].x - points[i].x;
        slope[i] = (points[i + 1].y - points[i].y) / dx[i];
    }

    const tangent: number[] = [slope[0]!];

    for (let i = 1; i < n - 1; i++) {
        tangent[i] =
            slope[i - 1] * slope[i] <= 0
                ? 0
                : (3 * (dx[i - 1] + dx[i])) /
                  ((2 * dx[i] + dx[i - 1]) / slope[i - 1] +
                      (dx[i] + 2 * dx[i - 1]) / slope[i]);
    }

    tangent[n - 1] = slope[n - 2];

    let d = `M${fixed(points[0].x)} ${fixed(points[0].y)}`;

    for (let i = 0; i < n - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const third = dx[i] / 3;

        d += `C${fixed(a.x + third)} ${fixed(a.y + tangent[i] * third)} ${fixed(b.x - third)} ${fixed(
            b.y - tangent[i + 1] * third,
        )} ${fixed(b.x)} ${fixed(b.y)}`;
    }

    return d;
}

/** The path of one run of points: "linear", "smooth" or "step". */
export function linePath(points: Point[], curve?: LineCurve): string {
    if (curve === "smooth") {
        const d = smoothPath(points);
        if (d) return d;
    }

    let d = `M${fixed(points[0].x)} ${fixed(points[0].y)}`;

    if (points.length === 1)
        return d + `L${fixed(points[0].x)} ${fixed(points[0].y)}`;

    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];

        if (curve === "step") {
            const mid = fixed((a.x + b.x) / 2);
            d += `L${mid} ${fixed(a.y)}L${mid} ${fixed(b.y)}`;
        }

        d += `L${fixed(b.x)} ${fixed(b.y)}`;
    }

    return d;
}

/**
 * Works out everything a line chart draws, in pixels. A value of null (or
 * NaN) is a gap: the line breaks there.
 *
 */
export function computeLineLayout(o: LineLayoutOptions): LineLayout {
    const { labels, series, width, height, format } = o;
    const count = labels.length;
    const valid = (value: unknown): value is number =>
        typeof value === "number" && Number.isFinite(value);

    // the value range. An area is read from its baseline, so it includes 0.
    let low = o.area ? 0 : Infinity;
    let high = o.area ? 0 : -Infinity;

    for (const item of series) {
        for (let c = 0; c < count; c++) {
            const value = item.data[c];
            if (!valid(value)) continue;
            high = Math.max(high, value);
            low = Math.min(low, value);
        }
    }

    if (!Number.isFinite(low)) {
        low = 0;
        high = 1;
    }

    if (o.max !== undefined) high = Math.max(high, o.max);
    if (o.min !== undefined) low = Math.min(low, o.min);

    const tickValues = niceTicks(
        low,
        high,
        Math.max(3, Math.round(height / 60)),
    );
    const domainMin = tickValues[0];
    const domainMax = tickValues[tickValues.length - 1];
    const span = domainMax - domainMin;

    const tickWidth =
        Math.max(...tickValues.map((t) => format(t).length)) * CHAR_WIDTH;
    const margin = { top: 12, right: 16, bottom: 30, left: tickWidth + 14 };

    const x0 = margin.left;
    const x1 = width - margin.right;
    const y0 = margin.top;
    const y1 = height - margin.bottom;

    const scale = (value: number) =>
        y1 - ((value - domainMin) / span) * (y1 - y0);
    const step = (x1 - x0) / Math.max(count, 1);
    const xAt = (i: number) => x0 + (i + 0.5) * step;
    const base = scale(Math.min(Math.max(0, domainMin), domainMax));

    const ticks = tickValues.map((value) => ({
        value,
        pos: scale(value),
        label: format(value),
        line: o.grid !== false,
        zero: value === 0,
    }));

    // every ~N-th label so they do not touch
    const labelWidth =
        Math.max(0, ...labels.map((l) => l.length)) * CHAR_WIDTH + 12;
    const every = Math.max(1, Math.ceil(labelWidth / step));

    const categoryLabels = labels
        .map((text, i) => ({
            text,
            x: xAt(i),
            y: y1 + 18,
            anchor: "middle" as const,
            dy: undefined,
            i,
        }))
        .filter((label) => label.i % every === 0);

    const lines = series.map((item) => {
        const points: LinePoint[] = [];
        const runs: LinePoint[][] = [];
        let run: LinePoint[] = [];

        for (let c = 0; c < count; c++) {
            const value = item.data[c];

            if (!valid(value)) {
                if (run.length) runs.push(run);
                run = [];
                continue;
            }

            const point: LinePoint = {
                x: fixed(xAt(c)),
                y: fixed(scale(value)),
                categoryIndex: c,
                value,
                delay: Math.round(((xAt(c) - x0) / Math.max(x1 - x0, 1)) * 600),
            };

            points.push(point);
            run.push(point);
        }

        if (run.length) runs.push(run);

        const line = runs.map((r) => linePath(r, o.curve)).join("");

        const area = o.area
            ? runs
                  .filter((r) => r.length > 1)
                  .map(
                      (r) =>
                          `${linePath(r, o.curve)}L${r[r.length - 1].x} ${fixed(base)}L${r[0].x} ${fixed(base)}Z`,
                  )
                  .join("")
            : "";

        return { index: item.index, line, area, points };
    });

    const categories = labels.map((label, i) => {
        const ys = lines
            .map((l) => l.points.find((p) => p.categoryIndex === i)?.y)
            .filter((y) => y !== undefined);

        return {
            index: i,
            label,
            area: {
                x: fixed(x0 + i * step),
                y: y0,
                width: fixed(step),
                height: y1 - y0,
            },
            anchor: {
                x: xAt(i),
                y: ys.length ? Math.min(...ys) : (y0 + y1) / 2,
            },
        };
    });

    return {
        width,
        height,
        plot: { x0, x1, y0, y1 },
        ticks,
        categoryLabels,
        categories,
        lines,
    };
}

// ─── Pie chart ────────────────────────────────────────────────────────────────

export interface PieLayoutOptions {
    /** `index` is the position in the full list, so colors stay with their slice. */
    data: { value: number; index: number }[];
    width: number;
    height: number;
    /** 0 is a pie, up to 0.9 is a donut. Share of the radius. */
    inner?: number;
    /** Degrees, 0 is 12 o'clock. Default 0. */
    startAngle?: number;
    /** Percent text on slices of 6% or more. */
    labels?: boolean;
    /** How far a hovered slice moves, in px. Default 6. */
    pop?: number;
}

export interface PieSlice {
    index: number;
    value: number;
    fraction: number;
    percent: string;
    d: string;
    dx: number;
    dy: number;
    anchor: { x: number; y: number };
    label: { x: number; y: number } | null;
    delay: number;
}

export interface PieLayout {
    width: number;
    height: number;
    cx: number;
    cy: number;
    radius: number;
    inner: number;
    total: number;
    slices: PieSlice[];
}

function arcPath(
    cx: number,
    cy: number,
    outer: number,
    inner: number,
    a0: number,
    a1: number,
): string {
    const full = Math.min(a1 - a0, Math.PI * 2 - 0.0001);
    const end = a0 + full;
    const large = full > Math.PI ? 1 : 0;
    const point = (r: number, a: number) =>
        `${fixed(cx + r * Math.cos(a))} ${fixed(cy + r * Math.sin(a))}`;

    if (inner <= 0) {
        return `M${fixed(cx)} ${fixed(cy)}L${point(outer, a0)}A${outer} ${outer} 0 ${large} 1 ${point(outer, end)}Z`;
    }

    return (
        `M${point(outer, a0)}A${outer} ${outer} 0 ${large} 1 ${point(outer, end)}` +
        `L${point(inner, end)}A${inner} ${inner} 0 ${large} 0 ${point(inner, a0)}Z`
    );
}

/**
 * Works out the slices of a pie or donut, in pixels. Slices with a value of
 * 0 or less are left out.
 *
 */
export function computePieLayout(o: PieLayoutOptions): PieLayout {
    const { width, height } = o;
    const items = o.data.filter(
        (item) => Number.isFinite(item.value) && item.value > 0,
    );
    const total = items.reduce((sum, item) => sum + item.value, 0);
    const pop = o.pop ?? 6;
    const radius = Math.max(20, Math.min(width, height) / 2 - pop - 4);
    const inner = Math.min(Math.max(o.inner ?? 0, 0), 0.9) * radius;
    const cx = width / 2;
    const cy = height / 2;

    let angle = ((o.startAngle ?? 0) - 90) * (Math.PI / 180);

    const slices = items.map((item, n) => {
        const fraction = item.value / total;
        const a0 = angle;
        const a1 = angle + fraction * Math.PI * 2;
        const mid = (a0 + a1) / 2;
        angle = a1;

        const labelRadius = inner > 0 ? (radius + inner) / 2 : radius * 0.65;

        return {
            index: item.index,
            value: item.value,
            fraction,
            percent: `${Math.round(fraction * 1000) / 10}%`,
            d: arcPath(cx, cy, radius, inner, a0, a1),
            // the slice moves this far on hover
            dx: fixed(Math.cos(mid) * pop),
            dy: fixed(Math.sin(mid) * pop),
            anchor: {
                x: fixed(cx + Math.cos(mid) * radius * 0.8),
                y: fixed(cy + Math.sin(mid) * radius * 0.8),
            },
            label:
                o.labels && fraction >= 0.06
                    ? {
                          x: fixed(cx + Math.cos(mid) * labelRadius),
                          y: fixed(cy + Math.sin(mid) * labelRadius),
                      }
                    : null,
            delay: n * 60,
        };
    });

    return { width, height, cx, cy, radius, inner, total, slices };
}

// ─── Radar chart ──────────────────────────────────────────────────────────────

export interface RadarLayoutOptions {
    /** One label per axis. */
    labels: string[];
    /** Only the visible series. A null counts as the bottom of the scale. */
    series: { data: (number | null)[]; index: number }[];
    width: number;
    height: number;
    /** Shape of the rings. Default "polygon". */
    grid?: "polygon" | "circle";
    format: (value: number) => string;
    min?: number;
    max?: number;
}

export interface RadarPoint {
    x: number;
    y: number;
    axisIndex: number;
    value: number | null;
    delay: number;
}

export interface RadarLayout {
    width: number;
    height: number;
    cx: number;
    cy: number;
    radius: number;
    rings: { value: number; r: number; label: string; d: string }[];
    axes: {
        index: number;
        label: string;
        x: number;
        y: number;
        x2: number;
        y2: number;
        text: {
            x: number;
            y: number;
            anchor: "start" | "middle" | "end";
            dy: string;
        };
        hit: string;
        anchor: { x: number; y: number };
    }[];
    shapes: { index: number; d: string; points: RadarPoint[] }[];
}

/**
 * Works out a radar chart in pixels: rings, spokes, axis labels and one
 * polygon for each series. A value of null counts as the bottom of the scale.
 *
 */
export function computeRadarLayout(o: RadarLayoutOptions): RadarLayout {
    const { labels, series, width, height, format } = o;
    const count = labels.length;
    const valid = (value: unknown): value is number =>
        typeof value === "number" && Number.isFinite(value);

    let low = 0;
    let high = 0;

    for (const item of series) {
        for (let c = 0; c < count; c++) {
            const value = item.data[c];
            if (!valid(value)) continue;
            high = Math.max(high, value);
            low = Math.min(low, value);
        }
    }

    if (o.max !== undefined) high = Math.max(high, o.max);
    if (o.min !== undefined) low = Math.min(low, o.min);
    if (high === low) high = low + 1;

    const tickValues = niceTicks(low, high, 5);
    const domainMin = tickValues[0];
    const domainMax = tickValues[tickValues.length - 1];
    const span = domainMax - domainMin;

    // room for the axis names around the circle
    const labelWidth = Math.max(0, ...labels.map((l) => l.length)) * CHAR_WIDTH;
    const radius = Math.max(
        30,
        Math.min(width / 2 - labelWidth - 16, height / 2 - 28),
    );
    const cx = width / 2;
    const cy = height / 2;

    const angleAt = (i: number) =>
        -Math.PI / 2 + (i * Math.PI * 2) / Math.max(count, 1);
    const at = (r: number, i: number) => ({
        x: fixed(cx + r * Math.cos(angleAt(i))),
        y: fixed(cy + r * Math.sin(angleAt(i))),
    });
    const radiusOf = (value: number) => ((value - domainMin) / span) * radius;

    const rings = tickValues
        .map((value) => ({ value, r: radiusOf(value), label: format(value) }))
        .filter((ring) => ring.r > 0.5)
        .map((ring) => ({
            ...ring,
            d:
                o.grid === "circle"
                    ? `M${fixed(cx - ring.r)} ${fixed(cy)}A${fixed(ring.r)} ${fixed(ring.r)} 0 1 1 ${fixed(cx + ring.r)} ${fixed(cy)}A${fixed(ring.r)} ${fixed(ring.r)} 0 1 1 ${fixed(cx - ring.r)} ${fixed(cy)}Z`
                    : labels
                          .map(
                              (_, i) =>
                                  `${i ? "L" : "M"}${at(ring.r, i).x} ${at(ring.r, i).y}`,
                          )
                          .join("") + "Z",
        }));

    const axes = labels.map((label, i) => {
        const cos = Math.cos(angleAt(i));
        const sin = Math.sin(angleAt(i));
        const end = at(radius, i);
        const text = at(radius + 10, i);
        const half = Math.PI / Math.max(count, 1);

        return {
            index: i,
            label,
            x: cx,
            y: cy,
            x2: end.x,
            y2: end.y,
            text: {
                x: text.x,
                y: text.y,
                anchor: (cos > 0.3
                    ? "start"
                    : cos < -0.3
                      ? "end"
                      : "middle") as "start" | "middle" | "end",
                dy: sin > 0.3 ? "0.8em" : sin < -0.3 ? "-0.2em" : "0.32em",
            },
            // the area that catches the pointer for this axis
            hit: arcPath(
                cx,
                cy,
                radius + 4,
                0,
                angleAt(i) - half,
                angleAt(i) + half,
            ),
            anchor: at(radius * 0.7, i),
        };
    });

    const shapes = series.map((item) => {
        const points = labels.map((_, i) => {
            const raw = item.data[i];
            const value = valid(raw) ? raw : domainMin;
            const { x, y } = at(radiusOf(value), i);
            return {
                x,
                y,
                axisIndex: i,
                value: raw ?? null,
                delay: 300 + i * 40,
            };
        });

        return {
            index: item.index,
            d:
                points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join("") +
                "Z",
            points,
        };
    });

    return { width, height, cx, cy, radius, rings, axes, shapes };
}
