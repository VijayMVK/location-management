import { Injectable, inject } from '@angular/core';
import {
    TRANSIT_LOCATION_AIRPORT,
    TRANSIT_LOCATION_SEAPORT,
    TRANSIT_LOCATION_TRAIN_STATION,
    TRANSIT_LOCATION_TOLL_MOTORWAY,
    TRANSIT_LOCATION_SHOPPING_MALL,
    TRANSIT_LOCATION_DOWNTOWN,
    TRANSIT_LOCATION_FAIR_EXHIBITION,
    TRANSIT_LOCATION_NON_TOLL_MOTORWAY,
    TRANSIT_LOCATION_BORDER,
    TRANSIT_LOCATION_DIGITAL,
    TRANSIT_LOCATION_CRUISE_FERRY,
    TRANSIT_LOCATION_HIGH_STREET_HOTEL
} from 'app/shared/constants/transit-location-type-options.constants';
import { HelperService } from 'app/core/services/helper.service';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';

@Injectable()
export class TransitLocationsFormService {
    private readonly helperService = inject(HelperService);


    mapTransitLocationToForm(resp: ITransitLocation): ITransitLocation {
        return {
            ...resp,
            description: resp.name,
            country: resp.country ? { ...resp.country, label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name']) } : null,
            cities: resp?.cities?.length ? this.helperService.addLabelToElements(resp.cities, ['code', 'name']) : null,
            terminals: this.helperService.addLabelAndSortByCode(resp.terminals, ['code', 'name'])
        };
    }

    updateName(requestData: ITransitLocation): void {
        const transitLocationType = requestData.type;
        const country = requestData.country ? requestData.country.code : '';

        switch (transitLocationType.name) {
            case TRANSIT_LOCATION_AIRPORT.name:
                requestData.name = requestData.name.split(`(${country})`)[0].trim();
                break;
            case TRANSIT_LOCATION_SEAPORT.name:
                requestData.name = requestData.name.split(TRANSIT_LOCATION_SEAPORT.name)[0].trim();
                break;
            case TRANSIT_LOCATION_TRAIN_STATION.name:
                requestData.name = requestData.name.split(TRANSIT_LOCATION_TRAIN_STATION.name)[0].trim().split(',')[0].trim();
                break;
            case TRANSIT_LOCATION_TOLL_MOTORWAY.name:
                requestData.name = requestData.name.split(TRANSIT_LOCATION_TOLL_MOTORWAY.name)[0].trim();
                break;
            case TRANSIT_LOCATION_SHOPPING_MALL.name:
                requestData.name = requestData.name.split(TRANSIT_LOCATION_SHOPPING_MALL.name)[0].trim().split(',')[0].trim();
                break;
            case TRANSIT_LOCATION_DOWNTOWN.name:
                 requestData.name = requestData.name.split(TRANSIT_LOCATION_DOWNTOWN.name)[0].trim().split(',')[0].trim();
                 break;
            case TRANSIT_LOCATION_FAIR_EXHIBITION.name:
                 requestData.name = requestData.name.split(TRANSIT_LOCATION_FAIR_EXHIBITION.name)[0].trim().split(',')[0].trim();
                 break;
            case TRANSIT_LOCATION_NON_TOLL_MOTORWAY.name:
                 requestData.name = requestData.name.split(TRANSIT_LOCATION_NON_TOLL_MOTORWAY.name)[0].trim().split(',')[0].trim();
                 break;
            case TRANSIT_LOCATION_BORDER.name:
                 requestData.name = requestData.name.split(TRANSIT_LOCATION_BORDER.name)[0].trim().split(',')[0].trim();
                 break;
            case TRANSIT_LOCATION_DIGITAL.name:
                 requestData.name = requestData.name.split(TRANSIT_LOCATION_DIGITAL.name)[0].trim().split(',')[0].trim();
                 break;
            case TRANSIT_LOCATION_CRUISE_FERRY.name:
                 requestData.name = requestData.name.split(TRANSIT_LOCATION_CRUISE_FERRY.name)[0].trim().split(',')[0].trim();
                 break;
            case TRANSIT_LOCATION_HIGH_STREET_HOTEL.name:
                 requestData.name = requestData.name.split(TRANSIT_LOCATION_HIGH_STREET_HOTEL.name)[0].trim().split(',')[0].trim();
                 break;
            default:
                requestData.name = requestData.name.split(`(${country})`)[0].trim();
                break;
        }
    }
}














