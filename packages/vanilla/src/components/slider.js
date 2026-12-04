import { setKoyaka } from "../helpers/dom.js";
import { addEvent, emitEvent, EVENT_VALUE_CHANGE } from "../helpers/events.js";
import { createCleanup } from "../helpers/cleanup.js";

export function sliderHandler(slider) {
    const onCleanup = createCleanup(slider);

    // the wrapper holds one or more range inputs
    const inputs = [...slider.querySelectorAll("input")];
    if (!inputs.length) return;

    const toPercent = (input) => {
        const min = input.min === "" ? 0 : +input.min;
        const max = input.max === "" ? 100 : +input.max;

        return max === min
            ? 0
            : ((input.valueAsNumber - min) / (max - min)) * 100;
    };

    // the fill of a wrapper runs from the lowest to the highest thumb,
    // a single thumb fills from the start of the track
    function syncFill() {
        const percents = inputs.map(toPercent);

        slider.style.setProperty(
            "--slider-start",
            percents.length === 1 ? 0 : Math.min(...percents),
        );
        slider.style.setProperty("--slider-end", Math.max(...percents));
    }

    // one input gives a number, several give an array in input order
    function getValue() {
        const values = inputs.map((input) => input.valueAsNumber);

        return values.length === 1 ? values[0] : values;
    }

    onCleanup(
        addEvent(slider, "input", () => {
            syncFill();
            emitEvent(slider, EVENT_VALUE_CHANGE, getValue());
        }),
    );

    syncFill();

    setKoyaka(slider, {
        getValue,
        setValue(value) {
            const values = Array.isArray(value) ? value : [value];

            inputs.forEach((input, index) => {
                if (values[index] !== undefined) input.value = values[index];
            });

            syncFill();
        },
        disabled(value = true) {
            inputs.forEach((input) => {
                input.disabled = value;
            });
        },
    });
}
