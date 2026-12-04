import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Size, Color } from "../../helpers/types";
import {
    MenuPopover,
    MenuPopoverTrigger,
    MenuPopoverContent,
} from "./menu-popover";
import type {
    MenuPopoverProps,
    MenuPopoverTriggerProps,
    MenuPopoverContentProps,
} from "./menu-popover";

// ─── Types ────────────────────────────────────────────────────────────────────
type MenuVariant = "surface";
type MenuItemVariant = "soft" | "outline" | "faded" | "danger";

interface MenuActionDetail {
    element: HTMLElement;
    value?: string;
}

interface MenuProps extends Omit<
    JSX.HTMLAttributes<HTMLDivElement>,
    "onChange"
> {
    variant?: MenuVariant;
    size?: Size;
    color?: Color;
    onAction?: (detail: MenuActionDetail) => void;
}

interface MenuItemProps {
    checked?: boolean;
    active?: boolean;
    disabled?: boolean;
    keepOpen?: boolean;
    variant?: MenuItemVariant;
    value?: string;
}

interface MenuButtonProps
    extends
        Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, keyof MenuItemProps>,
        MenuItemProps {}

interface MenuLinkProps
    extends
        Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, keyof MenuItemProps>,
        MenuItemProps {}

interface MenuLabelProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface MenuSeparatorProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface MenuStartProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface MenuContentProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface MenuTitleProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface MenuDescriptionProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface MenuEndProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface MenuTreeProps extends JSX.HTMLAttributes<HTMLDivElement> {}

type MenuCollapsibleProps = JSX.DetailsHtmlAttributes<HTMLDetailsElement>;
type MenuCollapsibleTriggerProps = JSX.HTMLAttributes<HTMLElement>;
type MenuCollapsibleContentProps = JSX.HTMLAttributes<HTMLDivElement>;

// not actions: disabled items and items that only open or close something
const NON_ACTION = ':disabled, .disabled, [aria-disabled="true"]';

// ─── Menu ─────────────────────────────────────────────────────────────────────
function Menu(props: MenuProps) {
    const rest = omit(
        props,
        "variant",
        "size",
        "color",
        "onAction",
        "onClick",

        "class",
        "children",
    );

    const handleClick = (
        e: MouseEvent & { currentTarget: HTMLDivElement; target: Element },
    ) => {
        // keep the user's own onClick working
        const userOnClick = props.onClick;
        if (typeof userOnClick === "function") {
            userOnClick(e);
        }

        const action = e.target.closest<HTMLElement>(".menu-action");
        if (!action || action.matches(NON_ACTION)) return;

        props.onAction?.({
            element: action,
            value: action.dataset.value,
        });
    };

    return (
        <div
            role="menu"
            {...rest}
            class={[
                "menu",
                props.variant,
                props.size,
                props.color,
                props.class,
            ]}
            onClick={handleClick}
        >
            {props.children}
        </div>
    );
}

// ─── Items ────────────────────────────────────────────────────────────────────
function itemRole(checked: boolean | undefined) {
    return checked === undefined ? "menuitem" : "menuitemcheckbox";
}

function ariaBool(value: boolean | undefined) {
    return value === undefined ? undefined : value ? "true" : "false";
}

function MenuButton(props: MenuButtonProps) {
    const rest = omit(
        props,
        "active",
        "disabled",
        "keepOpen",
        "checked",
        "variant",
        "value",

        "class",
        "children",
    );

    return (
        <button
            type="button"
            role={itemRole(props.checked)}
            {...rest}
            class={[
                "menu-action",
                props.variant,
                {
                    active: props.active,
                    checked: props.checked,
                    disabled: props.disabled,
                },
                props.class,
            ]}
            disabled={props.disabled}
            aria-checked={ariaBool(props.checked)}
            data-keep-open={props.keepOpen ? "true" : undefined}
            data-value={props.value}
        >
            {props.children}
        </button>
    );
}

function MenuLink(props: MenuLinkProps) {
    const rest = omit(
        props,
        "active",
        "disabled",
        "keepOpen",
        "checked",
        "href",
        "variant",
        "value",

        "class",
        "children",
    );

    return (
        <a
            role={itemRole(props.checked)}
            {...rest}
            class={[
                "menu-action",
                props.variant,
                {
                    active: props.active,
                    checked: props.checked,
                    disabled: props.disabled,
                },
                props.class,
            ]}
            // an anchor without href isn't focusable or navigable, which disables it
            href={props.disabled ? undefined : props.href}
            aria-disabled={props.disabled ? "true" : undefined}
            aria-checked={ariaBool(props.checked)}
            data-keep-open={props.keepOpen ? "true" : undefined}
            data-value={props.value}
        >
            {props.children}
        </a>
    );
}

function MenuLabel(props: MenuLabelProps) {
    const rest = omit(props, "class", "children");

    return (
        <div role="presentation" class={["menu-label", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function MenuSeparator(props: MenuSeparatorProps) {
    const rest = omit(props, "class", "children");

    return (
        <div role="separator" class={["menu-separator", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function MenuStart(props: MenuStartProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["menu-start", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function MenuContent(props: MenuContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["menu-content", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function MenuTitle(props: MenuTitleProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["menu-title", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function MenuDescription(props: MenuDescriptionProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["menu-description", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function MenuEnd(props: MenuEndProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["menu-end", props.class]}>
            {props.children}
        </div>
    );
}

function MenuTree(props: MenuTreeProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["menu-tree", props.class]}>
            {props.children}
        </div>
    );
}

// ─── Collapsible ──────────────────────────────────────────────────────────────
function MenuCollapsible(props: MenuCollapsibleProps) {
    const rest = omit(props, "open", "class", "children");

    return (
        <details
            {...rest}
            class={["menu-collapsible", props.class]}
            open={props.open}
        >
            {props.children}
        </details>
    );
}

function MenuCollapsibleTrigger(props: MenuCollapsibleTriggerProps) {
    const rest = omit(props, "class", "children");

    return (
        <summary
            {...rest}
            class={["menu-collapsible-trigger menu-action", props.class]}
        >
            {props.children}
        </summary>
    );
}

function MenuCollapsibleContent(props: MenuCollapsibleContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div
            {...rest}
            class={["menu-tree menu-collapsible-content", props.class]}
        >
            {props.children}
        </div>
    );
}

export {
    Menu,
    MenuButton,
    MenuLink,
    MenuLabel,
    MenuStart,
    MenuContent,
    MenuTitle,
    MenuDescription,
    MenuEnd,
    MenuSeparator,
    MenuTree,
    MenuCollapsible,
    MenuCollapsibleTrigger,
    MenuCollapsibleContent,
    MenuPopover,
    MenuPopoverTrigger,
    MenuPopoverContent,
};

export type {
    MenuProps,
    MenuItemProps,
    MenuButtonProps,
    MenuLinkProps,
    MenuLabelProps,
    MenuStartProps,
    MenuContentProps,
    MenuTitleProps,
    MenuDescriptionProps,
    MenuEndProps,
    MenuSeparatorProps,
    MenuTreeProps,
    MenuCollapsibleProps,
    MenuCollapsibleTriggerProps,
    MenuCollapsibleContentProps,
    MenuPopoverProps,
    MenuPopoverTriggerProps,
    MenuPopoverContentProps,
    MenuVariant,
    MenuItemVariant,
};
