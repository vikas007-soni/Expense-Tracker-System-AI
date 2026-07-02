const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    extraNodeModules: {
      // Redirect react-dom imports to your stub file
      'react-dom': path.resolve(__dirname, 'react-dom-stub.js'),
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
