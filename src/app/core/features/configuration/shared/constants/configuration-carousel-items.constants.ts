import { ICarouselItem } from 'app/shared/models/location-carousel.model';

export const CONFIGURATION_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Specific export',
        content:
            'Selecting specific rows in the gird will result in only those rows being fetched if exporting is performed. If nothing is selected, everything is exported.'
    },
    {
        header: 'Responsive table',
        content:
            'The grid\'s size can be modified from the page size dropdown next to the paginator at the bottom of the screen. This feature is useful when visualizing large datasets of configurable entities.'
    },
    {
        header: 'Reorderable columns',
        content:
            'If one or more columns are of rich interest for any specific reason, they can be brought next to one another by dragging and dropping a column next to the other one.'
    },
    {
        header: 'Working with filters',
        content:
            'Applying a filter or a sorting on any of the table columns will result in visualizing the 1st page of the new filtered dataset, regardless of the previous page number.'
    },
    {
        header: 'Edit & View Pages',
        content:
            'Whenever a single entity such as a country or a city is edited or visualized it will be displayed in a new page. Clicking back will display the grid once again.'
    }
];