import { omit } from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";

import { FloatingEngine, useFloating } from "../../shared/floatingEngine";
import type { FloatingEngineProps } from "../../shared/floatingEngine";
import { Menu } from "../menu";
import type { MenuProps } from "../menu";
import { menuOnClickShouldClose } from "../menu/menu-popover";

type ContextMenuProps = ParentProps<
    Omit<FloatingEngineProps, "ignoreTrigger" | "onClickShouldClose">
>;
interface ContextMenuTriggerProps extends JSX.HTMLAttributes<HTMLDivElement> {
    onContextMenu: (e: MouseEvent) => void;
}
type ContextMenuContentProps = MenuProps;

function ContextMenu(props: ContextMenuProps) {
    const engine = omit(props, "children", "placement", "align", "closeType");

    return (
        <FloatingEngine
            {...engine}
            placement={props.placement ?? "bottom"}
            align={props.align ?? "start"}
            closeType={props.closeType ?? "any"}
            onClickShouldClose={menuOnClickShouldClose}
        >
            {props.children}
        </FloatingEngine>
    );
}

// the area that listens for right-click
function ContextMenuTrigger(props: ContextMenuTriggerProps) {
    const rest = omit(props, "class", "children", "onContextMenu");
    const { showAt, setRootRef, setTriggerRef } = useFloating();

    const setRefs = (el: HTMLDivElement) => {
        setRootRef(el);
        setTriggerRef(el);
    };

    const handleContextMenu = (
        e: MouseEvent & { currentTarget: HTMLDivElement },
    ) => {
        // keep the user's own onContextMenu working
        props.onContextMenu?.(e);

        e.preventDefault();

        let x = e.clientX;
        let y = e.clientY;

        // keyboard (Shift+F10 / menu key) reports 0,0: open at the element instead
        if (x === 0 && y === 0) {
            const rect = e.currentTarget.getBoundingClientRect();
            x = rect.left;
            y = rect.top;
        }

        showAt({ x, y });
    };

    return (
        <div
            {...rest}
            ref={setRefs}
            class={["context-menu-trigger", props.class]}
            onContextMenu={handleContextMenu}
        >
            {props.children}
        </div>
    );
}

function ContextMenuContent(props: ContextMenuContentProps) {
    const rest = omit(props, "class");
    const { setContentRef, isActive, isClosing } = useFloating();

    return (
        <Menu
            {...rest}
            ref={setContentRef}
            data-target-context-menu
            class={[
                "floating",
                { active: isActive(), closing: isClosing() },
                props.class,
            ]}
        />
    );
}

export { ContextMenu, ContextMenuTrigger, ContextMenuContent };
export type {
    ContextMenuProps,
    ContextMenuTriggerProps,
    ContextMenuContentProps,
};
