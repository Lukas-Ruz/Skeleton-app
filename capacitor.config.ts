import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'SkeletonAPP',
  webDir: 'www',
  plugins: {
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '46931858023-brbe2fr275h5t7paqiftsfrcqmq37tvf.apps.googleusercontent.com',
      forceCodeForRefreshToken: true,
    }
  }
};

export default config;
