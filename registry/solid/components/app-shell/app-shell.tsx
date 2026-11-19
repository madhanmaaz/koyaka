import { splitProps } from "solid-js";
import type { JSX } from "solid-js";
import { cn } from "../../helpers/utils";
import type { Placement } from "../../helpers/types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface AppShellProps extends JSX.HTMLAttributes<HTMLDivElement> {
    /** Header and panes stick while the page scrolls. */
    variant?: "sticky";
}

type AppShellHeaderProps = JSX.HTMLAttributes<HTMLElement>;
type AppShellContentProps = JSX.HTMLAttributes<HTMLDivElement>;
type AppShellMainProps = JSX.HTMLAttributes<HTMLElement>;

interface AppShellPaneProps extends JSX.HTMLAttributes<HTMLElement> {
    /** Hidden at every screen size. */
    collapsed?: boolean;
    /** Below lg the pane slides in over the page instead of taking space. */
    sheet?: boolean;
    /** Edge the sheet slides from, left when not set. Only used with `sheet`. */
    placement?: Placement;
    /** Open below lg, where panes are closed by default. */
    active?: boolean;
}

// ─── Components ───────────────────────────────────────────────────────────────

function AppShell(props: AppShellProps) {
    const [local, others] = splitProps(props, ["variant", "class", "children"]);

    return (
        <div {...others} class={cn("app-shell", local.variant, local.class)}>
            {local.children}
        </div>
    );
}

function AppShellHeader(props: AppShellHeaderProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <header {...others} class={cn("app-shell-header", local.class)}>
            {local.children}
        </header>
    );
}

function AppShellContent(props: AppShellContentProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <div {...others} class={cn("app-shell-content", local.class)}>
            {local.children}
        </div>
    );
}

function AppShellMain(props: AppShellMainProps) {
    const [local, others] = splitProps(props, ["class", "children"]);

    return (
        <main {...others} class={cn("app-shell-main", local.class)}>
            {local.children}
        </main>
    );
}

function AppShellPane(props: AppShellPaneProps) {
    const [local, others] = splitProps(props, [
        "collapsed",
        "sheet",
        "placement",
        "active",
        "class",
        "children",
    ]);

    return (
        <aside
            {...others}
            class={cn(
                "app-shell-pane",
                local.collapsed ? "collapsed" : undefined,
                local.sheet ? "pane-sheet" : undefined,
                // placement only means something for a sheet; left is the default
                local.sheet && local.placement !== "left"
                    ? local.placement
                    : undefined,
                local.active ? "active" : undefined,
                local.class,
            )}
        >
            {local.children}
        </aside>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export {
    AppShell,
    AppShellHeader,
    AppShellContent,
    AppShellMain,
    AppShellPane,
};

export type {
    AppShellProps,
    AppShellHeaderProps,
    AppShellContentProps,
    AppShellMainProps,
    AppShellPaneProps,
};
