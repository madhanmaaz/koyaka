import {
    createContext,
    createSignal,
    createUniqueId,
    omit,
    Show,
    untrack,
    useContext,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Placement, Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type TabsVariant = "surface" | "split";
type TabsListVariant = "underline";

// ─── Context ──────────────────────────────────────────────────────────────────

interface TabsContextValue {
    /** Unique per <Tabs>, so ids don't clash when a page has several. */
    id: string;
    active: () => string;
    setActive: (value: string) => void;
}

// Solid 2.0: the context is its own provider, and useContext throws
// ContextNotFoundError when no <Tabs> is mounted above.
const TabsContext = createContext<TabsContextValue>();

function useTabs(): TabsContextValue {
    return useContext(TabsContext);
}

// keeps the user's own handler working (function or [handler, data])
function callHandler<E extends Event>(handler: unknown, e: E) {
    if (typeof handler === "function") {
        handler(e);
    } else if (Array.isArray(handler)) {
        handler[0](handler[1], e);
    }
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface TabsProps extends JSX.HTMLAttributes<HTMLDivElement> {
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;

    variant?: TabsVariant;
    placement?: Placement;
    size?: Size;
    color?: Color;
}

interface TabsListProps extends JSX.HTMLAttributes<HTMLDivElement> {
    variant?: TabsListVariant;
    /** Let the triggers wrap onto several lines. */
    multiline?: boolean;
    /** Triggers share the width of the list equally. */
    fill?: boolean;
}

interface TabsTriggerProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
    value: string;
}

interface TabsContentProps extends JSX.HTMLAttributes<HTMLDivElement> {
    value: string;
}

// ─── Components ───────────────────────────────────────────────────────────────

function Tabs(props: TabsProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(
        props,
        "defaultValue",
        "value",
        "onValueChange",

        "variant",
        "placement",
        "size",
        "color",

        "class",
        "children",
    );

    const id = createUniqueId();

    const isControlled = () => props.value !== undefined;
    // defaultValue only seeds the uncontrolled state, so it is read once on purpose
    const [internalActive, setInternalActive] = createSignal(
        untrack(() => props.defaultValue ?? ""),
    );
    const active = () => (isControlled() ? props.value! : internalActive());

    function setActive(value: string) {
        if (!isControlled()) {
            setInternalActive(value);
        }
        props.onValueChange?.(value);
    }

    return (
        <TabsContext value={{ id, active, setActive }}>
            <div
                {...rest}
                class={[
                    "tabs",
                    props.variant,
                    props.placement,
                    props.size,
                    props.color,
                    props.class,
                ]}
            >
                {props.children}
            </div>
        </TabsContext>
    );
}

function TabsList(props: TabsListProps) {
    const rest = omit(
        props,
        "variant",
        "multiline",
        "fill",

        "class",
        "children",
    );

    return (
        <div
            role="tablist"
            {...rest}
            class={[
                "tabs-list",
                props.variant,
                { multiline: props.multiline, fill: props.fill },
                props.class,
            ]}
        >
            {props.children}
        </div>
    );
}

function TabsTrigger(props: TabsTriggerProps) {
    const rest = omit(
        props,
        "value",
        "disabled",
        "onClick",
        "class",
        "children",
    );

    const { id, active, setActive } = useTabs();
    const isActive = () => active() === props.value;

    const triggerId = () => `${id}-trigger-${props.value}`;
    const panelId = () => `${id}-panel-${props.value}`;

    return (
        <button
            type="button"
            {...rest}
            id={triggerId()}
            role="tab"
            aria-selected={isActive() ? "true" : "false"}
            aria-controls={panelId()}
            disabled={props.disabled}
            class={["tabs-trigger", { active: isActive() }, props.class]}
            onClick={(e) => {
                callHandler(props.onClick, e);
                if (!e.defaultPrevented && !props.disabled) {
                    setActive(props.value);
                }
            }}
        >
            {props.children}
        </button>
    );
}

function TabsContent(props: TabsContentProps) {
    const rest = omit(props, "value", "class", "children");
    const { id, active } = useTabs();

    const triggerId = () => `${id}-trigger-${props.value}`;
    const panelId = () => `${id}-panel-${props.value}`;

    return (
        <Show when={active() === props.value}>
            <div
                tabindex={0}
                {...rest}
                id={panelId()}
                role="tabpanel"
                aria-labelledby={triggerId()}
                class={["tabs-content", "active", props.class]}
            >
                {props.children}
            </div>
        </Show>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Tabs, TabsList, TabsTrigger, TabsContent, useTabs };

export type {
    TabsProps,
    TabsListProps,
    TabsTriggerProps,
    TabsContentProps,
    TabsVariant,
    TabsListVariant,
};
