import {
    createContext,
    createSignal,
    createUniqueId,
    omit,
    untrack,
    useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────
type AccordionType = "single" | "multiple";
type Variant = "surface" | "split";
type Icon = "icon-chevron" | "icon-disclosure" | "icon-plus";
type IconPlacement = "icon-start" | "icon-end";

// ─── Context ──────────────────────────────────────────────────────────────────
interface AccordionContextValue {
    active: () => string[];
    toggle: (itemValue: string) => void;
    disabled: () => boolean;
}

interface AccordionItemContextValue {
    value: () => string;
    uid: string;
    isActive: () => boolean;
    disabled: () => boolean;
}

// Solid 2.0: the context is its own provider, and useContext throws
// ContextNotFoundError when no provider is mounted, so no manual check is needed.
const AccordionContext = createContext<AccordionContextValue>();
const AccordionItemContext = createContext<AccordionItemContextValue>();

const useAccordion = () => useContext(AccordionContext);
const useAccordionItem = () => useContext(AccordionItemContext);

// ─── Props ────────────────────────────────────────────────────────────────────
interface AccordionProps extends JSX.HTMLAttributes<HTMLDivElement> {
    type?: AccordionType;
    variant?: Variant;
    icon?: Icon;
    iconPlacement?: IconPlacement;
    size?: Size;

    defaultValue?: string[];
    value?: string[];
    onValueChange?: (value: string[]) => void;

    disabled?: boolean;
}

interface AccordionItemProps extends JSX.HTMLAttributes<HTMLDivElement> {
    value: string;
    disabled?: boolean;
}

interface AccordionTriggerProps extends JSX.HTMLAttributes<HTMLButtonElement> {}
interface AccordionContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}

function toggleSingle(current: string[], itemValue: string): string[] {
    return current.includes(itemValue) ? [] : [itemValue];
}

function toggleMultiple(current: string[], itemValue: string): string[] {
    return current.includes(itemValue)
        ? current.filter((v) => v !== itemValue)
        : [...current, itemValue];
}

// ─── Components ────────────────────────────────────────────────────────────────

function Accordion(props: AccordionProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(
        props,
        "type",
        "variant",
        "icon",
        "iconPlacement",
        "size",

        "defaultValue",
        "value",
        "onValueChange",

        "disabled",

        "class",
        "children",
    );

    // defaultValue only seeds the uncontrolled state, so it is read once on purpose
    const [internalActive, setInternalActive] = createSignal<string[]>(
        untrack(() => props.defaultValue ?? []),
    );

    const isControlled = () => props.value !== undefined;
    const type = () => props.type ?? "multiple";
    const active = () => (isControlled() ? props.value! : internalActive());

    function toggle(itemValue: string) {
        const next =
            type() === "single"
                ? toggleSingle(active(), itemValue)
                : toggleMultiple(active(), itemValue);

        if (!isControlled()) {
            setInternalActive(next);
        }

        props.onValueChange?.(next);
    }

    return (
        <AccordionContext
            value={{
                active,
                toggle,
                disabled: () => props.disabled ?? false,
            }}
        >
            <div
                class={[
                    "accordion",
                    props.variant,
                    props.icon,
                    props.iconPlacement,
                    props.size,
                    props.class,
                ]}
                {...rest}
            >
                {props.children}
            </div>
        </AccordionContext>
    );
}

function AccordionItem(props: AccordionItemProps) {
    const rest = omit(props, "value", "disabled", "class", "children");

    const { active, disabled: accordionDisabled } = useAccordion();
    const uid = createUniqueId();
    const value = () => props.value ?? uid;
    const isActive = () => active().includes(value());
    const disabled = () => accordionDisabled() || (props.disabled ?? false);

    return (
        <AccordionItemContext value={{ value, uid, isActive, disabled }}>
            <div
                class={[
                    "accordion-item",
                    props.class,
                    { active: isActive(), disabled: disabled() },
                ]}
                aria-disabled={disabled() ? "true" : undefined}
                {...rest}
            >
                {props.children}
            </div>
        </AccordionItemContext>
    );
}

function AccordionTrigger(props: AccordionTriggerProps) {
    const rest = omit(props, "class", "children");

    const { toggle } = useAccordion();
    const { value, uid, isActive, disabled } = useAccordionItem();

    return (
        <button
            id={`accordion-trigger-${uid}`}
            class={["accordion-trigger", props.class, { disabled: disabled() }]}
            onClick={() => !disabled() && toggle(value())}
            aria-expanded={isActive() ? "true" : "false"}
            aria-controls={`accordion-content-${uid}`}
            disabled={disabled()}
            type="button"
            {...rest}
        >
            {props.children}
        </button>
    );
}

function AccordionContent(props: AccordionContentProps) {
    const rest = omit(props, "class", "children");

    const { uid, isActive } = useAccordionItem();

    return (
        <div
            id={`accordion-content-${uid}`}
            role="region"
            aria-labelledby={`accordion-trigger-${uid}`}
            class={["accordion-content", props.class]}
            aria-hidden={isActive() ? "false" : "true"}
            {...rest}
        >
            <div class="accordion-body">{props.children}</div>
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };

export type {
    AccordionProps,
    AccordionItemProps,
    AccordionTriggerProps,
    AccordionContentProps,
};
