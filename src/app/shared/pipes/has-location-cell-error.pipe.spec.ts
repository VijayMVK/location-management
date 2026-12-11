import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { HasLocationCellErrorPipe } from './has-location-cell-error.pipe';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';

describe('HasLocationCellErrorPipe', () => {
    let pipe: HasLocationCellErrorPipe;
    let hasErrorOnCellSpy: jest.SpyInstance;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [HasLocationCellErrorPipe]
        });

        pipe = TestBed.inject(HasLocationCellErrorPipe);
        hasErrorOnCellSpy = jest.spyOn(LocationFormService, 'hasErrorOnCell');
    });

    afterEach(() => {
        hasErrorOnCellSpy.mockRestore();
    });

    it('should delegate to LocationFormService.hasErrorOnCell', () => {
        const field = { field: 'name' } as any;
        const errors = [{ fieldName: 'name' }] as any;
        const form = new FormGroup({});
        hasErrorOnCellSpy.mockReturnValue(true);

        const result = pipe.transform(field, errors, form, 1);

        expect(result).toBe(true);
        expect(hasErrorOnCellSpy).toHaveBeenCalledWith(field, errors, form, 1);
    });

    it('should return false when service returns false', () => {
        hasErrorOnCellSpy.mockReturnValue(false);

        const result = pipe.transform({ field: 'x' } as any, [], new FormGroup({}));

        expect(result).toBe(false);
    });
});
