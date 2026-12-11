import { _cloneDeep, _debounce, _differenceBy, _isEmpty, _isEqual, _isNilOrEmpty, _isNilOrZero, _isNumber, _orderBy, _uniqBy, isNullOrUndefined } from './utils';

describe('isNullOrUndefined()', () => {
    it('should return true for null', () => {
        expect(isNullOrUndefined(null)).toBe(true);
    });

    it('should return true for undefined', () => {
        expect(isNullOrUndefined(undefined)).toBe(true);
    });

    it('should return false for non-null and non-undefined values', () => {
        expect(isNullOrUndefined(0)).toBe(false);
        expect(isNullOrUndefined('')).toBe(false);
        expect(isNullOrUndefined(false)).toBe(false);
        expect(isNullOrUndefined({})).toBe(false);
        expect(isNullOrUndefined([])).toBe(false);
    });
});

describe('_uniqBy()', () => {
    it('should return unique values based on the iteratee function', () => {
        const array = [
            { id: 1, value: 'a' },
            { id: 2, value: 'b' },
            { id: 1, value: 'c' },
        ];
        const result = _uniqBy(array, 'id');
        expect(result).toEqual([
            { id: 1, value: 'a' },
            { id: 2, value: 'b' },
        ]);
    });

    it('should handle arrays with complex objects', () => {
        const array = [
            { id: 3, value: { nested: 'a' } },
            { id: 1, value: { nested: 'a' } },
            { id: 2, value: { nested: 'b' } },
        ];
        const result = _uniqBy(array, 'value.nested');
        expect(result).toEqual([
            { id: 3, value: { nested: 'a' } },
            { id: 2, value: { nested: 'b' } },
        ]);
    });
});

describe('_orderBy()', () => {
    it('should sort an array of objects by a property', () => {
        const array = [
            { id: 3, value: 'c' },
            { id: 1, value: 'a' },
            { id: 2, value: 'b' },
            { id: 4, value: 'c' },
        ];
        const result = _orderBy(array, a => a.value);
        expect(result).toEqual([
            { id: 1, value: 'a' },
            { id: 2, value: 'b' },
            { id: 3, value: 'c' },
            { id: 4, value: 'c' },
        ]);
    });
});

describe('_differenceBy()', () => {
    it('should return the difference between two arrays based on a specified key', () => {
        const array1 = [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }, { id: 3, name: 'Alice' }];
        const array2 = [{ id: 2, name: 'Jane' }, { id: 4, name: 'Bob' }];

        const result = _differenceBy(array1, array2, 'id');

        expect(result).toEqual([{ id: 1, name: 'John' }, { id: 3, name: 'Alice' }]);
    });

    it('should return an empty array if both input arrays are empty', () => {
        const array1: any[] = [];
        const array2: any[] = [];

        const result = _differenceBy(array1, array2, 'id');

        expect(result).toEqual([]);
    });

    it('should return the original array if the second array is empty', () => {
        const array1 = [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }];
        const array2: any[] = [];

        const result = _differenceBy(array1, array2, 'id');

        expect(result).toEqual(array1);
    });

    it('should return an empty array if the first array is empty', () => {
        const array1: any[] = [];
        const array2 = [{ id: 1, name: 'John' }, { id: 2, name: 'Jane' }];

        const result = _differenceBy(array1, array2, 'id');

        expect(result).toEqual([]);
    });
});

describe('_isEmpty()', () => {
    it('should return true for null', () => {
        expect(_isEmpty(null)).toBe(true);
    });
    it('should return true for an empty string', () => {
        expect(_isEmpty('')).toBe(true);
    });

    it('should return false for a non-empty string', () => {
        expect(_isEmpty('hello')).toBe(false);
    });

    it('should return true for an empty array', () => {
        expect(_isEmpty([])).toBe(true);
    });

    it('should return false for a non-empty array', () => {
        expect(_isEmpty([1, 2, 3])).toBe(false);
    });

    it('should return true for an empty object', () => {
        expect(_isEmpty({})).toBe(true);
    });

    it('should return false for a non-empty object', () => {
        expect(_isEmpty({ key: 'value' })).toBe(false);
    });
});

describe('_isNilOrEmpty()', () => {
    it('should return true for null', () => {
        expect(_isNilOrEmpty(null)).toBe(true);
    });

    it('should return true for undefined', () => {
        expect(_isNilOrEmpty(undefined)).toBe(true);
    });

    it('should return true for an empty array', () => {
        expect(_isEmpty([])).toBe(true);
    });

    it('should return false for a non-empty object', () => {
        expect(_isEmpty({ key: 'value' })).toBe(false);
    });
});

describe('_isNilOrZero()', () => {
    it('should return true for null', () => {
        expect(_isNilOrZero(null)).toBe(true);
    });

    it('should return true for undefined', () => {
        expect(_isNilOrZero(undefined)).toBe(true);
    });

    it('should return true for 0', () => {
        expect(_isNilOrZero(0)).toBe(true);
    });

    it('should return false for a non-zero number', () => {
        expect(_isNilOrZero(1)).toBe(false);
    });

    it('should return false for a negative number', () => {
        expect(_isNilOrZero(-1)).toBe(false);
    });
});

describe('_isNumber()', () => {
    it('should return true for a valid number', () => {
        expect(_isNumber(123)).toBe(true);
        expect(_isNumber(-123)).toBe(true);
        expect(_isNumber(0)).toBe(true);
        expect(_isNumber(123.45)).toBe(true);
    });

    it('should return false for NaN', () => {
        expect(_isNumber(Number.NaN)).toBe(false);
    });

    it('should return false for non-number types', () => {
        expect(_isNumber('123')).toBe(false);
        expect(_isNumber(null)).toBe(false);
        expect(_isNumber(undefined)).toBe(false);
        expect(_isNumber({})).toBe(false);
        expect(_isNumber([])).toBe(false);
    });
});

describe('_isEqual()', () => {
    it('should return true for equal objects', () => {
        const obj1 = { a: 1, b: 2 };
        const obj2 = { a: 1, b: 2 };
        expect(_isEqual(obj1, obj2)).toBe(true);
    });

    it('should return false for objects with different values', () => {
        const obj1 = { a: 1, b: 2 };
        const obj2 = { a: 1, b: 3 };
        expect(_isEqual(obj1, obj2)).toBe(false);
    });

    it('should return false for arrays with different lengths', () => {
        const arr1 = [1, 2, 3];
        const arr2 = [1, 2, 3, 4];
        expect(_isEqual(arr1, arr2)).toBe(false);
    });

    it('should return false for arrays with different values', () => {
        const arr1 = [1, 2, 3];
        const arr2 = [1, 2, 4];
        expect(_isEqual(arr1, arr2)).toBe(false);
    });

    it('should return false for null and undefined', () => {
        expect(_isEqual(null, undefined)).toBe(false);
        expect(_isEqual(undefined, null)).toBe(false);
    });

    it('should return true for nested objects', () => {
        const obj1 = { a: [0, 100], b: { code: 30, description: 'Food' } };
        const obj2 = { ...obj1 };
        expect(_isEqual(obj1, obj2)).toBe(true);
    });

    it('should return false for objects with different lengths', () => {
        const obj1 = { a: 1 };
        const obj2 = { a: 1, b: 3 };
        expect(_isEqual(obj1, obj2)).toBe(false);
    });

    it('should return false for objects with different keys', () => {
        const obj1 = { a: 1, c: 2 };
        const obj2 = { a: 1, b: 3 };
        expect(_isEqual(obj1, obj2)).toBe(false);
    });
});

describe('_cloneDeep()', () => {
    it('should clone an object deeply', () => {
        const obj = { a: 1, b: { c: 2 } };
        const clonedObj = _cloneDeep(obj);
        expect(clonedObj).toEqual(obj);
        expect(clonedObj).not.toBe(obj); // Ensure it's a deep clone
        expect(clonedObj.b).not.toBe(obj.b); // Ensure nested objects are also cloned
    });

    it('should clone complex nested structures', () => {
        const complexObj = {
            a: [1, 2, { b: 3 }],
            c: { d: { e: 4 } },
        };
        const clonedComplexObj = _cloneDeep(complexObj);
        expect(clonedComplexObj).toEqual(complexObj);
        expect(clonedComplexObj).not.toBe(complexObj); // Ensure it's a deep clone
        expect(clonedComplexObj.a[2]).not.toBe(complexObj.a[2]); // Ensure nested objects are also cloned
        expect(clonedComplexObj.c.d).not.toBe(complexObj.c.d); // Ensure nested objects are also cloned
    });
});

describe('_debounce()', () => {
    beforeEach(() => {
        jest.useFakeTimers(); // Use Jest's fake timers
    });

    afterEach(() => {
        jest.clearAllTimers(); // Clear timers after each test
    });

    it('should call the debounced function after the specified delay', () => {
        const func = jest.fn(); // Mock function
        const debouncedFunc = _debounce(func, 300); // Debounce with 300ms delay

        // Call the debounced function
        debouncedFunc();
        // Fast-forward time
        jest.advanceTimersByTime(300);

        // Check if the function was called once
        expect(func).toHaveBeenCalledTimes(1);
    });

    it('should only call the debounced function once if called multiple times quickly', () => {
        const func = jest.fn();
        const debouncedFunc = _debounce(func, 300);

        // Call the debounced function multiple times
        debouncedFunc();
        debouncedFunc();
        debouncedFunc();

        // Fast-forward time by 300ms
        jest.advanceTimersByTime(300);

        // Function should only have been called once
        expect(func).toHaveBeenCalledTimes(1);
    });
});