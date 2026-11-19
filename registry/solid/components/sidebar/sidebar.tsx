import { splitProps } from "solid-js";
import type { JSX } from "solid-js";

import { cn } from "../../helpers/utils";

// ─── Props ────────────────────────────────────────────────────────────────────

interface SidebarProps extends JSX.HTMLAttributes<HTMLDivElement> {
    /** Shrinks the sidebar to its icons, and hides the text. */
    iconOnly?: boolean;
}

type SidebarRowProps = JSX.HTMLAttributes<HTMLDivElement>;
type SidebarRowContentProps = JSX.HTMLAttributes<HTMLDivElement>;
type SidebarContentProps = JSX.HTMLAttributes<HTMLDivElement>;

// ─── Components ───────────────────────────────────────────────────────────────

function Sidebar(props: SidebarProps) {
    const [local, others] = splitProps(props, [
        "iconOnly",

        "class",
        "children",
    ]);

    return (
        <div
            {...others}
            class={cn("sidebar", local.iconOnly && "icon-only", local.class)}
        >
            {local.children}
        </div>
    );
}

function SidebarRow(props: SidebarRowProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <div {...others} class={cn("sidebar-row", local.class)}>
            {local.children}
        </div>
    );
}

// the part of a row that fades out when the sidebar is icon only
function SidebarRowContent(props: SidebarRowContentProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <div {...others} class={cn("sidebar-row-content", local.class)}>
            {local.children}
        </div>
    );
}

function SidebarContent(props: SidebarContentProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <div {...others} class={cn("sidebar-content", local.class)}>
            {local.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Sidebar, SidebarRow, SidebarRowContent, SidebarContent };

export type {
    SidebarProps,
    SidebarRowProps,
    SidebarRowContentProps,
    SidebarContentProps,
};
