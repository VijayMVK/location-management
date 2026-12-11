export function isNullOrUndefined(value: unknown): boolean {
    return value === null || value === undefined;
}

// handle the case when the key passed is a nested property e.g: 'status.desc'
export function getNestedProperty(obj: unknown, key: string): unknown {
    return key.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);
}

export function _uniqBy<T>(array: T[], key: string): T[] {
    // keep the first occurrence of each key to keep the same behavior as lodash
    const map = new Map();
    for (const item of array) {
        const keyValue = getNestedProperty(item, key);
        if (!map.has(keyValue)) {
            map.set(keyValue, item);
        }
    }
    return Array.from(map.values());
}

/* Based on [https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore?tab=readme-ov-file#_sortby-and-_orderby],
    adjusted to pass the key as a function
*/
export function _orderBy<T>(array: T[], key: (item: T) => unknown): T[] {
    return array.slice().sort((a, b) => {
        const keyA = key(a);
        const keyB = key(b);
        if (keyA < keyB) {
            return -1;
        }
        if (keyA > keyB) {
            return 1;
        }
        return 0;
    });
}

export function _differenceBy<T>(array1: T[], array2: T[], key: string): T[] {
    const set = new Set(array2.map(item => item[key]));
    return array1.filter(item => !set.has(item[key]));
}

/* Code copied from [https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore?tab=readme-ov-file#_isempty] */
export function _isEmpty(obj) {
   const object = obj || {};
   return [Object, Array].includes(object?.constructor) && !Object.entries(object).length;
}

export function _isNilOrEmpty(value: unknown): boolean {
    return isNullOrUndefined(value) || _isEmpty(value);
}

export function _isNilOrZero(nr: number | null | undefined): boolean {
    if (isNullOrUndefined(nr)) {
        return true;
    }
    if (nr === 0) {
        return true;
    }
    return false;
}

export function _isNumber(value: unknown): boolean {
    return typeof value === 'number' && !Number.isNaN(value);
}

/* Code copied from [https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore?tab=readme-ov-file#_clonedeep] */
export function _cloneDeep<T>(data: T): T {
    return structuredClone(data);
}

export function shallowClone<T>(source: T, overrides?: Partial<T>): T {
    return {
        ...source,
        ...overrides
    };
}

/* Based on [https://github.com/you-dont-need/You-Dont-Need-Lodash-Underscore?tab=readme-ov-file#_debounce],
    adjusted to avoid lint errors
*/
export function _debounce(func: (...args: unknown[]) => void, wait: number) {
    let timeout: ReturnType<typeof setTimeout> | null;

    return function (...args: unknown[]) {
        if (timeout) {
            clearTimeout(timeout);
        }

        timeout = setTimeout(() => {
            func.apply(this, args);
        }, wait);
    };
}

export function _isEqual(param1: unknown, param2: unknown): boolean {
    if (param1 === param2) {
        return true;
    }

    if (isNullOrUndefined(param1) || isNullOrUndefined(param2) || typeof param1 !== 'object' || typeof param2 !== 'object') {
        return false;
    }

    if (Array.isArray(param1)) {
        return isEqualArray(param1 as unknown[], param2 as unknown[]);
    } else {
        return isEqualObject(param1, param2);
    }
}

// Handle Array comparison
function isEqualArray(array1: unknown[], array2: unknown[]): boolean {
    if (array1.length !== array2.length) {
        return false;
    }
    for (let i = 0; i < array1.length; i++) {
        if (!compareValues(array1[i], array2[i])) {
            return false;
        }
    }
    return true;
}

// handle Object comparison
function isEqualObject(obj1: unknown, obj2: unknown): boolean {
    const obj1Keys = Object.keys(obj1);
    const obj2Keys = Object.keys(obj2);
    if (obj1Keys.length !== obj2Keys.length) {
        return false;
    }
    for (const key of obj1Keys) {
        // Check if the other object has this key
        if (!obj2Keys.includes(key)) {
            return false;
        }

        // Recursively check each value
        const val1 = obj1[key];
        const val2 = obj2[key];

        if (!compareValues(val1, val2)) {
            return false;
        }
    }
    return true;
}

function compareValues(val1: unknown, val2: unknown): boolean {
    const areObjects = typeof val1 === 'object' && typeof val2 === 'object';

    // Nested object comparison
    if (areObjects) {
        return _isEqual(val1, val2);
    }

    // Primitive comparison
    return val1 === val2;
}