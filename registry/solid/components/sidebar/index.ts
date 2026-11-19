export type {
    SidebarProps,
    SidebarRowProps,
    SidebarRowContentProps,
    SidebarContentProps,
} from "./sidebar";

import {
    Sidebar,
    SidebarRow,
    SidebarRowContent,
    SidebarContent,
} from "./sidebar";

export { Sidebar, SidebarRow, SidebarRowContent, SidebarContent };

export default Object.assign(Sidebar, {
    Row: SidebarRow,
    RowContent: SidebarContent,
    Content: SidebarContent,
}) satisfies typeof Sidebar & {
    Row: typeof SidebarRow;
    RowContent: typeof SidebarContent;
    Content: typeof SidebarContent;
};
