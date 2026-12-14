module.exports = {
  transformIgnorePatterns: [
    'node_modules/(?!(?:jest-)?react-native(?:-screens)?/|@react-native(?:-community)?/|@react-navigation/)',
  ],
  setupFilesAfterEnv: ['<rootDir>/jest/setup.js'],
  preset: '@react-native/jest-preset',
  testPathIgnorePatterns: ['/node_modules/', '/__tests__/helpers/'],
};
