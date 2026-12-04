import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

// ─── Props ────────────────────────────────────────────────────────────────────

interface BreadcrumbsProps extends JSX.HTMLAttributes<HTMLElement> {}

interface BreadcrumbsItemProps extends JSX.HTMLAttributes<HTMLDivElement> {}

interface BreadcrumbsButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
    disabled?: boolean;
    active?: boolean;
}

interface BreadcrumbsLinkProps extends JSX.AnchorHTMLAttributes<HTMLAnchorElement> {
    active?: boolean;
}

// ─── Components ───────────────────────────────────────────────────────────────

function Breadcrumbs(props: BreadcrumbsProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(props, "class", "children");

    return (
        <nav
            aria-label="Breadcrumb"
            class={["breadcrumbs", props.class]}
            {...rest}
        >
            {props.children}
        </nav>
    );
}

function BreadcrumbsItem(props: BreadcrumbsItemProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["breadcrumbs-item", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function BreadcrumbsButton(props: BreadcrumbsButtonProps) {
    const rest = omit(props, "class", "children", "disabled", "active");

    return (
        <button
            type="button"
            class={[
                "breadcrumbs-action",
                { active: props.active },
                props.class,
            ]}
            aria-disabled={props.disabled ? "true" : undefined}
            disabled={props.disabled}
            {...rest}
        >
            {props.children}
        </button>
    );
}

function BreadcrumbsLink(props: BreadcrumbsLinkProps) {
    const rest = omit(props, "class", "children", "active");

    return (
        <a
            class={[
                "breadcrumbs-action",
                { active: props.active },
                props.class,
            ]}
            aria-current={props.active ? "page" : undefined}
            {...rest}
        >
            {props.children}
        </a>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Breadcrumbs, BreadcrumbsItem, BreadcrumbsButton, BreadcrumbsLink };

export type {
    BreadcrumbsProps,
    BreadcrumbsItemProps,
    BreadcrumbsButtonProps,
    BreadcrumbsLinkProps,
};
