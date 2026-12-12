import {
    For,
    Show,
    createMemo,
    createSignal,
    onSettled,
    untrack,
} from "solid-js";
import {
    computeLineLayout,
    formatCompact,
    formatFull,
    type ChartColor,
    type LineCurve,
} from "../helpers/chart-utils";
import {
    ChartLegend,
    ChartTooltip,
    createChartColors,
    createHiddenSeries,
    createTooltip,
} from "../shared/chart-parts";

export interface LineSeries {
    name: string;
    /** One value for each label. null leaves a gap in the line. */
    data: (number | null)[];
    /** A Koyaka color word, any CSS color, or a CSS gradient. */
    color?: ChartColor;
}

export interface LineChartProps {
    /** One label per point. Every series needs the same number of values. */
    labels: string[];
    series: LineSeries[];

    /** "linear" joins the points, "smooth" curves through them, "step" steps. Default "linear". */
    curve?: LineCurve;
    /** Fill under the line. Default false. */
    area?: boolean;
    /** A dot on every value. Default true up to 24 values. */
    points?: boolean;
    /** Line width in px. Default 2. */
    strokeWidth?: number;

    /** Height in px. The width follows the container. Default 320. */
    height?: number;
    /** Default true. */
    grid?: boolean;
    /** Default true when there is more than one series. */
    legend?: boolean;
    /** Default true. */
    tooltip?: boolean;
    /** Draw the lines in when the chart appears. Default true. */
    animate?: boolean;

    /** Hints for the value axis. The axis is still rounded to nice numbers. */
    min?: number;
    max?: number;
    /** How a value is written on the axis. */
    format?: (value: number) => string;
    /** Short description for screen readers. */
    ariaLabel?: string;

    class?: string;
}

export function LineChart(props: LineChartProps) {
    const [width, setWidth] = createSignal(0);
    const [animate, setAnimate] = createSignal(
        untrack(() => props.animate !== false),
    );
    const { hidden, toggle: toggleSeries } = createHiddenSeries(
        () => props.series.length,
    );
    const tip = createTooltip();

    let stage!: HTMLDivElement;

    // The width comes from the container. The observer reports it right after
    // mount, so nothing is written to a signal while the component is created.
    onSettled(() => {
        const observer = new ResizeObserver((entries) => {
            setWidth(Math.round(entries[0]!.contentRect.width));
        });
        observer.observe(stage);

        // the lines draw in once, then the class goes so later changes stay still
        const timer = setTimeout(() => setAnimate(false), 1400);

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
        computeLineLayout({
            labels: props.labels,
            series: visible().map(({ series, index }) => ({
                data: series.data,
                index,
            })),
            width: Math.max(240, width() || 600),
            height: height(),
            curve: props.curve ?? "linear",
            area: props.area ?? false,
            grid: props.grid ?? true,
            format,
            min: props.min,
            max: props.max,
        }),
    );

    // gradients spread over the whole plot, because a flat line has no height
    const { colorOf, Defs } = createChartColors(
        () => props.series,
        () => 0,
        () => layout().plot,
    );

    const showPoints = () => props.points ?? props.labels.length <= 24;
    const showLegend = () => props.legend ?? props.series.length > 1;
    const tooltipOn = () => props.tooltip ?? true;

    function toggle(index: number) {
        toggleSeries(index);
        tip.close();
    }

    const tipData = createMemo(() => {
        const category = tip.category();
        if (category === undefined) return undefined;

        return {
            title: props.labels[category] ?? "",
            rows: visible().map(({ series, index }) => ({
                name: series.name,
                value: series.data[category] ?? null,
                ...colorOf(index),
            })),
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
                        animate() && "animate",
                        !showPoints() && "no-points",
                    ]}
                    style={{
                        "--chart-stroke-width": `${props.strokeWidth ?? 2}px`,
                    }}
                    viewBox={`0 0 ${layout().width} ${height()}`}
                    width={layout().width}
                    height={height()}
                    role="group"
                    aria-label={props.ariaLabel ?? "Line chart"}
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
                                            x1={layout().plot.x0}
                                            x2={layout().plot.x1}
                                            y1={tick().pos}
                                            y2={tick().pos}
                                        />
                                    </Show>
                                    <text
                                        class="chart-tick"
                                        x={layout().plot.x0 - 8}
                                        y={tick().pos}
                                        dy="0.32em"
                                        text-anchor="end"
                                    >
                                        {tick().label}
                                    </text>
                                </>
                            )}
                        </For>
                    </g>

                    {/* the highlight behind the hovered category */}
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

                    {/* one group for each series: it holds the color, area, line and dots */}
                    <g>
                        <For each={layout().lines} keyed={false}>
                            {(item) => (
                                <g
                                    class={[
                                        "chart-series",
                                        colorOf(item().index).word,
                                    ]}
                                    style={colorOf(item().index).style}
                                >
                                    <Show when={item().area}>
                                        <path
                                            class="chart-area"
                                            d={item().area}
                                        />
                                    </Show>
                                    <Show when={item().line}>
                                        <path
                                            class="chart-line"
                                            d={item().line}
                                            pathLength="1"
                                        />
                                    </Show>
                                    <For each={item().points} keyed={false}>
                                        {(point) => (
                                            <circle
                                                class={[
                                                    "chart-point",
                                                    tip.category() ===
                                                        point().categoryIndex &&
                                                        "active",
                                                ]}
                                                cx={point().x}
                                                cy={point().y}
                                                r={3.5}
                                                style={{
                                                    "animation-delay": `${point().delay + 200}ms`,
                                                }}
                                            />
                                        )}
                                    </For>
                                </g>
                            )}
                        </For>
                    </g>

                    {/* category names */}
                    <g>
                        <For each={layout().categoryLabels} keyed={false}>
                            {(label) => (
                                <text
                                    class="chart-tick"
                                    x={label().x}
                                    y={label().y}
                                    text-anchor={label().anchor}
                                >
                                    {label().text}
                                </text>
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
                                                `${series.name} ${series.data[category().index] == null ? "no data" : formatFull(series.data[category().index]!)}`,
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
