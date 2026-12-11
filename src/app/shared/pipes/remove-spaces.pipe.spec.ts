import { RemoveSpacesPipe } from './remove-spaces.pipe';
import { TestBed } from '@angular/core/testing';

describe('RemoveSpacesPipe', () => {
    let pipe: RemoveSpacesPipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [RemoveSpacesPipe]
        }).compileComponents();

        pipe = TestBed.inject(RemoveSpacesPipe);
    });

    it('should create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return empty string if value is null', () => {
        expect(pipe.transform(null as any)).toBe('');
    });

    it('should return empty string if value is undefined', () => {
        expect(pipe.transform(undefined as any)).toBe('');
    });

    it('should return empty string if value is an empty string', () => {
        expect(pipe.transform('')).toBe('');
    });

    it('should lowercase the first character and remove spaces', () => {
        const result = pipe.transform('Hello World Test');
        expect(result).toBe('helloWorldTest');
    });

    it('should work with a single character string', () => {
        expect(pipe.transform('A')).toBe('a');
    });

    it('should handle string with only spaces', () => {
        expect(pipe.transform('   ')).toBe('');
    });
});
