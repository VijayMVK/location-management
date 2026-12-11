import { Observable, Subject } from 'rxjs';
import { IConfigurationDataService } from './configuration-data.service';

class MockConfigurationDataService implements IConfigurationDataService {
    private readonly currentSearch: Subject<string> = new Subject<string>();

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }
}

describe('IConfigurationDataService', () => {
    let mockService: IConfigurationDataService;

    beforeEach(() => {
        mockService = new MockConfigurationDataService();
    });

    describe('Service Contract', () => {
        it('should have getCurrentSearch method that returns Observable<string>', () => {
            expect(mockService.getCurrentSearch).toBeDefined();
            expect(typeof mockService.getCurrentSearch).toBe('function');

            const result = mockService.getCurrentSearch();
            expect(result).toBeInstanceOf(Observable);
        });

        it('should have setCurrentSearch method that accepts string', () => {
            expect(mockService.setCurrentSearch).toBeDefined();
            expect(typeof mockService.setCurrentSearch).toBe('function');

            expect(() => mockService.setCurrentSearch('test')).not.toThrow();
            expect(() => mockService.setCurrentSearch(null)).not.toThrow();
            expect(() => mockService.setCurrentSearch(undefined)).not.toThrow();
        });
    });

    describe('getCurrentSearch()', () => {
        it('should return an Observable that emits search values', (done) => {
            const searchValue = 'test search';

            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBe(searchValue);
                done();
            });

            mockService.setCurrentSearch(searchValue);
        });

        it('should emit multiple search values to subscribers', (done) => {
            const values: string[] = [];
            const expectedValues = ['search1', 'search2', 'search3'];

            mockService.getCurrentSearch().subscribe((value) => {
                values.push(value);
                if (values.length === expectedValues.length) {
                    expect(values).toEqual(expectedValues);
                    done();
                }
            });

            for (const val of expectedValues) {
                mockService.setCurrentSearch(val);
            }
        });

        it('should allow multiple subscribers to receive the same value', (done) => {
            const searchValue = 'shared search';
            let subscriber1Received = false;
            let subscriber2Received = false;

            const checkDone = () => {
                if (subscriber1Received && subscriber2Received) {
                    done();
                }
            };

            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBe(searchValue);
                subscriber1Received = true;
                checkDone();
            });

            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBe(searchValue);
                subscriber2Received = true;
                checkDone();
            });

            mockService.setCurrentSearch(searchValue);
        });

        it('should emit null when setCurrentSearch is called with null', (done) => {
            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBeNull();
                done();
            });

            mockService.setCurrentSearch(null);
        });

        it('should emit empty string when setCurrentSearch is called with empty string', (done) => {
            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBe('');
                done();
            });

            mockService.setCurrentSearch('');
        });
    });

    describe('setCurrentSearch()', () => {
        it('should emit the value to getCurrentSearch subscribers', (done) => {
            const testValue = 'test value';

            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBe(testValue);
                done();
            });

            mockService.setCurrentSearch(testValue);
        });

        it('should handle null values', (done) => {
            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBeNull();
                done();
            });

            mockService.setCurrentSearch(null);
        });

        it('should handle empty string values', (done) => {
            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBe('');
                done();
            });

            mockService.setCurrentSearch('');
        });

        it('should handle special characters in search values', (done) => {
            const specialValue = 'test@#$%^&*()_+-=[]{}|;:,.<>?';

            mockService.getCurrentSearch().subscribe((value) => {
                expect(value).toBe(specialValue);
                done();
            });

            mockService.setCurrentSearch(specialValue);
        });
    });

    describe('Integration', () => {
        it('should work correctly with multiple set and get operations', (done) => {
            const values: string[] = [];
            const expectedValues = ['value1', 'value2', null, 'value3', ''];

            mockService.getCurrentSearch().subscribe((value) => {
                values.push(value);
                if (values.length === expectedValues.length) {
                    expect(values).toEqual(expectedValues);
                    done();
                }
            });

            for (const val of expectedValues) {
                mockService.setCurrentSearch(val);
            }
        });
    });
});

