import React, { useEffect, useState, useRef } from 'react';
import { View, Platform } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

export function InView({ children, variants, transition, style, viewOptions }) {
  const [isInView, setIsInView] = useState(Platform.OS === 'web' ? false : true);
  const viewRef = useRef(null);

  useEffect(() => {
    // Safety fallback so tall sections never stay permanently invisible on any screen size
    const fallbackTimer = setTimeout(() => setIsInView(true), 450);

    if (Platform.OS === 'web' && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            clearTimeout(fallbackTimer);
            if (viewOptions?.once !== false) {
              observer.disconnect();
            }
          }
        },
        { rootMargin: viewOptions?.margin || '0px', threshold: 0.01 }
      );

      if (viewRef.current) {
        observer.observe(viewRef.current);
      }
      return () => {
        clearTimeout(fallbackTimer);
        observer.disconnect();
      };
    }

    return () => clearTimeout(fallbackTimer);
  }, [viewOptions]);

  const hiddenOpacity = variants?.hidden?.opacity ?? 0;
  const visibleOpacity = variants?.visible?.opacity ?? 1;
  const hiddenY = variants?.hidden?.y ?? 0;
  const visibleY = variants?.visible?.y ?? 0;
  const hiddenX = variants?.hidden?.x ?? 0;
  const visibleX = variants?.visible?.x ?? 0;
  const hiddenScale = variants?.hidden?.scale ?? 1;
  const visibleScale = variants?.visible?.scale ?? 1;

  const duration = transition?.duration ? transition.duration * 1000 : 350;

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(isInView ? visibleOpacity : hiddenOpacity, { duration }),
      transform: [
        { translateY: withTiming(isInView ? visibleY : hiddenY, { duration }) },
        { translateX: withTiming(isInView ? visibleX : hiddenX, { duration }) },
        { scale: withTiming(isInView ? visibleScale : hiddenScale, { duration }) },
      ],
    };
  }, [isInView, duration]);

  return (
    <View ref={viewRef} style={style}>
      <Animated.View style={animatedStyle}>{children}</Animated.View>
    </View>
  );
}
