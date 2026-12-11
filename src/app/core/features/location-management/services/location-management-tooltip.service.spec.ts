import { TestBed } from '@angular/core/testing';
import { LocationManagementTooltipService } from './location-management-tooltip.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LocationManagementFormDataService } from './location-management-form-data.service';
import { LocationManagementAddEditService } from './location-management-add-edit.service';
import { FormControl, UntypedFormGroup } from '@angular/forms';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationManagementFieldsOptionsService } from './location-management-fields-options.service';
import { of } from 'rxjs';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { ILookup, Lookup } from 'app/shared/models/lookup.model';
import { MatDialogRef } from '@angular/material/dialog';
import * as focusUtil from 'app/shared/utils/focus.util';

describe('LocationManagementTooltipService', () => {
  let service: LocationManagementTooltipService;
  let locationManagementFormDataService: LocationManagementFormDataService;
  let locationManagementFieldsOptionsService: LocationManagementFieldsOptionsService;

  beforeEach(() => {
    jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [
        LocationManagementTooltipService,
        LocationManagementFormDataService,
        provideHttpClient(),
        provideHttpClientTesting(),
        LocationManagementAddEditService,
        LocationManagementFieldsOptionsService,
      ],

    });
    locationManagementFormDataService = TestBed.inject(LocationManagementFormDataService);
    locationManagementFieldsOptionsService = TestBed.inject(LocationManagementFieldsOptionsService);
    service = TestBed.inject(LocationManagementTooltipService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load service formats when fetching tooltip options for associated field', () => {
    const loadServiceFormatsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadServiceFormats').mockImplementation(() => { });
    const addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    const serviceFormatField: LocationAddEditFormField = { field: 'serviceFormat' };

    service.fetchTooltipOptions(addEditForm, serviceFormatField);

    expect(loadServiceFormatsSpy).toHaveBeenCalledWith(addEditForm, '', true);
  })

  it('should load kitchen concepts when fetching tooltip options for associated field', () => {
    const loadKitchenConceptsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadKitchenConcepts').mockImplementation(() => { });
    const addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    const kitchenConceptField: LocationAddEditFormField = { field: 'kitchenConcept' };

    service.fetchTooltipOptions(addEditForm, kitchenConceptField);

    expect(loadKitchenConceptsSpy).toHaveBeenCalledWith(addEditForm, '', true);
  })

  it('should openDialog when done fetching serviceFormats', () => {
    const serviceFormats: Lookup[] = [];
    const httpResponse: HttpResponse<ILookup[]> = new HttpResponse({ body: serviceFormats });
    const addEditForm: UntypedFormGroup = new UntypedFormGroup({ shopType: new FormControl('value') });
    const serviceFormatField: LocationAddEditFormField = { field: 'serviceFormat' };

    jest.spyOn(locationManagementFieldsOptionsService, 'getServiceFormats').mockReturnValue(of(httpResponse));
    const dialogOpenSpy: jest.SpyInstance = jest.spyOn(service.dialog, 'open');
    service.fetchTooltipOptions(addEditForm, serviceFormatField);
    expect(focusUtil.blurActiveElement).toHaveBeenCalled();
    expect(dialogOpenSpy).toHaveBeenCalled();
  })

  it('should openDialog when done fetching kitchenConcepts', () => {
    const kitchenConcepts: Lookup[] = [];
    const httpResponse: HttpResponse<ILookup[]> = new HttpResponse({ body: kitchenConcepts });
    const addEditForm: UntypedFormGroup = new UntypedFormGroup({ shopType: new FormControl('value') });
    const kitchenConcept: LocationAddEditFormField = { field: 'kitchenConcept' };

    jest.spyOn(locationManagementFieldsOptionsService, 'getKitchenConcepts').mockReturnValue(of(httpResponse));
    const dialogOpenSpy: jest.SpyInstance = jest.spyOn(service.dialog, 'open');
    service.fetchTooltipOptions(addEditForm, kitchenConcept);
    expect(dialogOpenSpy).toHaveBeenCalled();
  })

  it('should openDialog and set formControl value after selecting serviceFormat', () => {
    const mockTooltip: Lookup = { code: 'Counter Service', description: '', id: 1 };
    const tooltips: Lookup[] = [mockTooltip];
    const httpResponse: HttpResponse<ILookup[]> = new HttpResponse({ body: tooltips });
    const formControl = new FormControl();
    const serviceFormatField: LocationAddEditFormField = {
      field: 'serviceFormat',
      formControl
    };
    const addEditForm: UntypedFormGroup = new UntypedFormGroup({ shopType: new FormControl('value') });
    jest.spyOn(locationManagementFieldsOptionsService, 'getServiceFormats').mockReturnValue(of(httpResponse));
    const afterClosed$ = of(mockTooltip.code);
    const dialogRefMock = { afterClosed: () => afterClosed$ } as MatDialogRef<any>;
    const dialogOpenSpy = jest.spyOn(service.dialog, 'open').mockReturnValue(dialogRefMock);
    service.field = serviceFormatField;
    service.fetchTooltipOptions(addEditForm, serviceFormatField);
    expect(dialogOpenSpy).toHaveBeenCalled();
    expect(formControl.value).toEqual({ code: 'Counter Service', label: 'Counter Service', description: '', id: 1 });
  });

  it('should openDialog and set formControl value after selecting kitchenConcept', () => {
    const mockTooltip: Lookup = { code: 'Ghost Kitchen', description: '', id: 2 };
    const tooltips: Lookup[] = [mockTooltip];
    const httpResponse: HttpResponse<ILookup[]> = new HttpResponse({ body: tooltips });
    const formControl = new FormControl();
    const kitchenConceptField: LocationAddEditFormField = {
      field: 'kitchenConcept',
      formControl
    };
    const addEditForm: UntypedFormGroup = new UntypedFormGroup({ shopType: new FormControl('value') });
    jest.spyOn(locationManagementFieldsOptionsService, 'getKitchenConcepts').mockReturnValue(of(httpResponse));
    const afterClosed$ = of(mockTooltip.code);
    const dialogRefMock = { afterClosed: () => afterClosed$ } as MatDialogRef<any>;
    const dialogOpenSpy = jest.spyOn(service.dialog, 'open').mockReturnValue(dialogRefMock);
    service.field = kitchenConceptField;
    service.fetchTooltipOptions(addEditForm, kitchenConceptField);
    expect(dialogOpenSpy).toHaveBeenCalled();
    expect(formControl.value).toEqual({ code: 'Ghost Kitchen', label: 'Ghost Kitchen', description: '', id: 2 });
  });
});
