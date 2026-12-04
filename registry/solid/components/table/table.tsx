import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Size } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type TableVariant = "stripe" | "outline";

// ─── Props ────────────────────────────────────────────────────────────────────

interface TableProps extends JSX.HTMLAttributes<HTMLDivElement> {
    size?: Size;
    variant?: TableVariant;
    hoverable?: boolean;
}

type TheadProps = JSX.HTMLAttributes<HTMLTableSectionElement>;
type TbodyProps = JSX.HTMLAttributes<HTMLTableSectionElement>;
type TrProps = JSX.HTMLAttributes<HTMLTableRowElement>;
type TdProps = JSX.TdHTMLAttributes<HTMLTableCellElement>;
type ThProps = JSX.ThHTMLAttributes<HTMLTableCellElement>;

// ─── Components ───────────────────────────────────────────────────────────────

function Table(props: TableProps) {
    const rest = omit(
        props,
        "size",
        "variant",
        "hoverable",
        "class",
        "children",
    );

    return (
        <div
            {...rest}
            class={[
                "table",
                props.size,
                props.variant,
                { hoverable: props.hoverable },
                props.class,
            ]}
        >
            <table>{props.children}</table>
        </div>
    );
}

function Thead(props: TheadProps) {
    const rest = omit(props, "class", "children");

    return (
        <thead {...rest} class={["table-head", props.class]}>
            {props.children}
        </thead>
    );
}

function Tbody(props: TbodyProps) {
    const rest = omit(props, "class", "children");

    return (
        <tbody {...rest} class={["table-body", props.class]}>
            {props.children}
        </tbody>
    );
}

function Tr(props: TrProps) {
    const rest = omit(props, "class", "children");

    return (
        <tr {...rest} class={["table-row", props.class]}>
            {props.children}
        </tr>
    );
}

function Td(props: TdProps) {
    const rest = omit(props, "class", "children");

    return (
        <td {...rest} class={["table-cell", props.class]}>
            {props.children}
        </td>
    );
}

function Th(props: ThProps) {
    const rest = omit(props, "class", "children", "scope");

    return (
        <th
            {...rest}
            scope={props.scope ?? "col"}
            class={["table-header-cell", props.class]}
        >
            {props.children}
        </th>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Table, Thead, Tbody, Tr, Td, Th };

export type {
    TableProps,
    TheadProps,
    TbodyProps,
    TrProps,
    TdProps,
    ThProps,
    TableVariant,
};
