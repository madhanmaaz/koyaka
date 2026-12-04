import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

import { useAvatarImage } from "./useAvatarImage";
import type { ImageLoadingStatus } from "./useAvatarImage";

import type { Size, Color } from "../../helpers/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type AvatarStatus = "online" | "busy" | "away" | "offline";

// ─── Props ────────────────────────────────────────────────────────────────────

interface AvatarProps extends JSX.HTMLAttributes<HTMLDivElement> {
    size?: Size;
    color?: Color;
    status?: AvatarStatus;
}

interface AvatarImageProps extends JSX.HTMLAttributes<HTMLImageElement> {
    fallbacks?: string[];
    src?: string;
    alt?: string;
}

interface AvatarPlaceholderProps extends JSX.HTMLAttributes<HTMLDivElement> {
    placeholderText?: string;
}

interface AvatarGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {}

// ─── Components ───────────────────────────────────────────────────────────────

function Avatar(props: AvatarProps) {
    // omit returns only the remaining props; the omitted ones are read from `props`
    const rest = omit(props, "size", "color", "status", "class", "children");

    return (
        <div
            class={[
                "avatar",
                props.size,
                props.color,
                props.status && `status-${props.status}`,
                props.class,
            ]}
            {...rest}
        >
            {props.children}
        </div>
    );
}

function AvatarImage(props: AvatarImageProps) {
    const rest = omit(props, "src", "alt", "fallbacks", "class");

    const { resolvedSrc, status } = useAvatarImage(() => ({
        src: props.src,
        fallbacks: props.fallbacks,
    }));

    return (
        <Show when={status() !== "error" && resolvedSrc() !== null}>
            <img
                class={["avatar-image", props.class]}
                src={resolvedSrc()!}
                alt={props.alt ?? ""}
                {...rest}
            />
        </Show>
    );
}

function AvatarPlaceholder(props: AvatarPlaceholderProps) {
    const rest = omit(props, "placeholderText", "class", "children");

    return (
        <div
            class={["avatar-placeholder", props.class]}
            aria-hidden="true"
            {...rest}
        >
            {props.children ?? props.placeholderText ?? "?"}
        </div>
    );
}

function AvatarGroup(props: AvatarGroupProps) {
    const rest = omit(props, "class", "children");

    return (
        <div class={["avatar-group", props.class]} {...rest}>
            {props.children}
        </div>
    );
}

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Avatar, AvatarImage, AvatarPlaceholder, AvatarGroup };

export type {
    AvatarProps,
    AvatarImageProps,
    AvatarPlaceholderProps,
    AvatarGroupProps,
    AvatarStatus,
    ImageLoadingStatus,
    Size as AvatarSize,
};
