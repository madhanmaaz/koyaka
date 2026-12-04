export type {
    IndicatorProps,
    IndicatorItemProps,
    IndicatorPlacement,
    IndicatorAlign,
} from "./indicator";

import { Indicator, IndicatorItem } from "./indicator";
export { Indicator, IndicatorItem };

export default Object.assign(Indicator, {
    Item: IndicatorItem,
}) satisfies typeof Indicator & {
    Item: typeof IndicatorItem;
};
