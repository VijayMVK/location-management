import { UntypedFormGroup, FormControl } from '@angular/forms';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { SaveAsDraftPipe } from './save-as-draft.pipe';
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { MandatoryForDraftService } from 'app/core/features/location-size/services/mandatory-for-draft.service';

describe('SaveAsDraftPipe', () => {
  let pipe: SaveAsDraftPipe;
  let mandatoryForDraftService: MandatoryForDraftService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SaveAsDraftPipe, MandatoryForDraftService, provideHttpClient(), provideHttpClientTesting()]
    });

    mandatoryForDraftService = TestBed.inject(MandatoryForDraftService);
    pipe = TestBed.inject(SaveAsDraftPipe);
  });
  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return true if mandatory fields are not completed', () => {
    const form = new UntypedFormGroup({
      name: new FormControl('')
    });
    const requestData: ILocationDetails = { /* mock data */ };
    const formErrors: IRowError[] = [];
    jest.spyOn(mandatoryForDraftService, 'mandatoryForDraftFieldsAreCompleted').mockReturnValue(false);

    const result = pipe.transform(form, requestData, formErrors);
    expect(result).toBe(true);
  });
});
