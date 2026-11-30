// cn()
export type ClassValue =
    | string
    | number
    | null
    | false
    | undefined
    | ClassValue[]
    | Record<string, any>;

export function cn(...inputs: ClassValue[]): string {
    const classes: string[] = [];

    function process(input: ClassValue): void {
        if (!input) return;

        if (typeof input === "string" || typeof input === "number") {
            classes.push(String(input));

            return;
        }

        if (Array.isArray(input)) {
            input.forEach(process);
            return;
        }

        if (typeof input === "object") {
            Object.entries(input).forEach(([key, value]) => {
                if (value) {
                    classes.push(key);
                }
            });
        }
    }

    inputs.forEach(process);

    return classes.join(" ");
}

export const prefersReducedMotion = () => {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export const getAnimations = (element: HTMLElement, opts = {}) => {
    const animations =
        prefersReducedMotion() || !element?.getAnimations
            ? []
            : element.getAnimations(opts).filter((animation) => {
                  const endTime = animation.effect?.getComputedTiming().endTime;
                  return Number.isFinite(endTime);
              });

    const allSettled = (finish: () => void) => {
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
let previous: { overflow: string; scrollbarGutter: string } | null = null;

const restore = () => {
    if (!previous) return;
    const { style } = document.documentElement;
    style.overflow = previous.overflow;
    style.scrollbarGutter = previous.scrollbarGutter;
    previous = null;
};

export const lockScroll = () => {
    if (typeof document === "undefined") return () => {};

    if (lockCount++ === 0) {
        const { style } = document.documentElement;
        previous = {
            overflow: style.overflow,
            scrollbarGutter: style.scrollbarGutter,
        };
        // gutter first, so the layout never shifts when the scrollbar disappears
        style.scrollbarGutter = "stable";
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
