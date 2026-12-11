import { ICarouselItem } from 'app/shared/models/location-carousel.model';

export const LOCATION_SIZE_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Interactive KPIs',
        content:
            'On the right side are displayed six tiles showing the number of items in each status. These are, from left to right: Total Active Locations, Total Active m2, Total Active m2 FOH, Total Active m2 BOH and Locations Without m2.'
    },
    {
        header: 'Add Location Size through Template',
        content: 'You can bulk add locations size by clicking the "Import for mass update" button from the main page.'
    },
    {
        header: 'Editing Location Size Data',
        content:
            'When you click on de edit button, the screen will split and on the right part of the page you will be able to add/edit information regarding the size of the location. For reference, the unit square meters is used.'
    },
    {
        header: 'Saving Modifications',
        content:
            'After saving all the changes, the total square meters will be automatically calculated and saved. Also, a reason for the change will be required.'
    },
    {
        header: 'Bulk Uploading',
        content:
            'After clicking "Import for mass update" button, a new window will be displayed. Here you need to choose the Cluster, Company and Period regarding the locations you want to upload.'
    }
];