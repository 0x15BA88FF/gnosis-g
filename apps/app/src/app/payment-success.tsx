import React, { useEffect } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/lib/auth-context';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react-native';

export default function PaymentSuccessScreen() {
  const router = useRouter();
  const { token, isLoading } = useAuth();
  const { reference } = useLocalSearchParams<{ reference?: string }>();
  const queryClient = useQueryClient();

  const [status, setStatus] = React.useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  useEffect(() => {
    const refreshSubscription = async () => {
      if (isLoading || !reference) return;
      
      if (!reference) {
        setStatus('error');
        setErrorMessage('No payment reference provided');
        return;
      }

      try {
        // Backend already verified payment in callback, just refresh subscription data
        await queryClient.invalidateQueries({ queryKey: ['subscription'] });
        await queryClient.invalidateQueries({ queryKey: ['orgs'] });
        
        // Wait a bit for queries to refresh
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setStatus('success');
        setTimeout(() => {
          router.replace('/(tabs)/profile' as never);
        }, 2000);
      } catch (e: any) {
        setStatus('error');
        setErrorMessage(e.message || 'Failed to refresh subscription');
      }
    };

    refreshSubscription();
  }, [reference, queryClient, router]);

  if (status === 'verifying') {
    return (
      <View style={cn('flex-1 bg-background items-center justify-center px-6')}>
        <Loader2 size={48} strokeWidth={3} color="#e35d1e" className="animate-spin mb-6" />
        <Text className="text-base font-sans font-medium text-foreground text-center">
          Verifying your payment...
        </Text>
        <Text className="text-sm font-sans text-muted-foreground text-center mt-2">
          Please wait while we confirm your subscription
        </Text>
      </View>
    );
  }

  if (status === 'success') {
    return (
      <View style={cn('flex-1 bg-background items-center justify-center px-6')}>
        <CheckCircle size={64} strokeWidth={3} color="#059669" className="mb-6" />
        <Text className="text-xl font-sans font-bold text-foreground text-center mb-2">
          Payment Successful!
        </Text>
        <Text className="text-base font-sans text-muted-foreground text-center mb-8">
          Your subscription has been activated
        </Text>
        <Text className="text-sm font-sans text-muted-foreground text-center">
          Redirecting to settings...
        </Text>
      </View>
    );
  }

  return (
    <View style={cn('flex-1 bg-background items-center justify-center px-6')}>
      <AlertCircle size={64} strokeWidth={3} color="#dc2626" className="mb-6" />
      <Text className="text-xl font-sans font-bold text-foreground text-center mb-2">
        Verification Failed
      </Text>
      <Text className="text-base font-sans text-muted-foreground text-center mb-6">
        {errorMessage || 'We could not verify your payment. Please check your subscription status.'}
      </Text>
      <View style={cn('flex-row gap-4')}>
        <Pressable
          onPress={() => router.replace('/subscription' as never)}
          style={({ pressed }) =>
            cn(
              'px-6 py-3 rounded-md bg-primary items-center justify-center',
              pressed && 'opacity-80',
              'text-primary-foreground font-sans font-semibold text-sm'
            )
          }
        >
          <Text style={cn('text-primary-foreground font-sans font-semibold text-sm')}>
            Retry Verification
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.replace('/subscription' as never)}
          style={({ pressed }) =>
            cn(
              'px-6 py-3 rounded-md bg-muted items-center justify-center',
              pressed && 'opacity-80',
              'text-foreground font-sans font-semibold text-sm'
            )
          }
        >
          <Text style={cn('text-foreground font-sans font-semibold text-sm')}>
            Back to Plans
          </Text>
        </Pressable>
      </View>
    </View>
  );
}