/**
 * Expo config — supports a distinct native mobile variant.
 * APP_VARIANT=mobile-native → display name "AÏLA Mobile Native"
 * (used by aila-mobile-native EAS preview builds)
 */
const appJson = require('./app.json');

const variant = process.env.APP_VARIANT || 'default';
const isMobileNative = variant === 'mobile-native';

module.exports = {
  ...appJson,
  expo: {
    ...appJson.expo,
    // ASCII-safe display name for Android launcher (accent can break some Gradle paths)
    name: isMobileNative ? 'AILA Beta' : `${appJson.expo.name} Beta`,
    slug: appJson.expo.slug,
    extra: {
      ...(appJson.expo.extra || {}),
      appVariant: isMobileNative ? 'mobile-native' : 'default',
      eas: appJson.expo.extra?.eas,
    },
    android: {
      ...appJson.expo.android,
      // Keep same package so updates stay on one Play listing;
      // the *display name* differentiates the preview install.
    },
    ios: {
      ...appJson.expo.ios,
    },
  },
};
