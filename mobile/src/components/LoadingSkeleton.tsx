import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { theme } from '../theme';

function SkeletonCard() {
  const pulse = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.6,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <Animated.View style={[styles.card, { opacity: pulse }]}>
      <View style={styles.datePlaceholder} />
      <View style={styles.body}>
        <View style={styles.line1} />
        <View style={styles.line2} />
      </View>
    </Animated.View>
  );
}

export default function LoadingSkeleton() {
  return (
    <View style={styles.container}>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: theme.surface,
    padding: 16,
    minHeight: 110,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  datePlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  body: {
    flex: 1,
    gap: 10,
  },
  line1: {
    height: 16,
    width: '70%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  line2: {
    height: 12,
    width: '45%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
});
