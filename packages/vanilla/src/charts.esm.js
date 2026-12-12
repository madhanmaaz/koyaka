import { createBarChart } from "./charts/bar.js";
import { createLineChart } from "./charts/line.js";
import { createPieChart } from "./charts/pie.js";
import { createRadarChart } from "./charts/radar.js";

const root = (window.Koyaka = window.Koyaka || {});
root.charts = Object.assign(root.charts || {}, {
    bar: createBarChart,
    line: createLineChart,
    pie: createPieChart,
    radar: createRadarChart,
});

export default {
    createBarChart,
    createLineChart,
    createPieChart,
    createRadarChart,
};
