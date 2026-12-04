import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Variant = "soft" | "outline" | "faded";

// ─── Props ────────────────────────────────────────────────────────────────────

interface SelectProps extends JSX.SelectHTMLAttributes<HTMLSelectElement> {
    variant?: Variant | Variant[];
    size?: Size;
    color?: Color;
}

interface SelectOptionProps extends JSX.OptionHTMLAttributes<HTMLOptionElement> {}
interface SelectOptionGroupProps extends JSX.OptgroupHTMLAttributes<HTMLOptGroupElement> {}

// ─── Components ───────────────────────────────────────────────────────────────

function Select(props: SelectProps) {
    const rest = omit(props, "variant", "size", "color", "class", "children");

    return (
        <select
            {...rest}
            class={[
                "select",
                props.variant,
                props.size,
                props.color,
                props.class,
            ]}
        >
            {props.children}
        </select>
    );
}

function SelectOption(props: SelectOptionProps) {
    const rest = omit(props, "class", "children");

    return (
        <option {...rest} class={["select-option", props.class]}>
            {props.children}
        </option>
    );
}

function SelectOptionGroup(props: SelectOptionGroupProps) {
    const rest = omit(props, "class", "children");

    return (
        <optgroup {...rest} class={["select-option-group", props.class]}>
            {props.children}
        </optgroup>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Select, SelectOption, SelectOptionGroup };

export type {
    SelectProps,
    SelectOptionProps,
    SelectOptionGroupProps,
    Variant as SelectVariant,
};
