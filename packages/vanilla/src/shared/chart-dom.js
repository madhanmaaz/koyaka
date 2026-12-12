import { formatFull, seriesColor } from "../helpers/chart-utils.js";

// DOM parts every chart shares: SVG and HTML builders, gradients, the legend
// and the tooltip. A chart type (bar.js, line.js, ...) only draws its shapes.

const NS = "http://www.w3.org/2000/svg";

export function svgEl(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);

    for (const name in attrs) {
        if (attrs[name] !== undefined) node.setAttribute(name, attrs[name]);
    }

    if (parent) parent.append(node);
    return node;
}

export function htmlEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

let uid = 0;

export const nextChartId = () => `chart-gradient-${++uid}`;

/**
 * The <defs> of one drawing. `box` (x0, y0, x1, y1) makes gradients span that
 * area instead of each shape, which a line needs: a flat line has no height to
 * spread a gradient over.
 */
export function createDefs(svg, prefix, box) {
    return { element: svgEl("defs", {}, svg), ids: new Map(), prefix, box };
}

// a CSS gradient becomes an SVG gradient in the chart's <defs>, once per color
function addGradient(defs, css, gradient) {
    let id = defs.ids.get(css);

    if (!id) {
        id = `${defs.prefix}-${defs.ids.size}`;
        defs.ids.set(css, id);

        const { x1, y1, x2, y2, stops } = gradient;
        const { box } = defs;

        const attrs = box
            ? {
                  id,
                  gradientUnits: "userSpaceOnUse",
                  x1: box.x0 + x1 * (box.x1 - box.x0),
                  x2: box.x0 + x2 * (box.x1 - box.x0),
                  y1: box.y0 + y1 * (box.y1 - box.y0),
                  y2: box.y0 + y2 * (box.y1 - box.y0),
              }
            : { id, x1, y1, x2, y2 };

        const element = svgEl("linearGradient", attrs, defs.element);

        for (const stop of stops) {
            const node = svgEl("stop", { offset: stop.offset }, element);
            node.style.setProperty("stop-color", stop.color);
        }
    }

    return id;
}

// A color word is a class, any other color sets --chart-color. A gradient also
// sets --chart-fill, which is what an SVG shape can paint with. Legend and
// tooltip swatches are HTML, so they use the CSS gradient as it is.
export function paint(node, series, index, category, defs) {
    const { word, css, gradient } = seriesColor(series.color, index, category);

    if (word) node.classList.add(word);
    if (!css) return;

    node.style.setProperty("--chart-color", css);

    if (!gradient) return;

    if (defs) {
        node.style.setProperty(
            "--chart-fill",
            `url(#${addGradient(defs, css, gradient)})`,
        );
    } else {
        node.style.setProperty(
            "--chart-border",
            "color-mix(in oklch, currentColor 50%, transparent)",
        );
    }
}

/** The frame: legend, stage and tooltip. The chart draws its SVG into the stage. */
export function mountChart(container) {
    container.classList.add("chart");

    const legendEl = htmlEl("div", "chart-legend");
    const stage = htmlEl("div", "chart-stage");
    const tooltip = htmlEl("div", "chart-tooltip");

    stage.append(tooltip);
    container.append(legendEl, stage);

    return { legendEl, stage, tooltip };
}

/** One button for each series. `onToggle(index)` runs on click. */
export function renderLegend(legendEl, { series, hidden, show, onToggle }) {
    legendEl.replaceChildren();
    legendEl.hidden = !show;
    if (!show) return;

    series.forEach((item, index) => {
        const button = htmlEl("button", "chart-legend-item");
        button.type = "button";
        button.setAttribute("aria-pressed", String(!hidden.has(index)));

        const swatch = htmlEl("span", "chart-swatch");
        paint(swatch, item, index);
        button.append(swatch, htmlEl("span", "", item.name));
        button.addEventListener("click", () => onToggle(index));

        legendEl.append(button);
    });
}

/**
 * Fills the tooltip. `rows` are { series, index, value } and `value` may be
 * null for a gap. `text` replaces the written value. `total` adds a Total row.
 */
export function fillTooltip(tooltip, { title, rows, category, total }) {
    tooltip.replaceChildren(htmlEl("div", "chart-tooltip-title", title));

    for (const { series, index, value, text } of rows) {
        const swatch = htmlEl("span", "chart-swatch");
        paint(swatch, series, index, category);

        const row = htmlEl("div", "chart-tooltip-row");
        row.append(
            swatch,
            htmlEl("span", "chart-tooltip-name", series.name),
            htmlEl(
                "span",
                "chart-tooltip-value",
                text ?? (value == null ? "–" : formatFull(value)),
            ),
        );
        tooltip.append(row);
    }

    if (total !== undefined) {
        const row = htmlEl("div", "chart-tooltip-row chart-tooltip-total");
        row.append(
            htmlEl("span", "chart-tooltip-name", "Total"),
            htmlEl("span", "chart-tooltip-value", formatFull(total)),
        );
        tooltip.append(row);
    }
}

/**
 * Shows the tooltip while `hit` is hovered or focused. It sits next to the
 * pointer and flips when it would leave the stage.
 * `fill()` writes the content, `onShow` and `onHide` highlight the chart.
 */
export function bindTooltip(
    hit,
    { stage, tooltip, anchor, fill, onShow, onHide },
) {
    const show = (clientX, clientY) => {
        onShow?.();
        fill();
        tooltip.classList.add("active");

        const box = stage.getBoundingClientRect();
        const px = clientX === undefined ? anchor.x : clientX - box.left;
        const py = clientY === undefined ? anchor.y : clientY - box.top;
        const tw = tooltip.offsetWidth;
        const th = tooltip.offsetHeight;

        let left = px + 14;
        let top = py + 14;
        if (left + tw > box.width) left = px - tw - 14;
        if (top + th > box.height) top = py - th - 14;

        tooltip.style.transform = `translate(${Math.max(0, left)}px, ${Math.max(0, top)}px)`;
    };

    const hide = () => {
        onHide?.();
        tooltip.classList.remove("active");
    };

    hit.addEventListener("pointerenter", (e) => show(e.clientX, e.clientY));
    hit.addEventListener("pointermove", (e) => show(e.clientX, e.clientY));
    hit.addEventListener("pointerleave", hide);
    hit.addEventListener("focus", () => show());
    hit.addEventListener("blur", hide);
}

/** Redraws when the width changes, not on every frame. Returns the stop function. */
export function watchWidth(stage, draw, lastWidth) {
    let frame = 0;

    const observer = new ResizeObserver(() => {
        if (stage.clientWidth === lastWidth()) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
    });
    observer.observe(stage);

    return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
    };
}
