import { LOCATION_MANAGEMENT_MENU_TITLES } from "app/shared/constants/menu-options.constants";

export interface ITabLink {
    label: LOCATION_MANAGEMENT_MENU_TITLES;
    path: string;
    tabs?: ITabLink[];
}