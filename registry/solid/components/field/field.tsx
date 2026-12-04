import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

import type { Orientation } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type FieldType = "error" | "success" | "warning" | "info";

// ─── Props ────────────────────────────────────────────────────────────────────

interface FieldProps extends JSX.HTMLAttributes<HTMLDivElement> {
    type?: FieldType;
    orientation?: Orientation;
}

interface FieldSetProps extends JSX.HTMLAttributes<HTMLFieldSetElement> {}
interface FieldSectionProps extends JSX.HTMLAttributes<HTMLFieldSetElement> {}
interface FieldTitleProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface FieldDescriptionProps extends JSX.HTMLAttributes<HTMLDivElement> {}
interface FieldHelpProps extends JSX.HTMLAttributes<HTMLDivElement> {}

interface FieldGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
    orientation?: Orientation;
}

// ─── Components ───────────────────────────────────────────────────────────────

function FieldSet(props: FieldSetProps) {
    const rest = omit(props, "class", "children");

    return (
        <fieldset class={["fieldset", props.class]} {...rest}>
            {props.children}
        </fieldset>
    );
}

function Field(props: FieldProps) {
    const rest = omit(props, "type", "orientation", "class", "children");

    return (
        <div
            class={[
                "field",
                props.orientation ?? "vertical",
                props.type,
                props.class,
            ]}
            {...rest}
        >
            {props.children}
        </div>
    );
}

function FieldSection(props: FieldSectionProps) {
    const rest = omit(props, "class", "children");

    return (
        <fieldset class={["field-section", props.class]} {...rest}>
            {props.children}
        </fieldset>
    );
}

function FieldTitle(props: FieldTitleProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["field-title", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

function FieldDescription(props: FieldDescriptionProps) {
    const rest = omit(props, "class", "children");

    return (
        <p class={["field-description", props.class]} {...rest}>
            {props.children}
        </p>
    );
}

function FieldGroup(props: FieldGroupProps) {
    const rest = omit(props, "orientation", "class", "children");

    return (
        <div
            class={[
                "field-group",
                props.orientation ?? "vertical",
                props.class,
            ]}
            {...rest}
        >
            {props.children}
        </div>
    );
}

function FieldHelp(props: FieldHelpProps) {
    const rest = omit(props, "class", "children");

    return (
        <p class={["help", props.class]} {...rest}>
            {props.children}
        </p>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export {
    FieldSet,
    Field,
    FieldSection,
    FieldTitle,
    FieldDescription,
    FieldGroup,
    FieldHelp,
};

export type {
    FieldSetProps,
    FieldProps,
    FieldSectionProps,
    FieldTitleProps,
    FieldDescriptionProps,
    FieldGroupProps,
    FieldHelpProps,
    FieldType,
};
