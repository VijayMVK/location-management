module.exports = {
	preset: 'jest-preset-angular',
	setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
	moduleDirectories: ['node_modules', '<rootDir>'],
	testPathIgnorePatterns: ['node_modules', 'test-config'],
	transformIgnorePatterns: [],
	transform: {
		'^.+\\.(ts|mjs|js|html)$': [
			'jest-preset-angular',
			{
				tsconfig: '<rootDir>/tsconfig.spec.json',
				diagnostics: true,
				stringifyContentPathRegex: '\\.html$',
			},
		],
	},
	moduleNameMapper: {
		'app/(.*)': '<rootDir>/src/app/$1',
	},
	testEnvironment: '<rootDir>/src/test-utils/fix-jest-environment-jsdom.ts',
};
