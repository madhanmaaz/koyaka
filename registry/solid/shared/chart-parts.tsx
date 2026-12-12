import {
    For,
    Show,
    createMemo,
    createSignal,
    createUniqueId,
    type Accessor,
} from "solid-js";

import {
    formatFull,
    seriesColor,
    type ChartColor,
    type ParsedGradient,
} from "../helpers/chart-utils";

/** What the plot area is, so a gradient can span it. Without it, each shape gets its own. */
export interface GradientBox {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}

/**
 * Colors for a chart. `colorOf` gives the class word and the style of a
 * series (or of one bar, with `category`). `Defs` draws the SVG gradients
 * those styles point at, so put it inside the <svg>.
 */
export function createChartColors(
    series: Accessor<{ color?: ChartColor | ChartColor[] }[]>,
    categories: Accessor<number>,
    box?: Accessor<GradientBox | undefined>,
) {
    const uid = createUniqueId();

    const gradients = createMemo(() => {
        const found = new Map<
            string,
            { id: string; gradient: ParsedGradient }
        >();

        series().forEach((item, index) => {
            for (
                let category = 0;
                category < Math.max(categories(), 1);
                category++
            ) {
                const { css, gradient } = seriesColor(
                    item.color,
                    index,
                    category,
                );
                if (css && gradient && !found.has(css)) {
                    found.set(css, {
                        id: `chart-gradient-${uid}-${found.size}`,
                        gradient,
                    });
                }
            }
        });

        return [...found.entries()].map(([css, value]) => ({ css, ...value }));
    });

    const colorOf = (index: number, category?: number) => {
        const { word, css, gradient } = seriesColor(
            series()[index]?.color,
            index,
            category,
        );
        if (!css) return { word, style: undefined };

        const style: Record<string, string> = { "--chart-color": css };

        if (gradient) {
            const id = gradients().find((item) => item.css === css)?.id;
            if (id) style["--chart-fill"] = `url(#${id})`;
            style["--chart-border"] =
                "color-mix(in oklch, currentColor 50%, transparent)";
        }

        return { word, style };
    };

    const Defs = () => {
        const gradientBox = createMemo(() => box?.());

        return (
            <defs>
                <For each={gradients()}>
                    {(item) => {
                        const g = item.gradient;

                        return (
                            <linearGradient
                                id={item.id}
                                gradientUnits={
                                    gradientBox() ? "userSpaceOnUse" : undefined
                                }
                                x1={
                                    gradientBox()
                                        ? gradientBox()!.x0 +
                                          g.x1 *
                                              (gradientBox()!.x1 -
                                                  gradientBox()!.x0)
                                        : g.x1
                                }
                                x2={
                                    gradientBox()
                                        ? gradientBox()!.x0 +
                                          g.x2 *
                                              (gradientBox()!.x1 -
                                                  gradientBox()!.x0)
                                        : g.x2
                                }
                                y1={
                                    gradientBox()
                                        ? gradientBox()!.y0 +
                                          g.y1 *
                                              (gradientBox()!.y1 -
                                                  gradientBox()!.y0)
                                        : g.y1
                                }
                                y2={
                                    gradientBox()
                                        ? gradientBox()!.y0 +
                                          g.y2 *
                                              (gradientBox()!.y1 -
                                                  gradientBox()!.y0)
                                        : g.y2
                                }
                            >
                                <For each={g.stops}>
                                    {(stop) => (
                                        <stop
                                            offset={stop.offset}
                                            style={{
                                                "stop-color": stop.color,
                                            }}
                                        />
                                    )}
                                </For>
                            </linearGradient>
                        );
                    }}
                </For>
            </defs>
        );
    };

    return { colorOf, Defs };
}

/** Which series are hidden. At least one always stays. */
export function createHiddenSeries(count: Accessor<number>) {
    const [hidden, setHidden] = createSignal<ReadonlySet<number>>(new Set());

    function toggle(index: number) {
        setHidden((current) => {
            const next = new Set(current);
            if (next.has(index)) next.delete(index);
            else if (next.size < count() - 1) next.add(index);
            return next;
        });
    }

    return { hidden, toggle };
}

export interface ChartLegendProps {
    series: { name: string }[];
    hidden: ReadonlySet<number>;
    colorOf: (index: number) => {
        word: string | null | undefined;
        style: Record<string, string> | undefined;
    };
    onToggle: (index: number) => void;
}

export function ChartLegend(props: ChartLegendProps) {
    return (
        <div class="chart-legend">
            <For each={props.series}>
                {(series, index) => (
                    <button
                        type="button"
                        class="chart-legend-item"
                        aria-pressed={
                            props.hidden.has(index()) ? "false" : "true"
                        }
                        onClick={() => props.onToggle(index())}
                    >
                        <span
                            class={[
                                "chart-swatch",
                                props.colorOf(index()).word,
                            ]}
                            style={props.colorOf(index()).style}
                        />
                        <span>{series.name}</span>
                    </button>
                )}
            </For>
        </div>
    );
}

export interface TooltipRow {
    name: string;
    /** null shows a dash, for a gap */
    value: number | null;
    /** Written instead of the value, such as "42 (18%)". */
    text?: string;
    word: string | null | undefined;
    style: Record<string, string> | undefined;
}

export interface TooltipData {
    title: string;
    rows: TooltipRow[];
    total?: number;
}

export interface ChartTooltipProps {
    /** The content. The box stays in place and fades when this is undefined. */
    data: TooltipData | undefined;
    /** From createTooltip. */
    tooltip: ReturnType<typeof createTooltip>;
}

export function ChartTooltip(props: ChartTooltipProps) {
    return (
        <div
            class={["chart-tooltip", props.data && "active"]}
            style={props.tooltip.style()}
            ref={props.tooltip.tooltipRef}
        >
            <Show when={props.data}>
                {(data) => (
                    <>
                        <div class="chart-tooltip-title">{data().title}</div>
                        <For each={data().rows} keyed={(row) => row.word}>
                            {(row) => (
                                <div class="chart-tooltip-row">
                                    <span
                                        class={["chart-swatch", row().word]}
                                        style={row().style}
                                    />
                                    <span class="chart-tooltip-name">
                                        {row().name}
                                    </span>
                                    <span class="chart-tooltip-value">
                                        {row().text ??
                                            (row().value == null
                                                ? "–"
                                                : formatFull(row().value))}
                                    </span>
                                </div>
                            )}
                        </For>
                        <Show when={data().total !== undefined}>
                            <div class="chart-tooltip-row chart-tooltip-total">
                                <span class="chart-tooltip-name">Total</span>
                                <span class="chart-tooltip-value">
                                    {formatFull(data().total!)}
                                </span>
                            </div>
                        </Show>
                    </>
                )}
            </Show>
        </div>
    );
}

interface Tip {
    category: number;
    x: number;
    y: number;
}

/**
 * Which category the tooltip shows and where it sits: next to the pointer,
 * flipped when it would leave the stage. Pass `stageRef` to the stage div and
 * `tooltipRef` comes with <ChartTooltip>.
 */
export function createTooltip() {
    const [tip, setTip] = createSignal<Tip | null>(null);
    let stage: HTMLDivElement | undefined;
    let tooltip: HTMLDivElement | undefined;

    /** Without a pointer position (keyboard focus) it sits at `anchor`. */
    function open(
        category: number,
        anchor: { x: number; y: number },
        clientX?: number,
        clientY?: number,
    ) {
        const box = stage!.getBoundingClientRect();

        setTip({
            category,
            x: clientX === undefined ? anchor.x : clientX - box.left,
            y: clientY === undefined ? anchor.y : clientY - box.top,
        });
    }

    const style = createMemo(() => {
        const current = tip();
        if (!current || !stage) return undefined;

        const tw = tooltip?.offsetWidth ?? 160;
        const th = tooltip?.offsetHeight ?? 80;
        let left = current.x + 14;
        let top = current.y + 14;

        if (left + tw > stage.clientWidth) left = current.x - tw - 14;
        if (top + th > stage.clientHeight) top = current.y - th - 14;

        return {
            transform: `translate(${Math.max(0, left)}px, ${Math.max(0, top)}px)`,
        };
    });

    return {
        /** The hovered or focused category index, or undefined. */
        category: () => tip()?.category,
        open,
        close: () => setTip(null),
        style,
        stageRef: (el: HTMLDivElement) => void (stage = el),
        tooltipRef: (el: HTMLDivElement) => void (tooltip = el),
    };
}
