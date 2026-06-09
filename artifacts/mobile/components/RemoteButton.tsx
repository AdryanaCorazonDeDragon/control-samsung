import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

type Variant = "default" | "primary" | "danger" | "ghost" | "muted";
type Size = "sm" | "md" | "lg" | "xl";

interface RemoteButtonProps {
  onPress: () => void;
  icon?: React.ReactNode;
  label?: string;
  variant?: Variant;
  size?: Size;
  style?: ViewStyle;
  disabled?: boolean;
  testID?: string;
}

const SIZE_MAP: Record<Size, { box: number; font: number }> = {
  sm: { box: 40, font: 11 },
  md: { box: 52, font: 12 },
  lg: { box: 64, font: 13 },
  xl: { box: 78, font: 14 },
};

export function RemoteButton({
  onPress,
  icon,
  label,
  variant = "default",
  size = "md",
  style,
  disabled = false,
  testID,
}: RemoteButtonProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.88,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 30,
      bounciness: 4,
    }).start();
  };

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  const { box, font } = SIZE_MAP[size];

  const bgColor = (() => {
    switch (variant) {
      case "primary":
        return colors.primary;
      case "danger":
        return colors.destructive;
      case "ghost":
        return "transparent";
      case "muted":
        return colors.muted;
      default:
        return colors.card;
    }
  })();

  const textColor = (() => {
    switch (variant) {
      case "primary":
        return colors.primaryForeground;
      case "danger":
        return colors.destructiveForeground;
      default:
        return colors.foreground;
    }
  })();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        testID={testID}
        activeOpacity={1}
        style={[
          styles.button,
          {
            width: box,
            height: box,
            borderRadius: box / 2,
            backgroundColor: bgColor,
            borderColor: variant === "ghost" ? colors.border : "transparent",
            borderWidth: variant === "ghost" ? 1 : 0,
            opacity: disabled ? 0.4 : 1,
          },
        ]}
      >
        {icon}
        {label && (
          <Text
            style={[
              styles.label,
              { color: textColor, fontSize: font, marginTop: icon ? 2 : 0 },
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  label: {
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
});
