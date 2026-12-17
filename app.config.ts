export default {
  expo: {
    name: 'KAIZEN',
    slug: 'kaizen',
    version: '3.2.1',
    orientation: 'portrait',
    icon: './assets/images/splash-icon.png',
    scheme: 'kaizen',
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    platforms: ['ios', 'android'],
    ios: {
      supportsTablet: true,
      userInterfaceStyle: 'dark',
      bundleIdentifier: 'com.serenebrew.kaizen',
      statusBar: {
        barStyle: 'light-content',
      },
      config: {
        usesNonExemptEncryption: false,
      },
    },
    android: {
      package: 'com.serenebrew.kaizen',
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#080A0F',
      },
      userInterfaceStyle: 'dark',
      navigationBar: {
        backgroundColor: '#080A0F',
        barStyle: 'light-content',
        visible: true,
      },
      statusBar: {
        backgroundColor: '#080A0F',
        barStyle: 'light-content',
      },
    },
    splash: {
      image: './assets/images/splash-img.png',
      resizeMode: 'contain',
      backgroundColor: '#080A0F',
      imageWidth: 500,
    },
    plugins: [
      'expo-router',
      [
        'expo-system-ui',
        {
          userInterfaceStyle: 'dark',
          backgroundColor: '#080A0F',
        },
      ],
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-img.png',
          imageResizeMode: 'contain',
          backgroundColor: '#080A0F',
          imageWidth: 500,
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
  },
};
