import { SelectItem } from 'primeng/api';

export const LIST_MODE_VALUE = 'listMode';
export const THUMBNAIL_MODE_VALUE = 'thumbnailMode';

export const LOCATION_LAYOUT_VIEW_MODES: SelectItem[] = [
    {
        icon: 'pi pi-bars',
        value: LIST_MODE_VALUE,
        title: 'List View Mode'
    },
    {
        icon: 'pi pi-th-large',
        value: THUMBNAIL_MODE_VALUE,
        title: 'Thumbnail View Mode'
    }
];

export const DEFAULT_VIEW_MODE: string = LIST_MODE_VALUE;
