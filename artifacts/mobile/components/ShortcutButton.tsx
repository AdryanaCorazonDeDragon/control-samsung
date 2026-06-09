import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Alert,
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

import { useColors } from "@/hooks/useColors";
import { type AppShortcut, useRemote } from "@/context/RemoteContext";

interface ShortcutButtonProps {
  index: number;
  shortcut: AppShortcut;
}

const APP_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  "11101200001": "play-circle",
  "111299001912": "logo-youtube",
  "3201910019365": "bag",
  "3201901017640": "planet",
};

const APP_COLORS: Record<string, string> = {
  "11101200001": "#E50914",
  "111299001912": "#FF0000",
  "3201910019365": "#00A8E1",
  "3201901017640": "#113CCF",
};

function EditModal({
  visible,
  shortcut,
  onSave,
  onClose,
}: {
  visible: boolean;
  shortcut: AppShortcut;
  onSave: (s: AppShortcut) => void;
  onClose: () => void;
}) {
  const colors = useColors();
  const [label, setLabel] = useState(shortcut.label);
  const [appId, setAppId] = useState(shortcut.appId);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <View
        style={[
          styles.editSheet,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.editTitle, { color: colors.foreground }]}>
          Editar acceso directo
        </Text>

        <Text style={[styles.editLabel, { color: colors.mutedForeground }]}>
          Nombre
        </Text>
        <TextInput
          value={label}
          onChangeText={setLabel}
          style={[
            styles.editInput,
            {
              backgroundColor: colors.muted,
              color: colors.foreground,
              borderColor: colors.border,
            },
          ]}
        />

        <Text style={[styles.editLabel, { color: colors.mutedForeground }]}>
          ID de App (Samsung Tizen)
        </Text>
        <TextInput
          value={appId}
          onChangeText={setAppId}
          keyboardType="numeric"
          style={[
            styles.editInput,
            {
              backgroundColor: colors.muted,
              color: colors.foreground,
              borderColor: colors.border,
            },
          ]}
        />

        <View style={styles.editBtns}>
          <TouchableOpacity
            onPress={onClose}
            style={[
              styles.editBtn,
              { backgroundColor: colors.muted, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.editBtnText, { color: colors.foreground }]}>
              Cancelar
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onSave({ ...shortcut, label, appId });
              onClose();
            }}
            style={[styles.editBtn, { backgroundColor: colors.primary }]}
          >
            <Text
              style={[
                styles.editBtnText,
                { color: colors.primaryForeground },
              ]}
            >
              Guardar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export function ShortcutButton({ index, shortcut }: ShortcutButtonProps) {
  const colors = useColors();
  const { launchApp, setShortcut, status } = useRemote();
  const scale = useRef(new Animated.Value(1)).current;
  const [editVisible, setEditVisible] = useState(false);

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.9,
      useNativeDriver: true,
      speed: 50,
      bounciness: 0,
    }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const handlePress = () => {
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    launchApp(shortcut.appId);
  };

  const handleLongPress = () => {
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setEditVisible(true);
  };

  const accentColor = APP_COLORS[shortcut.appId] ?? colors.primary;
  const iconName: keyof typeof Ionicons.glyphMap =
    APP_ICONS[shortcut.appId] ?? "apps";

  return (
    <>
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          onPress={handlePress}
          onLongPress={handleLongPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
          style={[
            styles.btn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[styles.iconWrap, { backgroundColor: accentColor + "22" }]}
          >
            <Ionicons name={iconName} size={22} color={accentColor} />
          </View>
          <Text
            style={[styles.label, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {shortcut.label}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <EditModal
        visible={editVisible}
        shortcut={shortcut}
        onSave={(s) => setShortcut(index, s)}
        onClose={() => setEditVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  editSheet: {
    position: "absolute",
    left: 24,
    right: 24,
    top: "30%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
  },
  editTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    marginBottom: 20,
  },
  editLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  editInput: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    marginBottom: 16,
  },
  editBtns: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  editBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  editBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
});
