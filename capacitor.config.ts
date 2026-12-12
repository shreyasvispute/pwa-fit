import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.pplfit',
  appName: 'Comic Fit',
  webDir: 'dist',
  ios: {
    contentInset: 'always'
  }
};

export default config;
