import { ICarouselItem } from "app/shared/models/location-carousel.model";

export const PARSING_IN_PROGRESS_DIALOG_HEIGHT = '375px';
export const PARSING_IN_PROGRESS_DIALOG_WIDTH = '470px';

export const LOCATION_CAROUSEL_ITEMS: ICarouselItem[] = [
    {
        header: 'Didn\'t find what you were looking for?',
        content:
            'Keep in mind that you can sort and filter the data by using the searching and selecting bars situated below the column names in the grid.'
    },
    {
        header: 'Properly managing locations',
        content:
            'If you want to select, view or edit a location, there are available buttons for each action, in front of every registration. Selecting will mark a location for export, whereas view & edit buttons will display info about that specific location.'
    },
    {
        header: 'Fields history',
        content:
            'Some fields on a SUBMITTED location form have a history timeline. Now, you will be able to see all the changes that were made through the history button in front of every field which is marked accordingly.'
    },
    {
        header: 'Editing a location',
        content:
            'The fields on the form are designed to represent the data type needed for each specific information: dropdowns, dates, text, numbers. Hovering over the info button on the left of the field name will display information regarding the purpose of the respective field.'
    },
    {
        header: 'Completion Percentage',
        content:
            'Along with the save buttons on the form, there is also an Item Completion indicator that will be calculated by the application. As you fill & save the data fields, the bar will grow towards 100%, changing color to green.'
    }
];