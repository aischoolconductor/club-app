import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../src/theme';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <View style={styles.container}>
        <View style={styles.avatarPlaceholder}>
          <Ionicons name="person" size={40} color={theme.textMuted} />
        </View>
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>
          Sign in to access your profile, tickets, and more
        </Text>

        <TouchableOpacity style={styles.signInButton}>
          <Ionicons
            name="log-in-outline"
            size={20}
            color={theme.background}
            style={{ marginRight: 8 }}
          />
          <Text style={styles.signInText}>Sign In</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.registerButton}>
          <Ionicons
            name="key-outline"
            size={20}
            color={theme.primary}
            style={{ marginRight: 8 }}
          />
          <Text style={styles.registerText}>Register with Invite Code</Text>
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
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.border,
    marginBottom: 8,
  },
  title: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    color: theme.textMuted,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 21,
  },
  signInButton: {
    marginTop: 20,
    flexDirection: 'row',
    backgroundColor: theme.primary,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  signInText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: '700',
  },
  registerButton: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.primary,
    alignItems: 'center',
  },
  registerText: {
    color: theme.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
