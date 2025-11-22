import React, { useEffect, useRef, useMemo } from 'react';
import { Animated, Easing } from 'react-native';

interface AnimationConfig {
  duration?: number;
  easing?: Animated.TimingAnimationConfig['easing'];
  useNativeDriver?: boolean;
}

interface SpringConfig {
  tension?: number;
  friction?: number;
  useNativeDriver?: boolean;
}

export function useFadeIn(config: AnimationConfig = {}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const {
    duration = 300,
    easing = Easing.out(Easing.ease),
    useNativeDriver = true,
  } = config;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration,
      easing,
      useNativeDriver,
    }).start();
  }, [opacity, duration, easing, useNativeDriver]);

  return { opacity };
}

export function useScale(config: SpringConfig = {}) {
  const scale = useRef(new Animated.Value(0)).current;
  const { tension = 50, friction = 7, useNativeDriver = true } = config;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      tension,
      friction,
      useNativeDriver,
    }).start();
  }, [scale, tension, friction, useNativeDriver]);

  return { scale };
}

export function useSlideIn(
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
  config: AnimationConfig = {}
) {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const {
    duration = 400,
    easing = Easing.out(Easing.cubic),
    useNativeDriver = true,
  } = config;

  useEffect(() => {
    const initialValue = direction === 'up' ? 100 : direction === 'down' ? -100 : 0;
    const initialX = direction === 'left' ? 100 : direction === 'right' ? -100 : 0;

    if (direction === 'up' || direction === 'down') {
      translateY.setValue(initialValue);
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        easing,
        useNativeDriver,
      }).start();
    } else {
      translateX.setValue(initialX);
      Animated.timing(translateX, {
        toValue: 0,
        duration,
        easing,
        useNativeDriver,
      }).start();
    }
  }, [direction, translateX, translateY, duration, easing, useNativeDriver]);

  return { translateX, translateY };
}

export function usePulse(config: AnimationConfig = {}) {
  const scale = useRef(new Animated.Value(1)).current;
  const { duration = 1000, useNativeDriver = true } = config;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.05,
          duration: duration / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: duration / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver,
        }),
      ])
    ).start();
  }, [scale, duration, useNativeDriver]);

  return { scale };
}

export function useShake() {
  const translateX = useRef(new Animated.Value(0)).current;

  const shake = useMemo(
    () => () => {
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: -10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: 10,
          duration: 50,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 50,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [translateX]
  );

  return { translateX, shake };
}

export function useRotate(config: AnimationConfig = {}) {
  const rotation = useRef(new Animated.Value(0)).current;
  const { duration = 1000, useNativeDriver = true } = config;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver,
      })
    ).start();
  }, [rotation, duration, useNativeDriver]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return { rotate };
}

export function useSpring(config: SpringConfig = {}) {
  const value = useRef(new Animated.Value(0)).current;
  const { tension = 40, friction = 7, useNativeDriver = true } = config;

  const animate = useMemo(
    () => (toValue: number) => {
      Animated.spring(value, {
        toValue,
        tension,
        friction,
        useNativeDriver,
      }).start();
    },
    [value, tension, friction, useNativeDriver]
  );

  return { value, animate };
}
