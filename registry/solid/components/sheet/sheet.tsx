import { onCleanup, Show, omit } from "solid-js";
import type { ParentProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";

import type { Placement, Size } from "../../helpers/types";
import {
    OverlayBackdrop,
    OverlayClose,
    OverlayEngine,
    OverlayTrigger,
    useOverlay,
} from "../../shared/overlayEngine";
import type {
    OverlayBackdropProps,
    OverlayBackdropVariant,
    OverlayCloseProps,
    OverlayEngineProps,
    OverlayTriggerProps,
} from "../../shared/overlayEngine";

// width of a left/right sheet, top and bottom sheets size to their content
type SheetSize = Exclude<Size, "xs">;
type SheetPlacement = Extract<Placement, "left" | "right" | "top" | "bottom">;

// ─── Props ────────────────────────────────────────────────────────────────────

type SheetProps = ParentProps<OverlayEngineProps>;

interface SheetRootProps extends JSX.HTMLAttributes<HTMLDivElement> {
    /** Edge the sheet slides in from. Defaults to "left". */
    placement?: SheetPlacement;
    size?: SheetSize;
}

type SheetContentProps = JSX.HTMLAttributes<HTMLDivElement>;

// ─── Components ───────────────────────────────────────────────────────────────

function Sheet(props: SheetProps) {
    return <OverlayEngine {...props} />;
}

function SheetRoot(props: SheetRootProps) {
    const { isActive } = useOverlay();

    return (
        <Show when={isActive()}>
            <Portal>
                <SheetDialog {...props} />
            </Portal>
        </Show>
    );
}

// the dialog element lives in its own component so its cleanup can be
// registered in a component body (onCleanup is not allowed in a ref callback)
function SheetDialog(props: SheetRootProps) {
    const rest = omit(props, "placement", "size", "class", "children");

    const { setRootRef, isClosing } = useOverlay();

    onCleanup(() => setRootRef(undefined));

    return (
        <div
            role="dialog"
            aria-modal="true"
            {...rest}
            ref={setRootRef}
            class={[
                "sheet active",
                { closing: isClosing() },
                props.placement,
                props.size,
                props.class,
            ]}
        >
            {props.children}
        </div>
    );
}

function SheetContent(props: SheetContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["overlay-content", props.class]}>
            {props.children}
        </div>
    );
}

// ─── Exports ─────────────────────────────────────────────────────────────────

export {
    Sheet,
    SheetRoot,
    SheetContent,
    OverlayTrigger as SheetTrigger,
    OverlayClose as SheetClose,
    OverlayBackdrop as SheetBackdrop,
};

export type {
    SheetProps,
    SheetRootProps,
    SheetContentProps,
    SheetSize,
    SheetPlacement,
    OverlayTriggerProps as SheetTriggerProps,
    OverlayCloseProps as SheetCloseProps,
    OverlayBackdropProps as SheetBackdropProps,
    OverlayBackdropVariant as SheetBackdropVariant,
};
