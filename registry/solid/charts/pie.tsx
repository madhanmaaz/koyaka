import {
    For,
    Show,
    createMemo,
    createSignal,
    onSettled,
    untrack,
} from "solid-js";
import {
    computePieLayout,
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

export interface PieSliceData {
    name: string;
    value: number;
    /** A Koyaka color word, any CSS color, or a CSS gradient. */
    color?: ChartColor;
}

export interface PieChartProps {
    data: PieSliceData[];

    /** 0 is a pie, up to 0.9 is a donut. Share of the radius. Default 0. */
    inner?: number;
    /** Degrees, 0 is 12 o'clock. Default 0. */
    startAngle?: number;
    /** Percent on slices of 6% or more. Default false. */
    labels?: boolean;
    /** Donut only: the total in the middle. Default true. */
    center?: boolean;
    /** Small text under the total. Default "Total". */
    centerLabel?: string;

    /** Height in px. The width follows the container. Default 320. */
    height?: number;
    /** Default true. */
    legend?: boolean;
    /** Default true. */
    tooltip?: boolean;
    /** Pop the slices in when the chart appears. Default true. */
    animate?: boolean;

    /** How the total in the middle is written. */
    format?: (value: number) => string;
    /** Short description for screen readers. */
    ariaLabel?: string;

    class?: string;
}

export function PieChart(props: PieChartProps) {
    const [width, setWidth] = createSignal(0);
    const [animate, setAnimate] = createSignal(
        untrack(() => props.animate !== false),
    );
    const { hidden, toggle: toggleSlice } = createHiddenSeries(
        () => props.data.length,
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

        const timer = setTimeout(() => setAnimate(false), 1200);

        return () => {
            observer.disconnect();
            clearTimeout(timer);
        };
    });

    const height = () => props.height ?? 320;
    const format = (value: number) => (props.format ?? formatCompact)(value);

    const layout = createMemo(() =>
        computePieLayout({
            data: props.data
                .map((slice, index) => ({ value: slice.value, index }))
                .filter(({ index }) => !hidden().has(index)),
            width: Math.max(240, width() || 600),
            height: height(),
            inner: props.inner ?? 0,
            startAngle: props.startAngle ?? 0,
            labels: props.labels ?? false,
        }),
    );

    const { colorOf, Defs } = createChartColors(
        () => props.data,
        () => 1,
    );

    const tooltipOn = () => props.tooltip ?? true;
    const centerOn = () => layout().inner > 0 && (props.center ?? true);
    const centerLabel = () => props.centerLabel ?? "Total";

    function toggle(index: number) {
        toggleSlice(index);
        tip.close();
    }

    // the hovered slice, by position in the full list
    const active = () => tip.category();

    const tipData = createMemo(() => {
        const index = active();
        if (index === undefined) return undefined;

        const item = props.data[index];
        const slice = layout().slices.find((s) => s.index === index);
        if (!item || !slice) return undefined;

        return {
            title: item.name,
            rows: [
                {
                    name: "Value",
                    value: item.value,
                    text: `${formatFull(item.value)} (${slice.percent})`,
                    ...colorOf(index),
                },
            ],
        };
    });

    return (
        <div class={["chart", props.class]}>
            <Show when={props.legend ?? true}>
                <ChartLegend
                    series={props.data}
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
                        active() !== undefined && "has-active",
                    ]}
                    viewBox={`0 0 ${layout().width} ${height()}`}
                    width={layout().width}
                    height={height()}
                    role="group"
                    aria-label={props.ariaLabel ?? "Pie chart"}
                >
                    <Defs />

                    <For each={layout().slices} keyed={false}>
                        {(slice) => (
                            <g
                                class={[
                                    "chart-slice",
                                    colorOf(slice().index).word,
                                    active() === slice().index && "active",
                                ]}
                                style={{
                                    ...colorOf(slice().index).style,
                                    "--chart-dx": `${slice().dx}px`,
                                    "--chart-dy": `${slice().dy}px`,
                                    "transform-origin": `${layout().cx}px ${layout().cy}px`,
                                    "animation-delay": `${slice().delay}ms`,
                                }}
                                tabindex={tooltipOn() ? 0 : undefined}
                                role="img"
                                aria-label={`${props.data[slice().index]?.name}: ${formatFull(slice().value)} (${slice().percent})`}
                                onPointerEnter={(e) =>
                                    tooltipOn() &&
                                    tip.open(
                                        slice().index,
                                        slice().anchor,
                                        e.clientX,
                                        e.clientY,
                                    )
                                }
                                onPointerMove={(e) =>
                                    tooltipOn() &&
                                    tip.open(
                                        slice().index,
                                        slice().anchor,
                                        e.clientX,
                                        e.clientY,
                                    )
                                }
                                onPointerLeave={tip.close}
                                onFocus={() =>
                                    tooltipOn() &&
                                    tip.open(slice().index, slice().anchor)
                                }
                                onBlur={tip.close}
                            >
                                <path class="chart-sector" d={slice().d} />
                                <Show when={slice().label}>
                                    {(label) => (
                                        <text
                                            class="chart-value chart-slice-label"
                                            x={label().x}
                                            y={label().y}
                                            dy="0.32em"
                                            text-anchor="middle"
                                        >
                                            {slice().percent}
                                        </text>
                                    )}
                                </Show>
                            </g>
                        )}
                    </For>

                    <Show when={centerOn()}>
                        <text
                            class="chart-center"
                            x={layout().cx}
                            y={layout().cy}
                            text-anchor="middle"
                        >
                            <tspan
                                class="chart-center-value"
                                x={layout().cx}
                                dy={centerLabel() ? "-0.1em" : "0.32em"}
                            >
                                {format(layout().total)}
                            </tspan>
                            <Show when={centerLabel()}>
                                <tspan
                                    class="chart-center-label"
                                    x={layout().cx}
                                    dy="1.6em"
                                >
                                    {centerLabel()}
                                </tspan>
                            </Show>
                        </text>
                    </Show>
                </svg>

                <ChartTooltip data={tipData()} tooltip={tip} />
            </div>
        </div>
    );
}
