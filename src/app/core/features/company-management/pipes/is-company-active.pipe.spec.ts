import { IsCompanyActivePipe } from './is-company-active.pipe';
import { TestBed } from '@angular/core/testing';

describe('IsCompanyActivePipe', () => {
    let pipe: IsCompanyActivePipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [IsCompanyActivePipe]
        }).compileComponents();

        pipe = TestBed.inject(IsCompanyActivePipe);
    });

    it('should return "active" when status matches COMPLETE (case-insensitive)', () => {
        expect(pipe.transform('COMPLETE')).toBe('active');
        expect(pipe.transform('complete')).toBe('active');
        expect(pipe.transform('cOmPlEtE')).toBe('active');
    });

    it('should return "inactive" when status is anything else', () => {
        expect(pipe.transform('INCOMPLETE')).toBe('inactive');
        expect(pipe.transform('')).toBe('inactive');
        expect(pipe.transform('suspended')).toBe('inactive');
    });

    it('should return "inactive" when status is null or undefined', () => {
        expect(pipe.transform(null as any)).toBe('inactive');
        expect(pipe.transform(undefined as any)).toBe('inactive');
    });
});
