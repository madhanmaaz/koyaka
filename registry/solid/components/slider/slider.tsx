import { createSignal, For, omit, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Color, Size } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface SliderProps extends Omit<
    JSX.InputHTMLAttributes<HTMLInputElement>,
    "type"
> {
    size?: Size;
    color?: Color;
}

interface SliderRangeProps extends Omit<
    JSX.HTMLAttributes<HTMLDivElement>,
    "onChange"
> {
    /** One value per thumb, for an uncontrolled slider. Defaults to one thumb at 0. */
    defaultValue?: number[];
    /** One value per thumb, for a controlled slider. */
    value?: number[];
    onChange?: (value: number[]) => void;

    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    /** Accessible name of each thumb, in the same order as the values. */
    labels?: string[];

    size?: Size;
    color?: Color;
}

// ─── Components ───────────────────────────────────────────────────────────────

function Slider(props: SliderProps) {
    const rest = omit(props, "size", "color", "class");

    return (
        <input
            type="range"
            class={["slider", props.size, props.color, props.class]}
            {...rest}
        />
    );
}

function SliderRange(props: SliderRangeProps) {
    const rest = omit(
        props,
        "defaultValue",
        "value",
        "onChange",
        "min",
        "max",
        "step",
        "disabled",
        "labels",
        "size",
        "color",
        "class",
        "style",
        "children",
    );

    const min = () => props.min ?? 0;
    const max = () => props.max ?? 100;

    // initial value only, so it is read untracked
    const [internal, setInternal] = createSignal<number[]>(
        untrack(() => props.defaultValue ?? [0]),
    );

    const isControlled = () => props.value !== undefined;
    const values = () => props.value ?? internal();

    const percent = (value: number) =>
        max() === min() ? 0 : ((value - min()) / (max() - min())) * 100;

    // the fill runs from the lowest to the highest thumb;
    // a single thumb fills from the start of the track
    const start = () =>
        values().length === 1 ? 0 : Math.min(...values().map(percent));
    const end = () => Math.max(...values().map(percent));

    function update(index: number, value: number) {
        const next = values().map((v, i) => (i === index ? value : v));

        if (!isControlled()) setInternal(next);
        props.onChange?.(next);
    }

    return (
        <div
            {...rest}
            class={["slider", props.size, props.color, props.class]}
            style={{
                ...(typeof props.style === "object" ? props.style : {}),
                "--slider-start": String(start()),
                "--slider-end": String(end()),
            }}
        >
            {/* not keyed: the inputs stay in place while a value changes */}
            <For each={values()} keyed={false}>
                {(value, index) => (
                    <input
                        type="range"
                        min={min()}
                        max={max()}
                        step={props.step}
                        disabled={props.disabled}
                        aria-label={props.labels?.[index]}
                        value={value()}
                        onInput={(e) =>
                            update(index, e.currentTarget.valueAsNumber)
                        }
                    />
                )}
            </For>
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Slider, SliderRange };

export type { SliderProps, SliderRangeProps };
