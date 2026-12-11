import { FilesFilters, getValuesFromConstant } from "app/core/features/location-layout/models/files-filters.model";

describe('FilesFilters', () => {
    it('should create an instance with all values', () => {
        const mockDate = new Date();
        const filters = new FilesFilters(
            1,
            'path/az',
            'file.txt',
            'A test file',
            'txt',
            1024,
            mockDate,
            mockDate,
            true
        );

        expect(filters.id).toBe(1);
        expect(filters.azPath).toBe('path/az');
        expect(filters.name).toBe('file.txt');
        expect(filters.fileDescription).toBe('A test file');
        expect(filters.fileType).toBe('txt');
        expect(filters.fileSize).toBe(1024);
        expect(filters.createdDate).toBe(mockDate);
        expect(filters.pendingDeletionDate).toBe(mockDate);
        expect(filters.pendingDeletion).toBe(true);
    });

    it('should create an instance with no values', () => {
        const filters = new FilesFilters();
        expect(filters.id).toBeUndefined();
        expect(filters.azPath).toBeUndefined();
        expect(filters.name).toBeUndefined();
        expect(filters.fileDescription).toBeUndefined();
        expect(filters.fileType).toBeUndefined();
        expect(filters.fileSize).toBeUndefined();
        expect(filters.createdDate).toBeUndefined();
        expect(filters.pendingDeletionDate).toBeUndefined();
        expect(filters.pendingDeletion).toBeUndefined();
    });
});

describe('getValuesFromConstant', () => {
    const SampleEnum = {
        A: 'valueA',
        B: 'valueB',
        C: 'valueC'
    };

    it('should return all values when no ignored values are provided', () => {
        const result = getValuesFromConstant(SampleEnum);
        expect(result).toEqual(['valueA', 'valueB', 'valueC']);
    });

    it('should return filtered values when ignored values are provided', () => {
        const result = getValuesFromConstant(SampleEnum, ['valueB']);
        expect(result).toEqual(['valueA', 'valueC']);
    });

    it('should return all values if ignored values do not match any constant value', () => {
        const result = getValuesFromConstant(SampleEnum, ['nonExisting']);
        expect(result).toEqual(['valueA', 'valueB', 'valueC']);
    });

    it('should return an empty array if all values are ignored', () => {
        const result = getValuesFromConstant(SampleEnum, ['valueA', 'valueB', 'valueC']);
        expect(result).toEqual([]);
    });
});
