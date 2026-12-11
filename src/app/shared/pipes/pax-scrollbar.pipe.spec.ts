import { PaxScrollbarPipe } from './pax-scrollbar.pipe';
import { HelperService } from 'app/core/services/helper.service';
import { Table } from 'primeng/table';
import { TestBed } from '@angular/core/testing';

describe('PaxScrollbarPipe', () => {
    let pipe: PaxScrollbarPipe;
    let helperServiceMock: jest.Mocked<HelperService>;

    beforeEach(() => {
        // Mock the HelperService
        helperServiceMock = <any>{
            gridHasHorizontalScrollbar: jest.fn(),
            gridHasVerticalScrollbar: jest.fn(),
        };

        TestBed.configureTestingModule({
            providers: [PaxScrollbarPipe, {provide: HelperService, useValue: helperServiceMock}]
        }).compileComponents();

        pipe = TestBed.inject(PaxScrollbarPipe);
    });

    it('should return false if mainStoreTable is not provided', () => {
        const result = pipe.transform(null, true);
        expect(result).toBe(false);
    });

    it('should call gridHasHorizontalScrollbar when checkHorizontalScrollbar is true', () => {
        const table = {} as Table; // Mock Table object
        helperServiceMock.gridHasHorizontalScrollbar.mockReturnValue(true);

        const result = pipe.transform(table, true);
        expect(result).toBe(true);
        expect(helperServiceMock.gridHasHorizontalScrollbar).toHaveBeenCalledWith(table);
    });

    it('should call gridHasVerticalScrollbar when checkHorizontalScrollbar is false', () => {
        const table = {} as Table; // Mock Table object
        helperServiceMock.gridHasVerticalScrollbar.mockReturnValue(true);

        const result = pipe.transform(table, false);
        expect(result).toBe(true);
        expect(helperServiceMock.gridHasVerticalScrollbar).toHaveBeenCalledWith(table);
    });

    it('should return false if checkHorizontalScrollbar is true and no horizontal scrollbar', () => {
        const table = {} as Table; // Mock Table object
        helperServiceMock.gridHasHorizontalScrollbar.mockReturnValue(false);

        const result = pipe.transform(table, true);
        expect(result).toBe(false);
    });

    it('should return false if checkHorizontalScrollbar is false and no vertical scrollbar', () => {
        const table = {} as Table; // Mock Table object
        helperServiceMock.gridHasVerticalScrollbar.mockReturnValue(false);

        const result = pipe.transform(table, false);
        expect(result).toBe(false);
    });

    it('should return true if checkHorizontalScrollbar is true and horizontal scrollbar exists', () => {
        const table = {} as Table; // Mock Table object
        helperServiceMock.gridHasHorizontalScrollbar.mockReturnValue(true);

        const result = pipe.transform(table, true);
        expect(result).toBe(true);
    });

    it('should return true if checkHorizontalScrollbar is false and vertical scrollbar exists', () => {
        const table = {} as Table; // Mock Table object
        helperServiceMock.gridHasVerticalScrollbar.mockReturnValue(true);

        const result = pipe.transform(table, false);
        expect(result).toBe(true);
    });
});
