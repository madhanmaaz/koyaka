import { computePieLayout, formatCompact, formatFull } from "../helpers/chart-utils.js";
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
 * @typedef {object} Slice
 * @property {string} name
 * @property {number} value
 * @property {string} [color]  a Koyaka color word or any CSS color or gradient
 */

/**
 * @typedef {object} PieChartOptions
 * @property {Slice[]} data
 * @property {number} [inner]         0 is a pie, up to 0.9 is a donut. Default 0
 * @property {number} [startAngle]    degrees, 0 is 12 o'clock. Default 0
 * @property {boolean} [labels]       percent on slices of 6% or more, default false
 * @property {boolean} [center]       donut only: the total in the middle, default true
 * @property {string} [centerLabel]   small text under the total, default "Total"
 * @property {number} [height]        px, default 320
 * @property {boolean} [legend]       default true
 * @property {boolean} [tooltip]      default true
 * @property {boolean} [animate]      default true
 * @property {(value: number) => string} [format]
 * @property {string} [ariaLabel]
 */

function withDefaults(options) {
    return {
        inner: 0,
        startAngle: 0,
        labels: false,
        center: true,
        centerLabel: "Total",
        height: 320,
        legend: true,
        tooltip: true,
        animate: true,
        format: formatCompact,
        ...options,
    };
}

/**
 * Draws a pie or donut chart inside `container`.
 * @param {HTMLElement} container
 * @param {PieChartOptions} initial
 * @returns {{ update(options: Partial<PieChartOptions>): void, destroy(): void }}
 */
export function createPieChart(container, initial) {
    let options = withDefaults(initial);
    let animate = options.animate;
    let lastWidth = 0;
    let svg = null;
    const hidden = new Set();
    const prefix = nextChartId();
    const { legendEl, stage, tooltip } = mountChart(container);

    function renderLegendNow() {
        renderLegend(legendEl, {
            series: options.data,
            hidden,
            show: options.legend,
            onToggle(index) {
                if (hidden.has(index)) hidden.delete(index);
                else if (hidden.size < options.data.length - 1)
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

        const layout = computePieLayout({
            ...options,
            width,
            data: options.data
                .map((slice, index) => ({ value: slice.value, index }))
                .filter(({ index }) => !hidden.has(index)),
        });

        svg?.remove();
        svg = svgEl("svg", {
            class: "chart-svg" + (animate ? " animate" : ""),
            viewBox: `0 0 ${width} ${options.height}`,
            width,
            height: options.height,
            role: "group",
            "aria-label": options.ariaLabel ?? "Pie chart",
        });
        stage.prepend(svg);

        const defs = createDefs(svg, prefix);
        const groups = [];

        for (const slice of layout.slices) {
            const item = options.data[slice.index];

            const group = svgEl(
                "g",
                {
                    class: "chart-slice",
                    tabindex: options.tooltip ? 0 : undefined,
                    role: "img",
                    "aria-label": `${item.name}: ${formatFull(item.value)} (${slice.percent})`,
                },
                svg,
            );
            paint(group, item, slice.index, undefined, defs);
            group.style.setProperty("--chart-dx", `${slice.dx}px`);
            group.style.setProperty("--chart-dy", `${slice.dy}px`);
            group.style.transformOrigin = `${layout.cx}px ${layout.cy}px`;
            group.style.animationDelay = `${slice.delay}ms`;
            groups.push(group);

            svgEl("path", { class: "chart-sector", d: slice.d }, group);

            if (slice.label) {
                svgEl(
                    "text",
                    {
                        class: "chart-value chart-slice-label",
                        x: slice.label.x,
                        y: slice.label.y,
                        dy: "0.32em",
                        "text-anchor": "middle",
                    },
                    group,
                ).textContent = slice.percent;
            }

            if (!options.tooltip) continue;

            bindTooltip(group, {
                stage,
                tooltip,
                anchor: slice.anchor,
                onShow: () => {
                    svg.classList.add("has-active");
                    group.classList.add("active");
                },
                onHide: () => {
                    svg.classList.remove("has-active");
                    group.classList.remove("active");
                },
                fill: () =>
                    fillTooltip(tooltip, {
                        title: item.name,
                        rows: [
                            {
                                series: { name: "Value", color: item.color },
                                index: slice.index,
                                text: `${formatFull(item.value)} (${slice.percent})`,
                            },
                        ],
                    }),
            });
        }

        if (layout.inner > 0 && options.center) {
            const total = svgEl(
                "text",
                {
                    class: "chart-center",
                    x: layout.cx,
                    y: layout.cy,
                    "text-anchor": "middle",
                },
                svg,
            );
            svgEl(
                "tspan",
                {
                    class: "chart-center-value",
                    x: layout.cx,
                    dy: options.centerLabel ? "-0.1em" : "0.32em",
                },
                total,
            ).textContent = options.format(layout.total);

            if (options.centerLabel) {
                svgEl(
                    "tspan",
                    { class: "chart-center-label", x: layout.cx, dy: "1.6em" },
                    total,
                ).textContent = options.centerLabel;
            }
        }

        // after the first draw, later draws (resize, legend) stay still
        animate = false;
    }

    renderLegendNow();
    renderChart();
    const stop = watchWidth(stage, renderChart, () => lastWidth);

    return {
        update(next) {
            options = withDefaults({ ...options, ...next });

            if (next.data !== undefined) {
                hidden.clear();
                animate = options.animate;
            } else {
                animate = false;
            }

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
