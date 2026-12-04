export type {
    LabelProps,
    LabelContentProps,
    LabelTitleProps,
    LabelDescriptionProps,
    LabelVariant,
} from "./label";

import { Label, LabelContent, LabelTitle, LabelDescription } from "./label";
export { Label, LabelContent, LabelTitle, LabelDescription };

export default Object.assign(Label, {
    Content: LabelContent,
    Title: LabelTitle,
    Description: LabelDescription,
}) satisfies typeof Label & {
    Content: typeof LabelContent;
    Title: typeof LabelTitle;
    Description: typeof LabelDescription;
};
