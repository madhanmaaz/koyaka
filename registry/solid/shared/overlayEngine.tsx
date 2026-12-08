import {
    createContext,
    createEffect,
    createMemo,
    createRenderEffect,
    createSignal,
    omit,
    onCleanup,
    untrack,
    useContext,
} from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

import { getAnimations, lockScroll } from "../helpers/utils";
import { globalEscapeStack } from "../helpers/escapeStack";
import { addGlobalEvent } from "../helpers/events";

type OverlayOnActionType = "close" | "none";
type OverlayBackdropVariant = "blur" | "transparent";

// ─── Context ──────────────────────────────────────────────────────────────────
interface OverlayContextValue {
    /** The requested state. Flips to false as soon as a close is requested. */
    isOpen: () => boolean;
    /** Rendered state. Stays true while the close animation plays. */
    isActive: () => boolean;
    isClosing: () => boolean;

    show: () => void;
    hide: () => void;
    toggle: () => void;

    setRootRef: (el: HTMLElement | undefined) => void;
}

// no default value: useContext throws when there is no <OverlayEngine> above
const OverlayContext = createContext<OverlayContextValue>();

function useOverlay(): OverlayContextValue {
    return useContext(OverlayContext);
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface OverlayEngineProps {
    onEscape?: OverlayOnActionType;

    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    defaultOpen?: boolean;
}

type OverlayTriggerProps = JSX.HTMLAttributes<HTMLSpanElement>;
type OverlayCloseProps = JSX.HTMLAttributes<HTMLSpanElement>;

interface OverlayBackdropProps extends JSX.HTMLAttributes<HTMLDivElement> {
    variant?: OverlayBackdropVariant;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    'input:not([disabled]):not([type="hidden"])',
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
].join(",");

const ON_ACTION = Object.freeze({
    CLOSE: "close",
    NONE: "none",
} as const);

const ON_ACTIONS = new Set<string>(Object.values(ON_ACTION));

// invalid values fall back to the default instead of silently breaking
function pick<T extends string>(
    allowed: Set<string>,
    value: string | undefined,
    fallback: T,
): T {
    return value !== undefined && allowed.has(value) ? (value as T) : fallback;
}

// ─── Engine ───────────────────────────────────────────────────────────────────
function OverlayEngine(props: ParentProps<OverlayEngineProps>) {
    const onEscape = () =>
        pick<OverlayOnActionType>(ON_ACTIONS, props.onEscape, ON_ACTION.CLOSE);

    // ─── State ────────────────────────────────────────────────────────────────
    const isControlled = () => props.open !== undefined;
    // initial value only, so it is read untracked
    const [internalOpen, setInternalOpen] = createSignal(
        untrack(() => props.defaultOpen ?? false),
    );

    const isOpen = () =>
        isControlled() ? (props.open as boolean) : internalOpen();

    // rendered from open until the close animation ends
    const [isActive, setIsActive] = createSignal(untrack(isOpen));
    const [isClosing, setIsClosing] = createSignal(false);

    function setOpen(value: boolean) {
        if (value === isOpen()) return;

        if (!isControlled()) setInternalOpen(value);
        props.onOpenChange?.(value);
    }

    // ─── Ref ──────────────────────────────────────────────────────────────────
    let root: HTMLElement | undefined;

    const setRootRef = (el: HTMLElement | undefined) => {
        root = el;
    };

    // ─── Open / close lifecycle ───────────────────────────────────────────────
    // Follows `isOpen`, so uncontrolled, controlled and an externally flipped
    // `open` prop all get the same close animation.
    // bumped on every change and on dispose, so a stale animation callback
    // can't close an overlay that was re-opened in the meantime
    let closeToken = 0;

    // a render effect (createComputed is gone in 2.0): it runs before the
    // user effects, so `.closing` reaches the DOM before the microtask below.
    // Writes are conditional: its first run happens while the component is
    // still rendering, where a write is not allowed, and the signals above
    // already start in the right state, so there is nothing to write then.
    createRenderEffect(isOpen, (open) => {
        const token = ++closeToken;

        if (open) {
            if (untrack(isClosing)) setIsClosing(false);
            if (!untrack(isActive)) setIsActive(true);
            return;
        }

        // untracked: the effect only follows isOpen
        if (!untrack(isActive)) return;

        if (!untrack(isClosing)) setIsClosing(true);

        queueMicrotask(() => {
            if (token !== closeToken) return;

            const finish = () => {
                if (token !== closeToken) return;

                setIsClosing(false);
                setIsActive(false);
            };

            const animations = root
                ? getAnimations(root, { subtree: true })
                : undefined;

            if (animations?.hasAnimations) {
                animations.allSettled(finish);
            } else {
                finish();
            }
        });
    });

    // ─── Actions ──────────────────────────────────────────────────────────────
    const show = () => setOpen(true);
    const hide = () => setOpen(false);
    const toggle = () => setOpen(!isOpen());

    // ─── Focus ────────────────────────────────────────────────────────────────
    function focusInside() {
        if (!root) return;

        const target =
            root.querySelector<HTMLElement>("[autofocus]") ??
            root.querySelector<HTMLElement>(FOCUSABLE) ??
            root;

        if (target === root) root.setAttribute("tabindex", "-1");

        target.focus({ preventScroll: true });
    }

    // ─── Global event handlers ────────────────────────────────────────────────
    // unique owner for the escape stack (stacked overlays close one at a time)
    const owner = {};

    const isTop = () => globalEscapeStack.top === owner;

    function handleEscape(e: KeyboardEvent) {
        if (!globalEscapeStack.shouldHandle(e, owner)) return;

        if (onEscape() === ON_ACTION.CLOSE) hide();
    }

    function handleTab(e: KeyboardEvent) {
        if (e.key !== "Tab" || !root || !isTop()) return;

        const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
            (el) => el.getClientRects().length && !el.closest("[inert]"),
        );

        if (items.length === 0) {
            e.preventDefault();
            root.focus();
            return;
        }

        const first = items[0];
        const last = items[items.length - 1];
        const current = document.activeElement;

        if (!current || !root.contains(current) || current === root) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && current === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && current === last) {
            e.preventDefault();
            first.focus();
        }
    }

    // ─── Effects ──────────────────────────────────────────────────────────────
    // scroll lock lasts through the close animation, and the lock is counted;
    // lockScroll returns the unlock function, which is the effect's cleanup
    createEffect(isActive, (active) => {
        if (!active) return;

        return lockScroll();
    });

    // listeners, escape stack and focus follow the state
    const isListening = createMemo(() => isActive() && !isClosing());

    createEffect(isListening, (listening) => {
        if (!listening) return;

        const previousFocus = document.activeElement as HTMLElement | null;

        globalEscapeStack.push(owner);
        const stopEscape = addGlobalEvent("keydown", handleEscape, {});
        const stopTab = addGlobalEvent("keydown", handleTab, {});

        focusInside();

        return () => {
            stopEscape();
            stopTab();
            globalEscapeStack.remove(owner);

            // give focus back to what opened the overlay
            if (previousFocus?.isConnected) {
                previousFocus.focus({ preventScroll: true });
            }
        };
    });

    onCleanup(() => {
        closeToken++;
    });

    // in Solid 2.0 the context itself is the provider
    return (
        <OverlayContext
            value={{
                isOpen,
                isActive,
                isClosing,
                show,
                hide,
                toggle,

                setRootRef,
            }}
        >
            {props.children}
        </OverlayContext>
    );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
// keeps the user's own handler working
function callHandler<E extends Event>(handler: unknown, e: E) {
    if (typeof handler === "function") handler(e);
}

// ─── Parts ────────────────────────────────────────────────────────────────────
interface PressableProps extends JSX.HTMLAttributes<HTMLSpanElement> {
    onPress: () => void;
}

// a non-button element that acts like a button: click, Enter and Space
function Pressable(props: PressableProps) {
    const rest = omit(props, "onPress", "onClick", "onKeyDown");

    return (
        <span
            role="button"
            tabindex={0}
            {...rest}
            onClick={(e) => {
                callHandler(props.onClick, e);
                if (!e.defaultPrevented) props.onPress();
            }}
            onKeyDown={(e) => {
                callHandler(props.onKeyDown, e);
                if (e.defaultPrevented) return;

                // a real <button> inside handles its own keys
                if (e.target !== e.currentTarget) return;

                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    props.onPress();
                }
            }}
        />
    );
}

function OverlayTrigger(props: OverlayTriggerProps) {
    const { toggle, isOpen } = useOverlay();

    return (
        <Pressable
            aria-haspopup="dialog"
            aria-expanded={isOpen() ? "true" : "false"}
            {...props}
            onPress={toggle}
        />
    );
}

function OverlayClose(props: OverlayCloseProps) {
    const { hide } = useOverlay();

    return <Pressable {...props} onPress={hide} />;
}

function OverlayBackdrop(props: OverlayBackdropProps) {
    const rest = omit(props, "class", "variant", "onClick");
    const { hide } = useOverlay();

    return (
        <div
            aria-hidden="true"
            {...rest}
            class={["overlay-backdrop", props.variant, props.class]}
            onClick={(e) => {
                callHandler(props.onClick, e);
                if (!e.defaultPrevented) hide();
            }}
        />
    );
}

export {
    useOverlay,
    OverlayEngine,
    OverlayTrigger,
    OverlayClose,
    OverlayBackdrop,
};
export type {
    OverlayEngineProps,
    OverlayContextValue,
    OverlayTriggerProps,
    OverlayCloseProps,
    OverlayBackdropProps,
    OverlayBackdropVariant,
};
