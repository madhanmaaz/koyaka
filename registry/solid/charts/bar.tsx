import {
    For,
    Show,
    createMemo,
    createSignal,
    onSettled,
    untrack,
} from "solid-js";
import {
    computeBarLayout,
    formatCompact,
    formatFull,
    type ChartSeries,
} from "../helpers/chart-utils";
import {
    ChartLegend,
    ChartTooltip,
    createChartColors,
    createHiddenSeries,
    createTooltip,
} from "../shared/chart-parts";

export interface BarChartProps {
    /** One label per category. Every series needs the same number of values. */
    labels: string[];
    series: ChartSeries[];

    /** "vertical" draws columns, "horizontal" draws rows. Default "vertical". */
    orientation?: "vertical" | "horizontal";
    /** "grouped" puts series side by side, "stacked" piles them up. Default "grouped". */
    mode?: "grouped" | "stacked";

    /** Height in px. The width follows the container. Default 320. */
    height?: number;
    /** Corner radius of the bar end, in px. Default 4. */
    barRadius?: number;
    /** Share of each category left empty, 0 to 0.9. Default 0.3. */
    gap?: number;
    /** Space between bars of one group, in px. Default 4. */
    barGap?: number;
    /** Widest a bar can be, in px. Default 56. */
    maxBarSize?: number;

    /** Default true. */
    grid?: boolean;
    /** Default true when there is more than one series. */
    legend?: boolean;
    /** Default true. */
    tooltip?: boolean;
    /** Print the value on each bar. Grouped mode only. Default false. */
    showValues?: boolean;
    /** Grow the bars in when the chart appears. Default true. */
    animate?: boolean;

    /** Hints for the value axis. The axis is still rounded to nice numbers. */
    min?: number;
    max?: number;
    /** How a value is written on the axis and the bar labels. */
    format?: (value: number) => string;
    /** Short description for screen readers. */
    ariaLabel?: string;

    class?: string;
}

export function BarChart(props: BarChartProps) {
    const [width, setWidth] = createSignal(0);
    const { hidden, toggle: toggleSeries } = createHiddenSeries(
        () => props.series.length,
    );
    const tip = createTooltip();
    const [animate, setAnimate] = createSignal(
        untrack(() => props.animate !== false),
    );

    let stage!: HTMLDivElement;

    // The width comes from the container. The observer reports it right after
    // mount, so nothing is written to a signal while the component is created.
    onSettled(() => {
        const observer = new ResizeObserver((entries) => {
            setWidth(Math.round(entries[0]!.contentRect.width));
        });
        observer.observe(stage);

        // the bars grow in once, then the class goes so later changes stay still
        const duration = 1100 + untrack(() => props.labels.length) * 40;
        const timer = setTimeout(() => setAnimate(false), duration);

        return () => {
            observer.disconnect();
            clearTimeout(timer);
        };
    });

    const height = () => props.height ?? 320;
    const format = (value: number) => (props.format ?? formatCompact)(value);

    const visible = createMemo(() =>
        props.series
            .map((series, index) => ({ series, index }))
            .filter(({ index }) => !hidden().has(index)),
    );

    const layout = createMemo(() =>
        computeBarLayout({
            labels: props.labels,
            series: visible().map(({ series, index }) => ({
                data: series.data,
                index,
            })),
            orientation: props.orientation ?? "vertical",
            mode: props.mode ?? "grouped",
            width: Math.max(240, width() || 600),
            height: height(),
            barRadius: props.barRadius ?? 4,
            gap: props.gap ?? 0.3,
            barGap: props.barGap ?? 4,
            maxBarSize: props.maxBarSize ?? 56,
            grid: props.grid ?? true,
            showValues: props.showValues ?? false,
            format,
            min: props.min,
            max: props.max,
        }),
    );

    const bars = createMemo(() =>
        layout().categories.flatMap((category) => category.bars),
    );

    const showLegend = () => props.legend ?? props.series.length > 1;
    const tooltipOn = () => props.tooltip ?? true;

    function toggle(index: number) {
        toggleSeries(index);
        tip.close();
    }

    const { colorOf, Defs } = createChartColors(
        () => props.series,
        () => props.labels.length,
    );

    const tipData = createMemo(() => {
        const category = tip.category();
        if (category === undefined) return undefined;

        const rows = visible().map(({ series, index }) => ({
            name: series.name,
            value: series.data[category] ?? 0,
            ...colorOf(index, category),
        }));

        return {
            title: props.labels[category] ?? "",
            rows,
            total:
                props.mode === "stacked" && rows.length > 1
                    ? rows.reduce((sum, row) => sum + row.value, 0)
                    : undefined,
        };
    });

    return (
        <div class={["chart", props.class]}>
            <Show when={showLegend()}>
                <ChartLegend
                    series={props.series}
                    hidden={hidden()}
                    colorOf={colorOf}
                    onToggle={toggle}
                />
            </Show>

            <div
                class="chart-stage"
                ref={(el) => {
                    stage = el;
                    tip.stageRef(el);
                }}
            >
                <svg
                    class={[
                        "chart-svg",
                        layout().horizontal && "horizontal",
                        animate() && "animate",
                    ]}
                    viewBox={`0 0 ${layout().width} ${height()}`}
                    width={layout().width}
                    height={height()}
                    role="group"
                    aria-label={props.ariaLabel ?? "Bar chart"}
                >
                    <Defs />

                    {/* grid and the value axis */}
                    <g>
                        <For each={layout().ticks} keyed={false}>
                            {(tick) => (
                                <>
                                    <Show when={tick().line}>
                                        <line
                                            class={[
                                                "chart-grid",
                                                tick().zero && "chart-baseline",
                                            ]}
                                            x1={
                                                layout().horizontal
                                                    ? tick().pos
                                                    : layout().plot.x0
                                            }
                                            x2={
                                                layout().horizontal
                                                    ? tick().pos
                                                    : layout().plot.x1
                                            }
                                            y1={
                                                layout().horizontal
                                                    ? layout().plot.y0
                                                    : tick().pos
                                            }
                                            y2={
                                                layout().horizontal
                                                    ? layout().plot.y1
                                                    : tick().pos
                                            }
                                        />
                                    </Show>
                                    <text
                                        class="chart-tick"
                                        x={
                                            layout().horizontal
                                                ? tick().pos
                                                : layout().plot.x0 - 8
                                        }
                                        y={
                                            layout().horizontal
                                                ? layout().plot.y1 + 18
                                                : tick().pos
                                        }
                                        dy={
                                            layout().horizontal
                                                ? undefined
                                                : "0.32em"
                                        }
                                        text-anchor={
                                            layout().horizontal
                                                ? "middle"
                                                : "end"
                                        }
                                    >
                                        {tick().label}
                                    </text>
                                </>
                            )}
                        </For>
                    </g>

                    {/* the highlight behind the bars of the hovered category */}
                    <g>
                        <For each={layout().categories} keyed={false}>
                            {(category) => (
                                <rect
                                    class={[
                                        "chart-band",
                                        tip.category() === category().index &&
                                            "active",
                                    ]}
                                    x={category().area.x}
                                    y={category().area.y}
                                    width={category().area.width}
                                    height={category().area.height}
                                />
                            )}
                        </For>
                    </g>

                    <g>
                        <For each={bars()} keyed={false}>
                            {(bar) => (
                                <path
                                    d={bar().d}
                                    class={[
                                        "chart-bar",
                                        colorOf(
                                            bar().seriesIndex,
                                            bar().categoryIndex,
                                        ).word,
                                        bar().negative && "negative",
                                    ]}
                                    style={{
                                        ...colorOf(
                                            bar().seriesIndex,
                                            bar().categoryIndex,
                                        ).style,
                                        "animation-delay": `${bar().delay}ms`,
                                    }}
                                />
                            )}
                        </For>
                    </g>

                    {/* category names and value labels */}
                    <g>
                        <For each={layout().categoryLabels} keyed={false}>
                            {(label) => (
                                <text
                                    class="chart-tick"
                                    x={label().x}
                                    y={label().y}
                                    dy={label().dy}
                                    text-anchor={label().anchor}
                                >
                                    {label().text}
                                </text>
                            )}
                        </For>
                        <For each={bars()} keyed={false}>
                            {(bar) => (
                                <Show when={bar().valueLabel}>
                                    {(label) => (
                                        <text
                                            class="chart-value"
                                            x={label().x}
                                            y={label().y}
                                            dy={label().dy}
                                            text-anchor={label().anchor}
                                            style={{
                                                "animation-delay": `${bar().delay + 300}ms`,
                                            }}
                                        >
                                            {label().text}
                                        </text>
                                    )}
                                </Show>
                            )}
                        </For>
                    </g>

                    {/* the hover and keyboard area of each category */}
                    <g>
                        <For each={layout().categories} keyed={false}>
                            {(category) => (
                                <rect
                                    class="chart-hit"
                                    x={category().area.x}
                                    y={category().area.y}
                                    width={category().area.width}
                                    height={category().area.height}
                                    tabindex={tooltipOn() ? 0 : undefined}
                                    role="img"
                                    aria-label={`${category().label}: ${visible()
                                        .map(
                                            ({ series }) =>
                                                `${series.name} ${formatFull(series.data[category().index] ?? 0)}`,
                                        )
                                        .join(", ")}`}
                                    onPointerEnter={(e) =>
                                        tooltipOn() &&
                                        tip.open(
                                            category().index,
                                            category().anchor,
                                            e.clientX,
                                            e.clientY,
                                        )
                                    }
                                    onPointerMove={(e) =>
                                        tooltipOn() &&
                                        tip.open(
                                            category().index,
                                            category().anchor,
                                            e.clientX,
                                            e.clientY,
                                        )
                                    }
                                    onPointerLeave={tip.close}
                                    onFocus={() =>
                                        tooltipOn() &&
                                        tip.open(
                                            category().index,
                                            category().anchor,
                                        )
                                    }
                                    onBlur={tip.close}
                                />
                            )}
                        </For>
                    </g>
                </svg>

                <ChartTooltip data={tipData()} tooltip={tip} />
            </div>
        </div>
    );
}
