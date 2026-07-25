import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { View, Linking, AppState, AppStateStatus } from 'react-native';
import { useEffect } from 'react';
import { PortalHost } from '@rn-primitives/portal';
import { useFonts } from 'expo-font';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans';
import { Lora_400Regular } from '@expo-google-fonts/lora';
import { IBMPlexMono_400Regular } from '@expo-google-fonts/ibm-plex-mono';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { queryClient } from '@/lib/query-client';
import { router } from 'expo-router';

function DeepLinkHandler() {
  const { token, refreshUser } = useAuth();

  useEffect(() => {
    const handleDeepLink = (event: { url: string }) => {
      const url = event.url;
      if (url.startsWith('gnosis://payment-success')) {
        const params = new URL(url).searchParams;
        const reference = params.get('reference');
        if (reference) {
          router.replace(`/payment-success?reference=${reference}` as never);
        }
      }
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);
    Linking.getInitialURL().then((url) => {
      if (url && url.startsWith('gnosis://payment-success')) {
        const params = new URL(url).searchParams;
        const reference = params.get('reference');
        if (reference) {
          router.replace(`/payment-success?reference=${reference}` as never);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Refetch user and subscription data when app comes to foreground
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && token) {
        refreshUser();
        queryClient.invalidateQueries({ queryKey: ['subscription'] });
        queryClient.invalidateQueries({ queryKey: ['orgs'] });
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [token, refreshUser]);

  return null;
}

export default function RootLayout() {
  const [loaded] = useFonts({
    'Plus Jakarta Sans': PlusJakartaSans_400Regular,
    Lora: Lora_400Regular,
    'IBM Plex Mono': IBMPlexMono_400Regular,
  });

  if (!loaded) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <View style={{ flex: 1 }}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false }} />
          <PortalHost />
          <DeepLinkHandler />
        </View>
      </AuthProvider>
    </QueryClientProvider>
  );
}

