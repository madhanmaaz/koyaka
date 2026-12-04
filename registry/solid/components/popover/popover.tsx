import { createContext, createUniqueId, omit, useContext } from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

import { FloatingEngine, useFloating } from "../../shared/floatingEngine";
import type { FloatingEngineProps } from "../../shared/floatingEngine";

// ─── Props ────────────────────────────────────────────────────────────────────

interface PopoverProps
    extends
        Omit<JSX.HTMLAttributes<HTMLDivElement>, keyof FloatingEngineProps>,
        Omit<FloatingEngineProps, "ignoreTrigger" | "onClickShouldClose"> {}

type PopoverTriggerProps = JSX.ButtonHTMLAttributes<HTMLButtonElement>;
type PopoverContentProps = JSX.HTMLAttributes<HTMLDivElement>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Keeps the user's own handler working (function or [handler, data])
function callHandler<E extends Event>(handler: unknown, e: E) {
    if (typeof handler === "function") {
        handler(e);
    } else if (Array.isArray(handler)) {
        handler[0](handler[1], e);
    }
}

// Shares one id so the trigger can point at the content (aria-controls)
const PopoverContext = createContext<{ contentId: string }>();

// ─── Popover ──────────────────────────────────────────────────────────────────

function Popover(props: ParentProps<PopoverProps>) {
    const rest = omit(
        props,
        "placement",
        "align",
        "gap",
        "margin",
        "closeType",
        "onEscape",
        "onScroll",
        "onResize",
        "open",
        "onOpenChange",
        "defaultOpen",
    );

    return (
        <FloatingEngine
            placement={props.placement ?? "bottom"}
            align={props.align ?? "center"}
            gap={props.gap ?? 8}
            margin={props.margin}
            closeType={props.closeType ?? "outside"}
            onEscape={props.onEscape}
            onScroll={props.onScroll}
            onResize={props.onResize}
            open={props.open}
            onOpenChange={props.onOpenChange}
            defaultOpen={props.defaultOpen}
            // Popovers hold interactive content, so only outside clicks close them
            ignoreTrigger
        >
            <PopoverRoot {...rest} />
        </FloatingEngine>
    );
}

// ─── Popover Root ─────────────────────────────────────────────────────────────

function PopoverRoot(
    props: ParentProps<Omit<PopoverProps, keyof FloatingEngineProps>>,
) {
    const rest = omit(props, "class", "children");
    const { setRootRef, isActive } = useFloating();

    return (
        <PopoverContext value={{ contentId: `popover-${createUniqueId()}` }}>
            <div
                {...rest}
                ref={setRootRef}
                class={["popover", { active: isActive() }, props.class]}
            >
                {props.children}
            </div>
        </PopoverContext>
    );
}

// ─── Popover Trigger ──────────────────────────────────────────────────────────

function PopoverTrigger(props: PopoverTriggerProps) {
    const rest = omit(props, "class", "children", "onClick");
    const { setTriggerRef, toggle, isActive } = useFloating();
    const ctx = useContext(PopoverContext);

    return (
        <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={isActive()}
            aria-controls={ctx?.contentId}
            {...rest}
            ref={setTriggerRef}
            class={["popover-trigger", props.class]}
            onClick={(e) => {
                callHandler(props.onClick, e);
                toggle();
            }}
        >
            {props.children}
        </button>
    );
}

// ─── Popover Content ──────────────────────────────────────────────────────────

function PopoverContent(props: PopoverContentProps) {
    const rest = omit(props, "class", "children");
    const { setContentRef, isClosing } = useFloating();
    const ctx = useContext(PopoverContext);

    return (
        <div
            id={ctx?.contentId}
            role="dialog"
            {...rest}
            ref={setContentRef}
            class={[
                "popover-content",
                "floating",
                { closing: isClosing() },
                props.class,
            ]}
        >
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Popover, PopoverTrigger, PopoverContent };

export type { PopoverProps, PopoverTriggerProps, PopoverContentProps };
