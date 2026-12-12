import {
    computeLineLayout,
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
 * @typedef {object} LineSeries
 * @property {string} name
 * @property {(number | null)[]} data  null leaves a gap in the line
 * @property {string} [color]          a Koyaka color word or any CSS color or gradient
 */

/**
 * @typedef {object} LineChartOptions
 * @property {string[]} labels
 * @property {LineSeries[]} series
 * @property {"linear" | "smooth" | "step"} [curve]  default "linear"
 * @property {boolean} [area]         fill under the line, default false
 * @property {boolean} [points]       dots on every value, default true up to 24 values
 * @property {number} [strokeWidth]   px, default 2
 * @property {number} [height]        px, default 320
 * @property {boolean} [grid]         default true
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
        curve: "linear",
        area: false,
        strokeWidth: 2,
        height: 320,
        grid: true,
        tooltip: true,
        animate: true,
        format: formatCompact,
        ...options,
    };
}

/**
 * Draws a line chart inside `container`.
 * @param {HTMLElement} container
 * @param {LineChartOptions} initial
 * @returns {{ update(options: Partial<LineChartOptions>): void, destroy(): void }}
 */
export function createLineChart(container, initial) {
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

        const layout = computeLineLayout({
            ...options,
            width,
            series: visible.map(({ series, index }) => ({
                data: series.data,
                index,
            })),
        });

        const showPoints = options.points ?? options.labels.length <= 24;

        svg?.remove();
        svg = svgEl("svg", {
            class:
                "chart-svg" +
                (animate ? " animate" : "") +
                (showPoints ? "" : " no-points"),
            viewBox: `0 0 ${width} ${options.height}`,
            width,
            height: options.height,
            role: "group",
            "aria-label": options.ariaLabel ?? "Line chart",
        });
        svg.style.setProperty(
            "--chart-stroke-width",
            `${options.strokeWidth}px`,
        );
        stage.prepend(svg);

        const { x0, x1, y0, y1 } = layout.plot;
        const defs = createDefs(svg, prefix, { x0, y0, x1, y1 });

        const gridLayer = svgEl("g", {}, svg);
        const bandLayer = svgEl("g", {}, svg);
        const lineLayer = svgEl("g", {}, svg);
        const textLayer = svgEl("g", {}, svg);
        const hitLayer = svgEl("g", {}, svg);

        for (const tick of layout.ticks) {
            if (tick.line) {
                svgEl(
                    "line",
                    {
                        class:
                            "chart-grid" + (tick.zero ? " chart-baseline" : ""),
                        x1: x0,
                        x2: x1,
                        y1: tick.pos,
                        y2: tick.pos,
                    },
                    gridLayer,
                );
            }

            svgEl(
                "text",
                {
                    class: "chart-tick",
                    x: x0 - 8,
                    y: tick.pos,
                    dy: "0.32em",
                    "text-anchor": "end",
                },
                textLayer,
            ).textContent = tick.label;
        }

        for (const label of layout.categoryLabels) {
            svgEl(
                "text",
                {
                    class: "chart-tick",
                    x: label.x,
                    y: label.y,
                    "text-anchor": label.anchor,
                },
                textLayer,
            ).textContent = label.text;
        }

        // one group for each series: it holds the color, the line, area and dots
        const dots = [];

        for (const item of layout.lines) {
            const group = svgEl("g", { class: "chart-series" }, lineLayer);
            paint(
                group,
                options.series[item.index],
                item.index,
                undefined,
                defs,
            );

            if (item.area)
                svgEl("path", { class: "chart-area", d: item.area }, group);
            if (item.line)
                svgEl(
                    "path",
                    { class: "chart-line", d: item.line, pathLength: 1 },
                    group,
                );

            for (const point of item.points) {
                const dot = svgEl(
                    "circle",
                    { class: "chart-point", cx: point.x, cy: point.y, r: 3.5 },
                    group,
                );
                dot.style.animationDelay = `${point.delay + 200}ms`;
                dots.push({ dot, categoryIndex: point.categoryIndex });
            }
        }

        for (const category of layout.categories) {
            const band = svgEl(
                "rect",
                { class: "chart-band", ...category.area },
                bandLayer,
            );

            const summary = visible
                .map(
                    ({ series }) =>
                        `${series.name} ${series.data[category.index] == null ? "no data" : formatFull(series.data[category.index])}`,
                )
                .join(", ");

            const hit = svgEl(
                "rect",
                {
                    class: "chart-hit",
                    ...category.area,
                    tabindex: options.tooltip ? 0 : undefined,
                    role: "img",
                    "aria-label": `${category.label}: ${summary}`,
                },
                hitLayer,
            );

            if (!options.tooltip) continue;

            const mark = (on) => {
                band.classList.toggle("active", on);
                for (const { dot, categoryIndex } of dots) {
                    if (categoryIndex === category.index)
                        dot.classList.toggle("active", on);
                }
            };

            bindTooltip(hit, {
                stage,
                tooltip,
                anchor: category.anchor,
                onShow: () => mark(true),
                onHide: () => mark(false),
                fill: () =>
                    fillTooltip(tooltip, {
                        title: category.label,
                        category: undefined,
                        rows: visible.map(({ series, index }) => ({
                            series,
                            index,
                            value: series.data[category.index] ?? null,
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
