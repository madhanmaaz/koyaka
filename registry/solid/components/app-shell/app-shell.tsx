import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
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
    /**
     * Side the sheet slides from. The start side (left in LTR) when not set, and
     * `right` is the end side. Only used with `sheet`.
     */
    placement?: Placement;
    /** Open below lg, where panes are closed by default. */
    active?: boolean;
}

// ─── Components ───────────────────────────────────────────────────────────────

function AppShell(props: AppShellProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(props, "variant", "class", "children");

    return (
        <div {...rest} class={["app-shell", props.variant, props.class]}>
            {props.children}
        </div>
    );
}

function AppShellHeader(props: AppShellHeaderProps) {
    const rest = omit(props, "class", "children");

    return (
        <header {...rest} class={["app-shell-header", props.class]}>
            {props.children}
        </header>
    );
}

function AppShellContent(props: AppShellContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["app-shell-content", props.class]}>
            {props.children}
        </div>
    );
}

function AppShellMain(props: AppShellMainProps) {
    const rest = omit(props, "class", "children");

    return (
        <main {...rest} class={["app-shell-main", props.class]}>
            {props.children}
        </main>
    );
}

function AppShellPane(props: AppShellPaneProps) {
    const rest = omit(
        props,
        "collapsed",
        "sheet",
        "placement",
        "active",
        "class",
        "children",
    );

    return (
        <aside
            {...rest}
            class={[
                "app-shell-pane",
                {
                    collapsed: props.collapsed,
                    "pane-sheet": props.sheet,
                    active: props.active,
                },
                // placement only means something for a sheet; the start side is the default
                props.sheet && props.placement !== "left"
                    ? props.placement
                    : undefined,
                props.class,
            ]}
        >
            {props.children}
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
