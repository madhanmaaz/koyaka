import { computeBarLayout, formatCompact, formatFull } from "../helpers/chart-utils.js";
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
 * @typedef {object} Series
 * @property {string} name
 * @property {number[]} data
 * @property {string | string[]} [color]  a Koyaka color word or any CSS color, or a list with one color for each bar
 */

/**
 * @typedef {object} BarChartOptions
 * @property {string[]} labels
 * @property {Series[]} series
 * @property {"vertical" | "horizontal"} [orientation]
 * @property {"grouped" | "stacked"} [mode]
 * @property {number} [height]       px, default 320
 * @property {number} [barRadius]    px, default 4
 * @property {number} [gap]          share of a category left empty, default 0.3
 * @property {number} [barGap]       px between bars of a group, default 4
 * @property {number} [maxBarSize]   px, default 56
 * @property {boolean} [grid]        default true
 * @property {boolean} [legend]      default true when there is more than one series
 * @property {boolean} [tooltip]     default true
 * @property {boolean} [showValues]  grouped mode only, default false
 * @property {boolean} [animate]     default true
 * @property {number} [min]
 * @property {number} [max]
 * @property {(value: number) => string} [format]
 * @property {string} [ariaLabel]
 */

function withDefaults(options) {
    return {
        orientation: "vertical",
        mode: "grouped",
        height: 320,
        barRadius: 4,
        gap: 0.3,
        barGap: 4,
        maxBarSize: 56,
        grid: true,
        tooltip: true,
        showValues: false,
        animate: true,
        format: formatCompact,
        ...options,
    };
}

/**
 * Draws a bar chart inside `container`.
 * @param {HTMLElement} container
 * @param {BarChartOptions} initial
 * @returns {{ update(options: Partial<BarChartOptions>): void, destroy(): void }}
 */
export function createBarChart(container, initial) {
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

        const layout = computeBarLayout({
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
                (layout.horizontal ? " horizontal" : "") +
                (animate ? " animate" : ""),
            viewBox: `0 0 ${width} ${options.height}`,
            width,
            height: options.height,
            role: "group",
            "aria-label": options.ariaLabel ?? "Bar chart",
        });
        stage.prepend(svg);

        const svgDefs = createDefs(svg, prefix);

        const gridLayer = svgEl("g", {}, svg);
        const bandLayer = svgEl("g", {}, svg);
        const barLayer = svgEl("g", {}, svg);
        const textLayer = svgEl("g", {}, svg);
        const hitLayer = svgEl("g", {}, svg);

        // value axis
        const { x0, x1, y0, y1 } = layout.plot;

        for (const tick of layout.ticks) {
            if (tick.line) {
                const cls = "chart-grid" + (tick.zero ? " chart-baseline" : "");

                svgEl(
                    "line",
                    layout.horizontal
                        ? {
                              class: cls,
                              x1: tick.pos,
                              x2: tick.pos,
                              y1: y0,
                              y2: y1,
                          }
                        : {
                              class: cls,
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
                layout.horizontal
                    ? {
                          class: "chart-tick",
                          x: tick.pos,
                          y: y1 + 18,
                          "text-anchor": "middle",
                      }
                    : {
                          class: "chart-tick",
                          x: x0 - 8,
                          y: tick.pos,
                          dy: "0.32em",
                          "text-anchor": "end",
                      },
                textLayer,
            ).textContent = tick.label;
        }

        // category names
        for (const label of layout.categoryLabels) {
            svgEl(
                "text",
                {
                    class: "chart-tick",
                    x: label.x,
                    y: label.y,
                    dy: label.dy,
                    "text-anchor": label.anchor,
                },
                textLayer,
            ).textContent = label.text;
        }

        // bars, highlight and hover area
        for (const category of layout.categories) {
            for (const bar of category.bars) {
                const path = svgEl(
                    "path",
                    {
                        d: bar.d,
                        class: "chart-bar" + (bar.negative ? " negative" : ""),
                    },
                    barLayer,
                );
                paint(
                    path,
                    options.series[bar.seriesIndex],
                    bar.seriesIndex,
                    bar.categoryIndex,
                    svgDefs,
                );
                path.style.animationDelay = `${bar.delay}ms`;

                if (bar.valueLabel) {
                    const text = svgEl(
                        "text",
                        {
                            class: "chart-value",
                            x: bar.valueLabel.x,
                            y: bar.valueLabel.y,
                            dy: bar.valueLabel.dy,
                            "text-anchor": bar.valueLabel.anchor,
                        },
                        textLayer,
                    );
                    text.textContent = bar.valueLabel.text;
                    text.style.animationDelay = `${bar.delay + 300}ms`;
                }
            }

            const band = svgEl(
                "rect",
                { class: "chart-band", ...category.area },
                bandLayer,
            );

            const summary = visible
                .map(
                    ({ series }) =>
                        `${series.name} ${formatFull(series.data[category.index] ?? 0)}`,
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

            bindTooltip(hit, {
                stage,
                tooltip,
                anchor: category.anchor,
                onShow: () => band.classList.add("active"),
                onHide: () => band.classList.remove("active"),
                fill: () =>
                    fillTooltip(tooltip, {
                        title: category.label,
                        category: category.index,
                        rows: visible.map(({ series, index }) => ({
                            series,
                            index,
                            value: series.data[category.index] ?? 0,
                        })),
                        total:
                            options.mode === "stacked" && visible.length > 1
                                ? visible.reduce(
                                      (sum, { series }) =>
                                          sum +
                                          (series.data[category.index] ?? 0),
                                      0,
                                  )
                                : undefined,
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
