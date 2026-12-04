import {
    createContext,
    createUniqueId,
    onCleanup,
    Show,
    omit,
    useContext,
} from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

import { FloatingEngine, useFloating } from "../../shared/floatingEngine";
import type { FloatingEngineProps } from "../../shared/floatingEngine";
import { Portal } from "@solidjs/web";

// ─── Props ────────────────────────────────────────────────────────────────────
interface TooltipProps
    extends
        Omit<JSX.HTMLAttributes<HTMLDivElement>, keyof FloatingEngineProps>,
        Omit<
            FloatingEngineProps,
            | "open"
            | "onOpenChange"
            | "defaultOpen"
            | "closeType"
            | "ignoreTrigger"
            | "onClickShouldClose"
        > {
    showDelay?: number;
    hideDelay?: number;
}

type TooltipTriggerProps = JSX.HTMLAttributes<HTMLSpanElement>;
type TooltipContentProps = JSX.HTMLAttributes<HTMLDivElement>;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const DEFAULT_SHOW_DELAY = 100;
const DEFAULT_HIDE_DELAY = 100;

// keeps the user's own handler working (function or [handler, data])
function callHandler<E extends Event>(handler: unknown, e: E) {
    if (typeof handler === "function") {
        handler(e);
    } else if (Array.isArray(handler)) {
        handler[0](handler[1], e);
    }
}

// shares the content id so the trigger can describe itself with it
const TooltipContext = createContext<{ contentId: string }>();

// ─── Tooltip ──────────────────────────────────────────────────────────────────
function Tooltip(props: ParentProps<TooltipProps>) {
    const engine = {
        placement: props.placement,
        align: props.align,
        gap: props.gap,
        margin: props.margin,
        onEscape: props.onEscape,
        onScroll: props.onScroll,
        onResize: props.onResize,
    };

    const rest = omit(
        props,
        "placement",
        "align",
        "gap",
        "margin",
        "onEscape",
        "onScroll",
        "onResize",
    );

    return (
        <FloatingEngine
            {...engine}
            placement={props.placement ?? "top"}
            gap={props.gap ?? 10}
            // hover and focus control it, an outside tap closes it on touch
            closeType="outside"
            ignoreTrigger
        >
            <TooltipRoot {...rest} />
        </FloatingEngine>
    );
}

function TooltipRoot(
    props: ParentProps<Omit<TooltipProps, keyof FloatingEngineProps>>,
) {
    const rest = omit(props, "showDelay", "hideDelay", "class", "children");
    const { show, hide, isActive, setRootRef } = useFloating();

    let timer: ReturnType<typeof setTimeout> | undefined;

    const clear = () => {
        clearTimeout(timer);
        timer = undefined;
    };

    onCleanup(clear);

    function open(delay = props.showDelay ?? DEFAULT_SHOW_DELAY) {
        clear();

        if (delay <= 0) {
            show();
            return;
        }

        timer = setTimeout(show, delay);
    }

    function close(delay = props.hideDelay ?? DEFAULT_HIDE_DELAY) {
        clear();

        if (delay <= 0) {
            hide();
            return;
        }

        timer = setTimeout(hide, delay);
    }

    // mouseenter/mouseleave ignore child elements. The content is a DOM child
    // of the root, so hovering the content keeps it open
    return (
        <TooltipContext value={{ contentId: `tooltip-${createUniqueId()}` }}>
            <div
                {...rest}
                ref={setRootRef}
                class={["tooltip", { active: isActive() }, props.class]}
                onMouseEnter={() => open()}
                onMouseLeave={() => close()}
                // keyboard: show and hide immediately
                onFocusIn={() => open(0)}
                onFocusOut={() => close(0)}
            >
                {props.children}
            </div>
        </TooltipContext>
    );
}

function TooltipTrigger(props: TooltipTriggerProps) {
    const rest = omit(props, "class", "children");
    const { setTriggerRef } = useFloating();
    const ctx = useContext(TooltipContext);

    return (
        <span
            {...rest}
            ref={setTriggerRef}
            aria-describedby={ctx?.contentId}
            class={["tooltip-trigger", props.class]}
        >
            {props.children}
        </span>
    );
}

function TooltipContent(props: TooltipContentProps) {
    const rest = omit(props, "class", "children");
    const { setContentRef, isClosing, isActive } = useFloating();
    const ctx = useContext(TooltipContext);

    return (
        <Show when={isActive() || isClosing()}>
            <Portal>
                <div
                    id={ctx?.contentId}
                    role="tooltip"
                    {...rest}
                    ref={setContentRef}
                    class={[
                        "tooltip-content floating",
                        { closing: isClosing() },
                        props.class,
                    ]}
                >
                    {props.children}
                </div>
            </Portal>
        </Show>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────
export { Tooltip, TooltipTrigger, TooltipContent };
export type { TooltipProps, TooltipTriggerProps, TooltipContentProps };
