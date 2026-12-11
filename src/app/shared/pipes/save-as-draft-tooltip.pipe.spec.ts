import { TestBed } from '@angular/core/testing';
import { SaveAsDraftTooltipPipe } from './save-as-draft-tooltip.pipe';
import { UntypedFormGroup, FormBuilder } from '@angular/forms';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { MandatoryForDraftService } from 'app/core/features/location-size/services/mandatory-for-draft.service';

describe('SaveAsDraftTooltipPipe', () => {
  let mandatoryForDraftService: MandatoryForDraftService;
  let formBuilder: FormBuilder;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SaveAsDraftTooltipPipe, MandatoryForDraftService, provideHttpClient(), provideHttpClientTesting(), FormBuilder]
    });

    mandatoryForDraftService = TestBed.inject(MandatoryForDraftService);
    formBuilder = TestBed.inject(FormBuilder);
  });

  it('create an instance', () => {
    const pipe = TestBed.inject(SaveAsDraftTooltipPipe);
    expect(pipe).toBeTruthy();
  });

  it('should return tooltip when mandatory fields are not completed', () => {
    const addEditForm: UntypedFormGroup = formBuilder.group({});
    const requestData: ILocationDetails = {};
    const formErrors: IRowError[] = [];
    const fields: LocationAddEditFormField[] = [
      { field: 'name', label: 'Name' },
      { field: 'address', label: 'Address' }
    ];

    jest.spyOn(mandatoryForDraftService, 'mandatoryForDraftFieldsAreCompleted').mockReturnValue(false);
    jest.spyOn(mandatoryForDraftService, 'getMandatoryForDraftFields').mockReturnValue(['name', 'address']);

    const pipe = TestBed.inject(SaveAsDraftTooltipPipe);
    const result = pipe.transform(addEditForm, requestData, formErrors, fields);
    expect(result).toBe('For this action at least Name, Address must be filled.');
  });

  it('should return null when mandatory fields are completed', () => {
    const addEditForm: UntypedFormGroup = formBuilder.group({});
    const requestData: ILocationDetails = {};
    const formErrors: IRowError[] = [];
    const fields: LocationAddEditFormField[] = [];

    jest.spyOn(mandatoryForDraftService, 'mandatoryForDraftFieldsAreCompleted').mockReturnValue(true);

    const pipe = TestBed.inject(SaveAsDraftTooltipPipe);
    const result = pipe.transform(addEditForm, requestData, formErrors, fields);
    expect(result).toBeNull();
  });
});
