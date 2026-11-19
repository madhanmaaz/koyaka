export type { KbdProps, KbdGroupProps, KbdVariant } from "./kbd";

import { Kbd, KbdGroup } from "./kbd";

export { Kbd, KbdGroup };

export default Object.assign(Kbd, {
    Group: KbdGroup,
}) satisfies typeof Kbd & {
    Group: typeof KbdGroup;
};
