const mock = () => {
	let storage = {};
	return {
		getItem: key => (key in storage ? storage[key] : null),
		setItem: (key, value) => (storage[key] = value || ''),
		removeItem: key => delete storage[key],
		clear: () => (storage = {}),
	};
};

Object.defineProperty(globalThis, 'localStorage', { value: mock() });
Object.defineProperty(globalThis, 'sessionStorage', { value: mock() });
Object.defineProperty(globalThis, 'getComputedStyle', {
	value: () => ['-webkit-appearance'],
});

Object.defineProperty(globalThis, 'ResizeObserver', {
	configurable: true,
	writable: true,
	value: jest.fn().mockImplementation(() => ({
		observe: jest.fn(),
		unobserve: jest.fn(),
		disconnect: jest.fn(),
	})),
});
