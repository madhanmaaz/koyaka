import { createCleanup } from "../helpers/cleanup.js";
import {
    classListAdd,
    classListContains,
    classListRemove,
    querySelector,
    setKoyaka,
} from "../helpers/dom.js";
import { addEvent } from "../helpers/events.js";
import { FloatingEngine } from "../shared/floatingEngine.js";

export function popoverHandler(popover) {
    const trigger = querySelector(".popover-trigger", popover);
    if (!trigger) return;

    const content = querySelector(".popover-content", popover);
    if (!content) return;

    const onCleanup = createCleanup(popover);
    const isHoverable = classListContains(popover, "hoverable");

    const engine = new FloatingEngine({
        name: "popover",
        root: popover,
        trigger,
        content,

        placement: "bottom",
        align: "center",
        gap: 8,

        closeType: "outside",

        onMount() {
            classListAdd(popover, "active");
            classListAdd(trigger, "active");
        },
        onUnmount() {
            classListRemove(popover, "active");
            classListRemove(trigger, "active");
        },
    });

    function openPopover() {
        engine.mount();
        engine.applyPosition();
    }

    function closePopover() {
        engine.unmount();
    }

    onCleanup(
        addEvent(trigger, "click", (e) => {
            if (engine.mounted) {
                closePopover();
            } else {
                openPopover();
            }
        }),
    );

    if (isHoverable) {
        onCleanup(
            addEvent(trigger, "mouseenter", (e) => {
                openPopover();
            }),
            addEvent(trigger, "mouseleave", (e) => {
                closePopover();
            }),
        );
    }

    setKoyaka(popover, {
        open: () => openPopover(),
        close: () => closePopover(),
        isOpen: () => engine.mounted,
    });
}
