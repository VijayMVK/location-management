import { ICarouselItem } from 'app/shared/models/location-carousel.model';

export const PAX_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Main PAX Page',
        content:
            'After accessing the PAX Management page, you will be sent to the first tab Pax Overview. Here you must choose the cluster, country and the companies that you want to include in the report.'
    },
    {
        header: 'Uploading PAX',
        content:
            'You can add new pax information by clicking the "Upload PAX Data" button. After you will press the button, a new window will be displayed.'
    },
    {
        header: 'PAX Configurations',
        content:
            'The PAX Configurations tab allows you to set, create and update aggregation rules, depending on what you need. There are three configuration levels: Country, Company and Operation.'
    },
    {
        header: 'Configuration on country level',
        content: 'For country as configuration level, you first have to select the cluster and the country you need.'
    },
    {
        header: 'Setting a configuration',
        content:
            'After choosing a version, in the right part of the page you will see a grid with all the terminals in the country. Here you can choose what terminals are going to be included in the aggregation.'
    }
];