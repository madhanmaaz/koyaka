export const defineProperty = Object.defineProperty;

export const uid = () => {
    return Math.random().toString(36).slice(2, 9);
};

export const prefersReducedMotion = () => {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export const getAnimations = (element, opts = {}) => {
    const animations =
        prefersReducedMotion() || !element?.getAnimations
            ? []
            : element.getAnimations(opts).filter((animation) => {
                  const endTime = animation.effect?.getComputedTiming().endTime;
                  return Number.isFinite(endTime);
              });

    const allSettled = (finish) => {
        const settled = Promise.allSettled(animations.map((a) => a.finished));
        return finish ? settled.then(finish) : settled;
    };

    return {
        hasAnimations: animations.length > 0,
        animations,
        allSettled,
    };
};

let lockCount = 0;
let previous = null;

const restore = () => {
    if (!previous) return;
    const { style } = document.documentElement;
    style.overflow = previous.overflow;
    // style.scrollbarGutter = previous.scrollbarGutter;
    previous = null;
};

export const lockScroll = () => {
    if (typeof document === "undefined") return () => {};

    if (lockCount++ === 0) {
        const { style } = document.documentElement;
        previous = {
            overflow: style.overflow,
            // scrollbarGutter: style.scrollbarGutter,
        };
        // gutter first, so the layout never shifts when the scrollbar disappears
        // style.scrollbarGutter = "stable";
        style.overflow = "hidden";
    }

    // each lock gets its own idempotent release, so a double call can't unlock someone else's lock
    let released = false;
    return () => {
        if (released) return;
        released = true;
        unlockScroll();
    };
};

export const unlockScroll = () => {
    if (typeof document === "undefined" || lockCount === 0) return;
    if (--lockCount === 0) restore();
};
