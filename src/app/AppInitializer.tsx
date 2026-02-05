// src/app/AppInitializer.tsx
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

type AppInitializerProps = {
  children: React.ReactNode;
};

const AppInitializer = ({ children }: AppInitializerProps) => {
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    const bootstrap = async (): Promise<void> => {
      try {
        await initializeApp();
      } catch (e) {
        console.log('App init error:', e);
      }
    };

    bootstrap();
  }, []);

  const initializeApp = async (): Promise<void> => {
    await new Promise<void>(resolve => setTimeout(resolve, 800));
    setReady(true);
  };

  if (!ready) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <>{children}</>;
};

export default AppInitializer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
