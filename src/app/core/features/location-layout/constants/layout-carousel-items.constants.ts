import { ICarouselItem } from 'app/shared/models/location-carousel.model';

export const LAYOUT_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Archived Layouts',
        content:
            'Keep in mind that the details of an archived layout cannot be edited. Once archived, this action is irreversible and cannot be undone.'
    },
    {
        header: 'Marking For Deletion',
        content:
            'A file which is marked for deletion will be stored for an additional 30 days, after which it will be deleted. Always make sure the files are selected and marked accordingly.'
    },
    {
        header: 'Uploading Files',
        content:
            'When it comes to uploading a file, only PDF, DWG and CAD files are accepted. Files can also be previewed before downloading them if necessary.'
    },
    {
        header: 'Found An Odd File?',
        content:
            'If a specific file is selected, its details can be visualized from the list or thumbnail view modes in the row level menu. However, when checking the file content, preview and download features might be more useful.'
    },
    {
        header: 'Approve, Then Archive',
        content:
            'Do not forget to approve a layout before archiving, as this action is not available for an archived layout. When archiving a layout, a new current layout is opened in place.'
    }
];