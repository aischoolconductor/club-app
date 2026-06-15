import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../src/theme';

export default function ChatScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <View style={styles.container}>
        <Ionicons name="chatbubbles-outline" size={64} color={theme.textMuted} />
        <Text style={styles.title}>Club Chat</Text>
        <Text style={styles.subtitle}>Sign in to join the chat</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/profile')}
        >
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  title: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 8,
  },
  subtitle: {
    color: theme.textMuted,
    fontSize: 15,
  },
  button: {
    marginTop: 16,
    backgroundColor: theme.primary,
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: '700',
  },
});
