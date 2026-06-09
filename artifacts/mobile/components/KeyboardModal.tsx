import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useRemote } from "@/context/RemoteContext";

interface KeyboardModalProps {
  visible: boolean;
  onClose: () => void;
}

export function KeyboardModal({ visible, onClose }: KeyboardModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sendKey, status } = useRemote();
  const [typed, setTyped] = useState("");
  const inputRef = useRef<TextInput>(null);
  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (visible) {
      setTyped("");
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        speed: 20,
        bounciness: 0,
      }).start(() => {
        setTimeout(() => inputRef.current?.focus(), 100);
      });
    } else {
      Animated.spring(slideAnim, {
        toValue: 300,
        useNativeDriver: true,
        speed: 25,
        bounciness: 0,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleChange = (newText: string) => {
    if (newText.length > typed.length) {
      // New character added
      const char = newText[newText.length - 1];
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (status === "connected") {
        const upper = char.toUpperCase();
        if (/[A-Z]/.test(upper)) {
          sendKey(`KEY_${upper}`);
        } else if (/[0-9]/.test(char)) {
          sendKey(`KEY_${char}`);
        } else if (char === " ") {
          sendKey("KEY_SPACE");
        }
      }
    } else if (newText.length < typed.length) {
      // Backspace
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (status === "connected") sendKey("KEY_DELETE");
    }
    setTyped(newText);
  };

  const handleEnter = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (status === "connected") sendKey("KEY_ENTER");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />

      <Animated.View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            paddingBottom: insets.bottom + 16,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        <Text style={[styles.title, { color: colors.mutedForeground }]}>
          Escribir en la TV
        </Text>

        {status !== "connected" && (
          <View
            style={[
              styles.warningBadge,
              { backgroundColor: colors.destructive + "22" },
            ]}
          >
            <Ionicons
              name="warning-outline"
              size={14}
              color={colors.destructive}
            />
            <Text style={[styles.warningText, { color: colors.destructive }]}>
              No conectado — los caracteres no se enviarán
            </Text>
          </View>
        )}

        {/* Display typed text */}
        <View
          style={[
            styles.display,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          <Text
            style={[
              styles.displayText,
              { color: typed ? colors.foreground : colors.mutedForeground },
            ]}
            numberOfLines={1}
          >
            {typed || "Escribe aquí..."}
          </Text>
        </View>

        {/* Hidden real input */}
        <TextInput
          ref={inputRef}
          value={typed}
          onChangeText={handleChange}
          style={styles.hiddenInput}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => {
              setTyped("");
              if (status === "connected") {
                for (let i = 0; i < typed.length; i++) sendKey("KEY_DELETE");
              }
            }}
            style={[
              styles.clearBtn,
              { backgroundColor: colors.muted, borderColor: colors.border },
            ]}
          >
            <Ionicons name="backspace-outline" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleEnter}
            style={[styles.enterBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons
              name="return-down-back"
              size={20}
              color={colors.primaryForeground}
            />
            <Text
              style={[styles.enterText, { color: colors.primaryForeground }]}
            >
              Enter
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 12,
    textAlign: "center",
  },
  warningBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 12,
  },
  warningText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  display: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    justifyContent: "center",
    marginBottom: 12,
  },
  displayText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
  },
  hiddenInput: {
    height: 0,
    opacity: 0,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  clearBtn: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  enterBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  enterText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
});
