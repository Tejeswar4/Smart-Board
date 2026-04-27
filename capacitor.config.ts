import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aiwhiteboard.app',
  appName: 'AI Whiteboard Engine',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
