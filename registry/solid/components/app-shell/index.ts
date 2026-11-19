export type {
    AppShellProps,
    AppShellHeaderProps,
    AppShellContentProps,
    AppShellMainProps,
    AppShellPaneProps,
} from "./app-shell";

import {
    AppShell,
    AppShellHeader,
    AppShellContent,
    AppShellMain,
    AppShellPane,
} from "./app-shell";

export {
    AppShell,
    AppShellHeader,
    AppShellContent,
    AppShellMain,
    AppShellPane,
};

export default Object.assign(AppShell, {
    Header: AppShellHeader,
    Content: AppShellContent,
    Main: AppShellMain,
    Pane: AppShellMain,
}) satisfies typeof AppShell & {
    Header: typeof AppShellHeader;
    Content: typeof AppShellContent;
    Main: typeof AppShellMain;
    Pane: typeof AppShellMain;
};
