import { omit, onCleanup } from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

import { FloatingEngine, useFloating } from "../../shared/floatingEngine";
import type {
    FloatingRefs,
    FloatingEngineProps,
} from "../../shared/floatingEngine";

interface MenuPopoverProps
    extends
        Omit<JSX.HTMLAttributes<HTMLDivElement>, keyof FloatingEngineProps>,
        Omit<FloatingEngineProps, "ignoreTrigger" | "onClickShouldClose"> {
    hoverable?: boolean;
}

interface MenuPopoverTriggerProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {}
interface MenuPopoverContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}

export function menuOnClickShouldClose(
    target: Node,
    refs: FloatingRefs,
): boolean | void {
    const element = target instanceof Element ? target : target.parentElement;
    const action = element?.closest<HTMLElement>(".menu-action");
    const isInsideContent = refs.content?.contains(target) ?? false;

    // padding, labels, separators inside the menu never close it
    if (isInsideContent && !action) return false;
    if (!action) return;

    if (isInsideContent) {
        if (action.dataset.keepOpen === "true") return false;

        // disabled items do nothing, so they shouldn't close the menu either
        if (action.matches(':disabled, .disabled, [aria-disabled="true"]')) {
            return false;
        }
    }

    // popover triggers toggle themselves (own trigger or a nested one)
    if (
        action.classList.contains("menu-popover-trigger") &&
        (isInsideContent || refs.root?.contains(action))
    ) {
        return false;
    }
}

function MenuPopover(props: ParentProps<MenuPopoverProps>) {
    // omit returns only the rest, so the engine props are passed explicitly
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
            placement={props.placement ?? "right"}
            align={props.align ?? "start"}
            gap={props.gap}
            margin={props.margin}
            closeType={props.closeType}
            onEscape={props.onEscape}
            onScroll={props.onScroll}
            onResize={props.onResize}
            open={props.open}
            onOpenChange={props.onOpenChange}
            defaultOpen={props.defaultOpen}
            onClickShouldClose={menuOnClickShouldClose}
        >
            <MenuPopoverRoot {...rest} />
        </FloatingEngine>
    );
}

const HOVER_DELAY = 100;

function MenuPopoverRoot(
    props: ParentProps<Omit<MenuPopoverProps, keyof FloatingEngineProps>>,
) {
    const rest = omit(props, "hoverable", "class", "children");

    const { show, hide, isActive, setRootRef } = useFloating();

    let openTimer: ReturnType<typeof setTimeout> | undefined;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;

    onCleanup(() => {
        clearTimeout(openTimer);
        clearTimeout(closeTimer);
    });

    return (
        <div
            {...rest}
            ref={setRootRef}
            class={[
                "menu-popover",
                { hoverable: props.hoverable, active: isActive() },
                props.class,
            ]}
            onMouseEnter={() => {
                if (!props.hoverable) return;

                clearTimeout(closeTimer);
                openTimer = setTimeout(show, HOVER_DELAY);
            }}
            onMouseLeave={() => {
                if (!props.hoverable) return;

                clearTimeout(openTimer);
                closeTimer = setTimeout(hide, HOVER_DELAY);
            }}
        >
            {props.children}
        </div>
    );
}

function MenuPopoverTrigger(props: MenuPopoverTriggerProps) {
    const rest = omit(props, "class", "children");
    const { setTriggerRef, toggle, isActive, show } = useFloating();

    return (
        <button
            {...rest}
            ref={setTriggerRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={isActive() ? "true" : "false"}
            class={["menu-popover-trigger menu-action", props.class]}
            onClick={(e) => {
                const root = e.currentTarget.closest(".menu-popover");
                if (root?.classList.contains("hoverable")) {
                    show();
                    return;
                }

                toggle();
            }}
        >
            {props.children}
        </button>
    );
}

function MenuPopoverContent(props: MenuPopoverContentProps) {
    const rest = omit(props, "class", "children");
    const { setContentRef, isClosing } = useFloating();

    return (
        <div
            role="menu"
            {...rest}
            ref={setContentRef}
            class={[
                "menu-popover-content floating",
                { closing: isClosing() },
                props.class,
            ]}
        >
            {props.children}
        </div>
    );
}

export { MenuPopover, MenuPopoverTrigger, MenuPopoverContent };

export type {
    MenuPopoverProps,
    MenuPopoverTriggerProps,
    MenuPopoverContentProps,
};
