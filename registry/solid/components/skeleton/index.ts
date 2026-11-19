export type { SkeletonProps, SkeletonBlockProps } from "./skeleton";

import { Skeleton, SkeletonBlock } from "./skeleton";

export { Skeleton, SkeletonBlock };

export default Object.assign(Skeleton, {
    Block: SkeletonBlock,
}) satisfies typeof Skeleton & {
    Block: typeof SkeletonBlock;
};
