import {
    computeRadarLayout,
    formatCompact,
    formatFull,
} from "../helpers/chart-utils.js";
import {
    bindTooltip,
    createDefs,
    fillTooltip,
    mountChart,
    nextChartId,
    paint,
    renderLegend,
    svgEl,
    watchWidth,
} from "../shared/chart-dom.js";

/**
 * @typedef {object} RadarSeries
 * @property {string} name
 * @property {(number | null)[]} data  one value for each label
 * @property {string} [color]          a Koyaka color word or any CSS color or gradient
 */

/**
 * @typedef {object} RadarChartOptions
 * @property {string[]} labels        one for each axis, at least 3
 * @property {RadarSeries[]} series
 * @property {"polygon" | "circle"} [grid]  shape of the rings, default "polygon"
 * @property {boolean} [area]         fill the shapes, default true
 * @property {boolean} [points]       dots on every value, default true
 * @property {number} [strokeWidth]   px, default 2
 * @property {number} [height]        px, default 360
 * @property {boolean} [legend]       default true when there is more than one series
 * @property {boolean} [tooltip]      default true
 * @property {boolean} [animate]      default true
 * @property {number} [min]
 * @property {number} [max]
 * @property {(value: number) => string} [format]
 * @property {string} [ariaLabel]
 */

function withDefaults(options) {
    return {
        grid: "polygon",
        area: true,
        points: true,
        strokeWidth: 2,
        height: 360,
        tooltip: true,
        animate: true,
        format: formatCompact,
        ...options,
    };
}

/**
 * Draws a radar chart inside `container`.
 * @param {HTMLElement} container
 * @param {RadarChartOptions} initial
 * @returns {{ update(options: Partial<RadarChartOptions>): void, destroy(): void }}
 */
export function createRadarChart(container, initial) {
    let options = withDefaults(initial);
    let animate = options.animate;
    let lastWidth = 0;
    let svg = null;
    const hidden = new Set();
    const prefix = nextChartId();
    const { legendEl, stage, tooltip } = mountChart(container);

    function renderLegendNow() {
        renderLegend(legendEl, {
            series: options.series,
            hidden,
            show: options.legend ?? options.series.length > 1,
            onToggle(index) {
                if (hidden.has(index)) hidden.delete(index);
                else if (hidden.size < options.series.length - 1)
                    hidden.add(index);

                animate = false;
                renderLegendNow();
                renderChart();
            },
        });
    }

    function renderChart() {
        const width = Math.max(
            240,
            stage.clientWidth || container.clientWidth || 600,
        );
        lastWidth = stage.clientWidth;

        const visible = options.series
            .map((series, index) => ({ series, index }))
            .filter(({ index }) => !hidden.has(index));

        const layout = computeRadarLayout({
            ...options,
            width,
            series: visible.map(({ series, index }) => ({
                data: series.data,
                index,
            })),
        });

        svg?.remove();
        svg = svgEl("svg", {
            class:
                "chart-svg" +
                (animate ? " animate" : "") +
                (options.points ? "" : " no-points"),
            viewBox: `0 0 ${width} ${options.height}`,
            width,
            height: options.height,
            role: "group",
            "aria-label": options.ariaLabel ?? "Radar chart",
        });
        svg.style.setProperty(
            "--chart-stroke-width",
            `${options.strokeWidth}px`,
        );
        stage.prepend(svg);

        const { cx, cy, radius } = layout;
        const defs = createDefs(svg, prefix, {
            x0: cx - radius,
            y0: cy - radius,
            x1: cx + radius,
            y1: cy + radius,
        });

        const gridLayer = svgEl("g", {}, svg);
        const shapeLayer = svgEl("g", {}, svg);
        const textLayer = svgEl("g", {}, svg);
        const hitLayer = svgEl("g", {}, svg);

        for (const ring of layout.rings) {
            svgEl(
                "path",
                { class: "chart-grid chart-ring", d: ring.d },
                gridLayer,
            );
            svgEl(
                "text",
                {
                    class: "chart-tick",
                    x: cx + 5,
                    y: cy - ring.r + 11,
                    "text-anchor": "start",
                },
                textLayer,
            ).textContent = ring.label;
        }

        const spokes = layout.axes.map((axis) =>
            svgEl(
                "line",
                {
                    class: "chart-grid chart-spoke",
                    x1: axis.x,
                    y1: axis.y,
                    x2: axis.x2,
                    y2: axis.y2,
                },
                gridLayer,
            ),
        );

        for (const axis of layout.axes) {
            svgEl(
                "text",
                {
                    class: "chart-tick chart-axis",
                    x: axis.text.x,
                    y: axis.text.y,
                    dy: axis.text.dy,
                    "text-anchor": axis.text.anchor,
                },
                textLayer,
            ).textContent = axis.label;
        }

        const dots = [];

        for (const shape of layout.shapes) {
            const group = svgEl("g", { class: "chart-series" }, shapeLayer);
            group.style.transformOrigin = `${cx}px ${cy}px`;
            paint(
                group,
                options.series[shape.index],
                shape.index,
                undefined,
                defs,
            );

            if (options.area)
                svgEl("path", { class: "chart-radar-area", d: shape.d }, group);
            svgEl("path", { class: "chart-radar-line", d: shape.d }, group);

            for (const point of shape.points) {
                const dot = svgEl(
                    "circle",
                    {
                        class: "chart-radar-point",
                        cx: point.x,
                        cy: point.y,
                        r: 3.5,
                    },
                    group,
                );
                dot.style.animationDelay = `${point.delay}ms`;
                dots.push({ dot, axisIndex: point.axisIndex });
            }
        }

        for (const axis of layout.axes) {
            const summary = visible
                .map(
                    ({ series }) =>
                        `${series.name} ${series.data[axis.index] == null ? "no data" : formatFull(series.data[axis.index])}`,
                )
                .join(", ");

            const hit = svgEl(
                "path",
                {
                    class: "chart-hit",
                    d: axis.hit,
                    tabindex: options.tooltip ? 0 : undefined,
                    role: "img",
                    "aria-label": `${axis.label}: ${summary}`,
                },
                hitLayer,
            );

            if (!options.tooltip) continue;

            const mark = (on) => {
                spokes[axis.index].classList.toggle("active", on);
                for (const { dot, axisIndex } of dots) {
                    if (axisIndex === axis.index)
                        dot.classList.toggle("active", on);
                }
            };

            bindTooltip(hit, {
                stage,
                tooltip,
                anchor: axis.anchor,
                onShow: () => mark(true),
                onHide: () => mark(false),
                fill: () =>
                    fillTooltip(tooltip, {
                        title: axis.label,
                        rows: visible.map(({ series, index }) => ({
                            series,
                            index,
                            value: series.data[axis.index] ?? null,
                        })),
                    }),
            });
        }

        // after the first draw, later draws (resize, legend) stay still
        animate = false;
    }

    renderLegendNow();
    renderChart();
    const stop = watchWidth(stage, renderChart, () => lastWidth);

    return {
        update(next) {
            const data = next.series !== undefined || next.labels !== undefined;
            options = withDefaults({ ...options, ...next });

            if (next.series !== undefined) hidden.clear();
            animate = data && options.animate;

            renderLegendNow();
            renderChart();
        },

        destroy() {
            stop();
            container.replaceChildren();
            container.classList.remove("chart");
        },
    };
}
