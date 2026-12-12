module.exports = {
  preset: '@react-native/jest-preset',
  // Redux Toolkit depends on immer, which ships ES modules. Jest must transform them.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|immer|@reduxjs|redux|reselect|zod)/)',
  ],
};
