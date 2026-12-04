export type {
    AvatarProps,
    AvatarImageProps,
    AvatarPlaceholderProps,
    AvatarGroupProps,
    AvatarStatus,
    ImageLoadingStatus,
    AvatarSize,
} from "./avatar";

import { Avatar, AvatarImage, AvatarPlaceholder, AvatarGroup } from "./avatar";
export { Avatar, AvatarImage, AvatarPlaceholder, AvatarGroup };

export default Object.assign(Avatar, {
    Image: AvatarImage,
    Placeholder: AvatarPlaceholder,
    Group: AvatarGroup,
}) satisfies typeof Avatar & {
    Image: typeof AvatarImage;
    Placeholder: typeof AvatarPlaceholder;
    Group: typeof AvatarGroup;
};
