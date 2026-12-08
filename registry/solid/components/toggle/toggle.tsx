import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { ButtonVariant } from "../button";

import type { Color, SizeVariant } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ToggleProps extends Omit<
    JSX.HTMLAttributes<HTMLDivElement>,
    "onChange"
> {
    type?: "checkbox" | "radio";
    variant?: ButtonVariant;
    size?: SizeVariant;
    color?: Color;
    disabled?: boolean;
    loading?: boolean;

    // form
    name?: string;
    value?: string;

    // controlled (checked) or uncontrolled (defaultChecked)
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (checked: boolean, event: Event) => void;

    groupItem?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

function Toggle(props: ToggleProps) {
    const rest = omit(
        props,
        "type",
        "variant",
        "size",
        "color",
        "disabled",
        "loading",
        "name",
        "value",
        "checked",
        "defaultChecked",
        "onChange",
        "aria-label",
        "class",
        "children",
        "groupItem",
    );

    const isControlled = () => props.checked !== undefined;
    const isDisabled = () => Boolean(props.disabled || props.loading);

    return (
        <div
            {...rest}
            class={["toggle", props.class]}
            aria-busy={props.loading || undefined}
        >
            <input
                type={props.type ?? "checkbox"}
                name={props.name}
                value={props.value || ""}
                checked={isControlled() ? props.checked : props.defaultChecked}
                disabled={isDisabled()}
                aria-label={props["aria-label"]}
                onChange={(event) =>
                    props.onChange?.(event.currentTarget.checked, event)
                }
            />
            <span
                class={[
                    "button",
                    props.variant,
                    props.size,
                    props.color,
                    { loading: props.loading },
                    { disabled: props.disabled },
                    { "group-item": props.groupItem },
                ]}
            >
                {props.children}
            </span>
        </div>
    );
}

export { Toggle };

export type { ToggleProps, ButtonVariant as ToggleVariant };
