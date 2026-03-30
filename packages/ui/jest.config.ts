export default {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/__tests__'],
  moduleNameMapper: {
    '\\.(css)$': 'identity-obj-proxy',
    '^@chess/shared$': '<rootDir>/../shared/src/index.ts',
    '^@chess/shared/(.*)$': '<rootDir>/../shared/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
};
