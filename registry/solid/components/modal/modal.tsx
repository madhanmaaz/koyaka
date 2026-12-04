import { omit, onCleanup, Show } from "solid-js";
import type { ParentProps } from "solid-js";
import { Portal } from "@solidjs/web";
import type { JSX } from "@solidjs/web";

import type { Align, Placement, Size } from "../../helpers/types";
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

type ModalSize = Exclude<Size, "xs"> | "cover" | "full";

// ─── Props ────────────────────────────────────────────────────────────────────
type ModalProps = ParentProps<OverlayEngineProps>;

interface ModalRootProps extends JSX.HTMLAttributes<HTMLDivElement> {
    placement?: Extract<Placement, "top" | "bottom">;
    align?: Extract<Align, "start" | "end">;
    size?: ModalSize;
}

type ModalContentProps = JSX.HTMLAttributes<HTMLDivElement>;

// ─── Components ───────────────────────────────────────────────────────────────
function Modal(props: ModalProps) {
    return <OverlayEngine {...props} />;
}

function ModalRoot(props: ModalRootProps) {
    const { isActive } = useOverlay();

    return (
        <Show when={isActive()}>
            <Portal>
                <ModalDialog {...props} />
            </Portal>
        </Show>
    );
}

// the dialog element lives in its own component so its cleanup can be
// registered in a component body (onCleanup is not allowed in a ref callback)
function ModalDialog(props: ModalRootProps) {
    const rest = omit(props, "placement", "align", "size", "class", "children");

    const { setRootRef, isClosing } = useOverlay();

    onCleanup(() => setRootRef(undefined));

    return (
        <div
            role="dialog"
            aria-modal="true"
            {...rest}
            ref={setRootRef}
            class={[
                "modal active",
                { closing: isClosing() },
                props.placement,
                props.align,
                props.size,
                props.class,
            ]}
        >
            {props.children}
        </div>
    );
}

function ModalContent(props: ModalContentProps) {
    const rest = omit(props, "class", "children");

    return (
        <div {...rest} class={["overlay-content", props.class]}>
            {props.children}
        </div>
    );
}

export {
    Modal,
    ModalRoot,
    ModalContent,
    OverlayTrigger as ModalTrigger,
    OverlayClose as ModalClose,
    OverlayBackdrop as ModalBackdrop,
};

export type {
    ModalProps,
    ModalRootProps,
    ModalContentProps,
    ModalSize,
    OverlayTriggerProps as ModalTriggerProps,
    OverlayCloseProps as ModalCloseProps,
    OverlayBackdropProps as ModalBackdropProps,
    OverlayBackdropVariant as ModalBackdropVariant,
};
