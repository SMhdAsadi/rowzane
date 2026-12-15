/* eslint-env jest */

jest.mock('react-native-screens', () => {
  const screens = jest.requireActual('react-native-screens');
  const { View } = require('react-native');
  return Object.create(Object.getPrototypeOf(screens), {
    ...Object.getOwnPropertyDescriptors(screens),
    ScreenStack: { value: View },
    ScreenStackItem: { value: View },
  });
});
