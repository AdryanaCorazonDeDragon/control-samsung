import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Platform,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

interface TouchPadProps {
  onUp: () => void;
  onDown: () => void;
  onLeft: () => void;
  onRight: () => void;
  onOk: () => void;
  width: number;
  height: number;
}

const SWIPE_THRESHOLD = 22;

export function TouchPad({
  onUp,
  onDown,
  onLeft,
  onRight,
  onOk,
  width,
  height,
}: TouchPadProps) {
  const colors = useColors();
  const hasSwiped = useRef(false);

  // Flash overlays for directional feedback
  const flashUp = useRef(new Animated.Value(0)).current;
  const flashDown = useRef(new Animated.Value(0)).current;
  const flashLeft = useRef(new Animated.Value(0)).current;
  const flashRight = useRef(new Animated.Value(0)).current;
  const tapFlash = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  function flashDir(anim: Animated.Value) {
    Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
  }

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gs) =>
      Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4,

    onPanResponderGrant: () => {
      hasSwiped.current = false;
      Animated.spring(pressScale, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 60,
        bounciness: 0,
      }).start();
    },

    onPanResponderMove: (_, gs) => {
      if (hasSwiped.current) return;
      const absDx = Math.abs(gs.dx);
      const absDy = Math.abs(gs.dy);
      if (absDx < SWIPE_THRESHOLD && absDy < SWIPE_THRESHOLD) return;

      hasSwiped.current = true;
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      if (absDx > absDy) {
        if (gs.dx > 0) { flashDir(flashRight); onRight(); }
        else { flashDir(flashLeft); onLeft(); }
      } else {
        if (gs.dy > 0) { flashDir(flashDown); onDown(); }
        else { flashDir(flashUp); onUp(); }
      }
    },

    onPanResponderRelease: (_, gs) => {
      Animated.spring(pressScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 40,
        bounciness: 3,
      }).start();

      if (!hasSwiped.current) {
        const absDx = Math.abs(gs.dx);
        const absDy = Math.abs(gs.dy);
        if (absDx < SWIPE_THRESHOLD && absDy < SWIPE_THRESHOLD) {
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          flashDir(tapFlash);
          onOk();
        }
      }
      hasSwiped.current = false;
    },

    onPanResponderTerminate: () => {
      hasSwiped.current = false;
      Animated.spring(pressScale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
    },
  });

  const FLASH_COLOR = colors.primary + "55";
  const ARROW_COLOR = colors.mutedForeground + "99";

  return (
    <Animated.View
      style={[
        styles.pad,
        {
          width,
          height,
          borderRadius: 22,
          backgroundColor: "rgba(255,255,255,0.05)",
          borderColor: "rgba(255,255,255,0.10)",
          transform: [{ scale: pressScale }],
        },
      ]}
      {...panResponder.panHandlers}
    >
      {/* Tap flash */}
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          {
            borderRadius: 22,
            backgroundColor: FLASH_COLOR,
            opacity: tapFlash,
            pointerEvents: "none",
          },
        ]}
      />

      {/* UP flash */}
      <Animated.View
        style={[
          styles.flashUp,
          { borderRadius: 22, backgroundColor: FLASH_COLOR, opacity: flashUp, pointerEvents: "none" },
        ]}
      />
      {/* DOWN flash */}
      <Animated.View
        style={[
          styles.flashDown,
          { borderRadius: 22, backgroundColor: FLASH_COLOR, opacity: flashDown, pointerEvents: "none" },
        ]}
      />
      {/* LEFT flash */}
      <Animated.View
        style={[
          styles.flashLeft,
          { borderRadius: 22, backgroundColor: FLASH_COLOR, opacity: flashLeft, pointerEvents: "none" },
        ]}
      />
      {/* RIGHT flash */}
      <Animated.View
        style={[
          styles.flashRight,
          { borderRadius: 22, backgroundColor: FLASH_COLOR, opacity: flashRight, pointerEvents: "none" },
        ]}
      />

      {/* Direction hint arrows */}
      <Text style={[styles.arrowTop, { color: ARROW_COLOR }]}>▲</Text>
      <Text style={[styles.arrowBottom, { color: ARROW_COLOR }]}>▼</Text>
      <Text style={[styles.arrowLeft, { color: ARROW_COLOR }]}>◀</Text>
      <Text style={[styles.arrowRight, { color: ARROW_COLOR }]}>▶</Text>

      {/* Center OK hint */}
      <View style={styles.centerHint}>
        <Text style={[styles.centerText, { color: colors.mutedForeground + "88" }]}>
          OK
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pad: {
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  flashUp: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "45%",
  },
  flashDown: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "45%",
  },
  flashLeft: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "45%",
  },
  flashRight: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: "45%",
  },
  arrowTop: {
    position: "absolute",
    top: 10,
    fontSize: 10,
    alignSelf: "center",
  },
  arrowBottom: {
    position: "absolute",
    bottom: 10,
    fontSize: 10,
    alignSelf: "center",
  },
  arrowLeft: {
    position: "absolute",
    left: 12,
    fontSize: 10,
  },
  arrowRight: {
    position: "absolute",
    right: 12,
    fontSize: 10,
  },
  centerHint: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  centerText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    letterSpacing: 1.5,
  },
});
