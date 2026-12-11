import 'src/app/core/test/jest-global-mocks';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';
import '@angular/localize/init';

setupZoneTestEnv();

const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

const isJSDOMStylesheetParseError = (args: unknown[]): boolean => {
    if (!args.length) {
        return false;
    }

    return args.some(arg => {
        if (arg instanceof Error) {
            return arg.message === 'Could not parse CSS stylesheet';
        }

        if (typeof arg === 'object' && arg !== null) {
            const candidate = arg as { message?: unknown; type?: unknown };

            if (candidate.type === 'css parsing' && typeof candidate.message === 'string') {
                return candidate.message.includes('Could not parse CSS stylesheet');
            }
        }

        return typeof arg === 'string' && arg.includes('Could not parse CSS stylesheet');
    });
};

const isJSDOMWindowOpenNotImplementedError = (args: unknown[]): boolean => {
    if (!args.length) {
        return false;
    }

    return args.some(arg => {
        if (arg instanceof Error) {
            return arg.message.includes('Not implemented: window.open');
        }

        if (typeof arg === 'object' && arg !== null) {
            const candidate = arg as { message?: unknown };

            if (typeof candidate.message === 'string') {
                return candidate.message.includes('Not implemented: window.open');
            }
        }

        return typeof arg === 'string' && arg.includes('Not implemented: window.open');
    });
};

const isAngularReactiveFormsDisabledWarning = (args: unknown[]): boolean => {
    if (!args.length) {
        return false;
    }

    return args.some(arg => {
        if (typeof arg === 'string') {
            return arg.includes(
                "It looks like you're using the disabled attribute with a reactive form directive.",
            );
        }

        if (arg instanceof Error) {
            return arg.message.includes(
                "It looks like you're using the disabled attribute with a reactive form directive.",
            );
        }

        if (typeof arg === 'object' && arg !== null) {
            const candidate = arg as { message?: unknown };
            if (typeof candidate.message === 'string') {
                return candidate.message.includes(
                    "It looks like you're using the disabled attribute with a reactive form directive.",
                );
            }
        }

        return false;
    });
};

if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'open', {
        writable: true,
        configurable: true,
        value: jest.fn(),
    });
}

console.error = (...args: Parameters<typeof console.error>) => {
    if (isJSDOMStylesheetParseError(args)) {
        return;
    }

    if (isJSDOMWindowOpenNotImplementedError(args)) {
        return;
    }

    originalConsoleError(...args);
};

console.warn = (...args: Parameters<typeof console.warn>) => {
    if (isAngularReactiveFormsDisabledWarning(args)) {
        return;
    }

    originalConsoleWarn(...args);
};

