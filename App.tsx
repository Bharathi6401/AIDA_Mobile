import './global';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LoginScreen from './app/LoginScreen';

export default function App() {
  return (
    <SafeAreaProvider style={{ flex: 1 }}>
      <LoginScreen />
    </SafeAreaProvider>
  );
}
