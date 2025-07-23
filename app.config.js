import 'dotenv/config';

export default {
  expo: {
    name: 'AIDA New',
    slug: 'aida-app-slug',
    version: '1.0.0',
    sdkVersion: '53.0.0',
    android: {
      package: 'com.skyrich.aida',
    },
    extra: {
      apiUrl: process.env.EXPO_PUBLIC_API_URL,
     eas: {
        projectId: '6b4f11db-5850-480e-9729-650b8d041a72',
      },
    },
    owner: 'a_j_a_y_aj',
  },
};
