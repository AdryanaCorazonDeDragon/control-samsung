import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Platform,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";

interface DPadProps {
  onUp: () => void;
  onDown: () => void;
  onLeft: () => void;
  onRight: () => void;
  onOk: () => void;
}

const SWIPE_THRESHOLD = 28;
const PAD_SIZE = 210;
const CENTER_SIZE = 66;

function ArrowButton({
  onPress,
  icon,
  style,
}: {
  onPress: () => void;
  icon: keyof typeof Ionicons.glyphMap;
  style?: object;
}) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.85, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 3 }).start();
  };

  return (
    <Animated.View style={[style, { transform: [{ scale }] }]}>
      <TouchableOpacity
        onPress={() => {
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={[styles.arrowBtn, { backgroundColor: colors.card }]}
      >
        <Ionicons name={icon} size={20} color={colors.mutedForeground} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export function DPad({ onUp, onDown, onLeft, onRight, onOk }: DPadProps) {
  const colors = useColors();
  const okScale = useRef(new Animated.Value(1)).current;
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const hasSwiped = useRef(false);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gs) =>
      Math.abs(gs.dx) > 5 || Math.abs(gs.dy) > 5,

    onPanResponderGrant: (evt) => {
      hasSwiped.current = false;
      touchStartRef.current = {
        x: evt.nativeEvent.locationX,
        y: evt.nativeEvent.locationY,
      };
      Animated.spring(okScale, {
        toValue: 0.9,
        useNativeDriver: true,
        speed: 50,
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
        if (gs.dx > 0) onRight();
        else onLeft();
      } else {
        if (gs.dy > 0) onDown();
        else onUp();
      }
    },

    onPanResponderRelease: (_, gs) => {
      Animated.spring(okScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 40,
        bounciness: 4,
      }).start();

      if (!hasSwiped.current) {
        const absDx = Math.abs(gs.dx);
        const absDy = Math.abs(gs.dy);
        if (absDx < SWIPE_THRESHOLD && absDy < SWIPE_THRESHOLD) {
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onOk();
        }
      }
      hasSwiped.current = false;
    },
  });

  return (
    <View style={[styles.container, { width: PAD_SIZE, height: PAD_SIZE }]}>
      {/* Outer track ring */}
      <View
        style={[
          styles.ring,
          {
            width: PAD_SIZE,
            height: PAD_SIZE,
            borderRadius: PAD_SIZE / 2,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      />

      {/* Arrow buttons */}
      <ArrowButton
        onPress={onUp}
        icon="chevron-up"
        style={[styles.arrow, styles.arrowTop]}
      />
      <ArrowButton
        onPress={onDown}
        icon="chevron-down"
        style={[styles.arrow, styles.arrowBottom]}
      />
      <ArrowButton
        onPress={onLeft}
        icon="chevron-back"
        style={[styles.arrow, styles.arrowLeft]}
      />
      <ArrowButton
        onPress={onRight}
        icon="chevron-forward"
        style={[styles.arrow, styles.arrowRight]}
      />

      {/* Center OK touchpad */}
      <View
        {...panResponder.panHandlers}
        style={[styles.centerAbsolute, { marginLeft: -CENTER_SIZE / 2, marginTop: -CENTER_SIZE / 2 }]}
      >
        <Animated.View
          style={[
            styles.okBtn,
            {
              width: CENTER_SIZE,
              height: CENTER_SIZE,
              borderRadius: CENTER_SIZE / 2,
              backgroundColor: colors.secondary,
              borderColor: colors.border,
              transform: [{ scale: okScale }],
            },
          ]}
        >
          <Text style={[styles.okText, { color: colors.foreground }]}>OK</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const ARROW_OFFSET = 8;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  ring: {
    position: "absolute",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  arrow: {
    position: "absolute",
  },
  arrowTop: {
    top: ARROW_OFFSET,
    alignSelf: "center",
  },
  arrowBottom: {
    bottom: ARROW_OFFSET,
    alignSelf: "center",
  },
  arrowLeft: {
    left: ARROW_OFFSET,
    top: "50%",
    marginTop: -20,
  },
  arrowRight: {
    right: ARROW_OFFSET,
    top: "50%",
    marginTop: -20,
  },
  arrowBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  centerAbsolute: {
    position: "absolute",
    top: "50%",
    left: "50%",
  },
  okBtn: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  okText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    letterSpacing: 1,
  },
});
