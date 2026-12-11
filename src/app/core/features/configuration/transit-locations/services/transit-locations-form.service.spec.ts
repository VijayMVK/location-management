import { TestBed } from '@angular/core/testing';
import { TransitLocationsFormService } from './transit-locations-form.service';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { TRANSIT_LOCATION_AIRPORT, TRANSIT_LOCATION_BORDER, TRANSIT_LOCATION_CRUISE_FERRY, TRANSIT_LOCATION_DIGITAL, TRANSIT_LOCATION_DOWNTOWN, TRANSIT_LOCATION_FAIR_EXHIBITION, TRANSIT_LOCATION_HIGH_STREET_HOTEL, TRANSIT_LOCATION_NON_TOLL_MOTORWAY, TRANSIT_LOCATION_SEAPORT, TRANSIT_LOCATION_SHOPPING_MALL, TRANSIT_LOCATION_TOLL_MOTORWAY, TRANSIT_LOCATION_TRAIN_STATION } from 'app/shared/constants/transit-location-type-options.constants';

describe('TransitLocationsFormService', () => {
  let service: TransitLocationsFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TransitLocationsFormService]
    });

    service = TestBed.inject(TransitLocationsFormService);
  });


  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should update name for airport', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_AIRPORT,
        country: {name: 'Romania', code: 'RO'},
        name: 'transitLocation (RO)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for seaport', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_SEAPORT,
        country: {name: 'Romania'},
        name: 'transitLocation Seaport (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for train station', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_TRAIN_STATION,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Railway St. (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for motorway', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_TOLL_MOTORWAY,
        country: {name: 'Romania'},
        name: 'transitLocation Toll Motorway (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for shopping mall', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_SHOPPING_MALL,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Shopping Mall (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for downtown', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_DOWNTOWN,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Downtown (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for fair exhibition', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_FAIR_EXHIBITION,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Fair/Exhibition (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for non toll motorway', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_NON_TOLL_MOTORWAY,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Non Toll Motorway (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for border', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_BORDER,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Border (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for digital', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_DIGITAL,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Digital (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for cruise ferry', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_CRUISE_FERRY,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation Cruise / Ferry (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for high street hotel', () => {
    const requestData: ITransitLocation = {
        type: TRANSIT_LOCATION_HIGH_STREET_HOTEL,
        country: {name: 'Romania'},
        name: 'transitLocation, transitLocation High Street / Hotel (Romania)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });

  it('should update name for dummy', () => {
    const requestData: ITransitLocation = {
        type: 'dummy',
        country: {name: 'Romania', code: 'RO'},
        name: 'transitLocation (RO)'
    };

    service.updateName(requestData);

    expect(requestData.name).toEqual('transitLocation');
  });
});













