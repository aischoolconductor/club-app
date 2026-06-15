import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

interface Props {
  gradient: string | null;
  title: string;
}

function parseGradient(gradient: string | null): [string, string] {
  if (!gradient) return [theme.surface, theme.background];
  const parts = gradient.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts[1]];
  if (parts.length === 1) return [parts[0], theme.background];
  return [theme.surface, theme.background];
}

export default function EventPoster({ gradient, title }: Props) {
  const [color1, color2] = parseGradient(gradient);

  return (
    <LinearGradient
      colors={[color1, color2]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={styles.overlay}>
        <Text style={styles.title}>{title}</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 240,
    justifyContent: 'flex-end',
  },
  overlay: {
    padding: 20,
    paddingBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  title: {
    color: theme.text,
    fontSize: 26,
    fontWeight: '700',
  },
});
