import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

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
    const rest = omit(props, "iconOnly", "class", "children");

    return (
        <div
            {...rest}
            class={["sidebar", { "icon-only": props.iconOnly }, props.class]}
        >
            {props.children}
        </div>
    );
}

function SidebarRow(props: SidebarRowProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["sidebar-row", props.class]}>
            {props.children}
        </div>
    );
}

// the part of a row that fades out when the sidebar is icon only
function SidebarRowContent(props: SidebarRowContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["sidebar-row-content", props.class]}>
            {props.children}
        </div>
    );
}

function SidebarContent(props: SidebarContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["sidebar-content", props.class]}>
            {props.children}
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
