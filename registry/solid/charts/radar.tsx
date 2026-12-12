import {
    For,
    Show,
    createMemo,
    createSignal,
    onSettled,
    untrack,
} from "solid-js";
import {
    computeRadarLayout,
    formatCompact,
    formatFull,
    type ChartColor,
} from "../helpers/chart-utils";
import {
    ChartLegend,
    ChartTooltip,
    createChartColors,
    createHiddenSeries,
    createTooltip,
} from "../shared/chart-parts";

export interface RadarSeries {
    name: string;
    /** One value for each label. null counts as the bottom of the scale. */
    data: (number | null)[];
    /** A Koyaka color word, any CSS color, or a CSS gradient. */
    color?: ChartColor;
}

export interface RadarChartProps {
    /** One label per axis, at least 3. Every series needs the same number of values. */
    labels: string[];
    series: RadarSeries[];

    /** Shape of the rings. Default "polygon". */
    grid?: "polygon" | "circle";
    /** Fill the shapes. Default true. */
    area?: boolean;
    /** A dot on every value. Default true. */
    points?: boolean;
    /** Line width in px. Default 2. */
    strokeWidth?: number;

    /** Height in px. The width follows the container. Default 360. */
    height?: number;
    /** Default true when there is more than one series. */
    legend?: boolean;
    /** Default true. */
    tooltip?: boolean;
    /** Grow the shapes in when the chart appears. Default true. */
    animate?: boolean;

    /** Hints for the scale. The scale is still rounded to nice numbers. */
    min?: number;
    max?: number;
    /** How a value is written on the rings. */
    format?: (value: number) => string;
    /** Short description for screen readers. */
    ariaLabel?: string;

    class?: string;
}

export function RadarChart(props: RadarChartProps) {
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

        const timer = setTimeout(() => setAnimate(false), 1400);

        return () => {
            observer.disconnect();
            clearTimeout(timer);
        };
    });

    const height = () => props.height ?? 360;
    const format = (value: number) => (props.format ?? formatCompact)(value);

    const visible = createMemo(() =>
        props.series
            .map((series, index) => ({ series, index }))
            .filter(({ index }) => !hidden().has(index)),
    );

    const layout = createMemo(() =>
        computeRadarLayout({
            labels: props.labels,
            series: visible().map(({ series, index }) => ({
                data: series.data,
                index,
            })),
            width: Math.max(240, width() || 600),
            height: height(),
            grid: props.grid ?? "polygon",
            format,
            min: props.min,
            max: props.max,
        }),
    );

    // gradients spread over the whole circle, not each shape
    const { colorOf, Defs } = createChartColors(
        () => props.series,
        () => 1,
        () => {
            const { cx, cy, radius } = layout();
            return {
                x0: cx - radius,
                y0: cy - radius,
                x1: cx + radius,
                y1: cy + radius,
            };
        },
    );

    const showPoints = () => props.points ?? true;
    const showLegend = () => props.legend ?? props.series.length > 1;
    const tooltipOn = () => props.tooltip ?? true;

    function toggle(index: number) {
        toggleSeries(index);
        tip.close();
    }

    const tipData = createMemo(() => {
        const axis = tip.category();
        if (axis === undefined) return undefined;

        return {
            title: props.labels[axis] ?? "",
            rows: visible().map(({ series, index }) => ({
                name: series.name,
                value: series.data[axis] ?? null,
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
                    aria-label={props.ariaLabel ?? "Radar chart"}
                >
                    <Defs />

                    {/* rings and spokes */}
                    <g>
                        <For each={layout().rings} keyed={false}>
                            {(ring) => (
                                <path
                                    class="chart-grid chart-ring"
                                    d={ring().d}
                                />
                            )}
                        </For>
                        <For each={layout().axes} keyed={false}>
                            {(axis) => (
                                <line
                                    class={[
                                        "chart-grid",
                                        "chart-spoke",
                                        tip.category() === axis().index &&
                                            "active",
                                    ]}
                                    x1={axis().x}
                                    y1={axis().y}
                                    x2={axis().x2}
                                    y2={axis().y2}
                                />
                            )}
                        </For>
                    </g>

                    {/* one group for each series: it holds the color, area, line and dots */}
                    <g>
                        <For each={layout().shapes} keyed={false}>
                            {(shape) => (
                                <g
                                    class={[
                                        "chart-series",
                                        colorOf(shape().index).word,
                                    ]}
                                    style={{
                                        ...colorOf(shape().index).style,
                                        "transform-origin": `${layout().cx}px ${layout().cy}px`,
                                    }}
                                >
                                    <Show when={props.area ?? true}>
                                        <path
                                            class="chart-radar-area"
                                            d={shape().d}
                                        />
                                    </Show>
                                    <path
                                        class="chart-radar-line"
                                        d={shape().d}
                                    />
                                    <For each={shape().points} keyed={false}>
                                        {(point) => (
                                            <circle
                                                class={[
                                                    "chart-radar-point",
                                                    tip.category() ===
                                                        point().axisIndex &&
                                                        "active",
                                                ]}
                                                cx={point().x}
                                                cy={point().y}
                                                r={3.5}
                                                style={{
                                                    "animation-delay": `${point().delay}ms`,
                                                }}
                                            />
                                        )}
                                    </For>
                                </g>
                            )}
                        </For>
                    </g>

                    {/* scale and axis names */}
                    <g>
                        <For each={layout().rings} keyed={false}>
                            {(ring) => (
                                <text
                                    class="chart-tick"
                                    x={layout().cx + 5}
                                    y={layout().cy - ring().r + 11}
                                    text-anchor="start"
                                >
                                    {ring().label}
                                </text>
                            )}
                        </For>
                        <For each={layout().axes} keyed={false}>
                            {(axis) => (
                                <text
                                    class="chart-tick chart-axis"
                                    x={axis().text.x}
                                    y={axis().text.y}
                                    dy={axis().text.dy}
                                    text-anchor={axis().text.anchor}
                                >
                                    {axis().label}
                                </text>
                            )}
                        </For>
                    </g>

                    {/* the hover and keyboard area of each axis */}
                    <g>
                        <For each={layout().axes} keyed={false}>
                            {(axis) => (
                                <path
                                    class="chart-hit"
                                    d={axis().hit}
                                    tabindex={tooltipOn() ? 0 : undefined}
                                    role="img"
                                    aria-label={`${axis().label}: ${visible()
                                        .map(
                                            ({ series }) =>
                                                `${series.name} ${series.data[axis().index] == null ? "no data" : formatFull(series.data[axis().index]!)}`,
                                        )
                                        .join(", ")}`}
                                    onPointerEnter={(e) =>
                                        tooltipOn() &&
                                        tip.open(
                                            axis().index,
                                            axis().anchor,
                                            e.clientX,
                                            e.clientY,
                                        )
                                    }
                                    onPointerMove={(e) =>
                                        tooltipOn() &&
                                        tip.open(
                                            axis().index,
                                            axis().anchor,
                                            e.clientX,
                                            e.clientY,
                                        )
                                    }
                                    onPointerLeave={tip.close}
                                    onFocus={() =>
                                        tooltipOn() &&
                                        tip.open(axis().index, axis().anchor)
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
