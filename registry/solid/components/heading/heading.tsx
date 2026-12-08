import { omit } from "solid-js";
import type { Component } from "solid-js";
import { dynamic } from "@solidjs/web";
import type { JSX } from "@solidjs/web";

import type { Size } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
type DescriptionTag = "p" | "span" | "div";

// ─── Props ────────────────────────────────────────────────────────────────────

interface TitleProps extends JSX.HTMLAttributes<HTMLHeadingElement> {
    /** The heading tag, and so the size. Defaults to 2. */
    level?: HeadingLevel;
}

interface SubtitleProps extends JSX.HTMLAttributes<HTMLHeadingElement> {
    /** The heading tag, and so the size. Defaults to 3. */
    level?: HeadingLevel;
}

interface DescriptionProps extends JSX.HTMLAttributes<HTMLElement> {
    /** The tag to render. Defaults to "p". */
    as?: DescriptionTag;
    size?: Size;
}

// ─── Components ───────────────────────────────────────────────────────────────

function Title(props: TitleProps) {
    const rest = omit(props, "level", "class", "children");
    const Tag = dynamic(() => `h${props.level ?? 2}`) as Component<any>;

    return (
        <Tag {...rest} class={["title", props.class]}>
            {props.children}
        </Tag>
    );
}

function Subtitle(props: SubtitleProps) {
    const rest = omit(props, "level", "class", "children");
    const Tag = dynamic(() => `h${props.level ?? 3}`) as Component<any>;

    return (
        <Tag {...rest} class={["subtitle", props.class]}>
            {props.children}
        </Tag>
    );
}

function Description(props: DescriptionProps) {
    const rest = omit(props, "as", "size", "class", "children");
    const Tag = dynamic(() => props.as ?? "p") as Component<any>;

    return (
        <Tag {...rest} class={["description", props.size, props.class]}>
            {props.children}
        </Tag>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Title, Subtitle, Description };

export type {
    TitleProps,
    SubtitleProps,
    DescriptionProps,
    HeadingLevel,
    DescriptionTag,
};
