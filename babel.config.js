module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Zod 4 uses `export * as ns from`, which the React Native Babel preset does not transform.
  plugins: ['@babel/plugin-transform-export-namespace-from'],
};
