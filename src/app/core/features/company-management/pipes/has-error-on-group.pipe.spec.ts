import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { HasErrorOnGroupPipe } from './has-error-on-group.pipe';
import { IRowError } from 'app/shared/models/row-error.model';
import { CompanyFormSection } from 'app/shared/models/form-section.model';
import { TestBed } from '@angular/core/testing';

describe('HasErrorOnGroupPipe', () => {
  let pipe: HasErrorOnGroupPipe;
  let mockService: jest.Mocked<CompanyFormService>;

  beforeEach(() => {
    mockService = {
      hasErrorOnGroup: jest.fn()
    } as any;

    TestBed.configureTestingModule({
      providers: [HasErrorOnGroupPipe, {provide: CompanyFormService, useValue: mockService}]
    }).compileComponents();

    pipe = TestBed.inject(HasErrorOnGroupPipe);
  });

  it('should call hasErrorOnGroup with correct arguments and return true', () => {
    const sectionName = 'section1';
    const sections: CompanyFormSection[] = [{ name: 'section1', fields: [] }];
    const formErrors: IRowError[] = [{ field: 'someField', message: 'error' }];

    mockService.hasErrorOnGroup.mockReturnValue(true);

    const result = pipe.transform(sectionName, sections, formErrors);

    expect(mockService.hasErrorOnGroup).toHaveBeenCalledWith(sectionName, sections, formErrors);
    expect(result).toBe(true);
  });

  it('should return false when hasErrorOnGroup returns false', () => {
    mockService.hasErrorOnGroup.mockReturnValue(false);

    const result = pipe.transform('sectionX', [], []);
    expect(result).toBe(false);
  });
});
