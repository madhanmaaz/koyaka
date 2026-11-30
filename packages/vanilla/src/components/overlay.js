import { classListContains, setAttribute, setKoyaka } from "../helpers/dom.js";
import { OverlayEngine } from "../shared/overlayEngine.js";

export function overlayHandler(overlay) {
    setAttribute(overlay, "role", "dialog");
    setAttribute(overlay, "aria-modal", "true");

    const engine = new OverlayEngine({
        root: overlay,
    });

    setKoyaka(overlay, {
        toggle: (force) => engine.toggle(force),
        open: () => engine.mount(),
        close: () => engine.unmount(),
        isOpen: () => engine.mounted,
    });

    if (classListContains(overlay, "active")) {
        engine.mount({ silent: true });
    }
}
