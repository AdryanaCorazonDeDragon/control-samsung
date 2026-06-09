import React, { useState } from "react";
import {
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useRemote } from "@/context/RemoteContext";
import { RemoteButton } from "@/components/RemoteButton";
import { TouchPad } from "@/components/TouchPad";
import { ConnectionModal } from "@/components/ConnectionModal";
import { KeyboardModal } from "@/components/KeyboardModal";
import { ShortcutButton } from "@/components/ShortcutButton";

export default function RemoteScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sendKey, status, mode, shortcuts } = useRemote();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const statusColor =
    status === "connected"
      ? colors.success
      : status === "connecting"
      ? colors.warning
      : status === "error"
      ? colors.destructive
      : colors.mutedForeground;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: topPad,
          paddingBottom: bottomPad,
        },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* ─── TOP BAR ──────────────────────────────────── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => setKeyboardVisible(true)}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          testID="keyboard-btn"
        >
          <Ionicons name="keypad-outline" size={19} color={colors.foreground} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSettingsVisible(true)}
          style={styles.statusPill}
        >
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusLabel, { color: colors.mutedForeground }]}>
            {status === "connected"
              ? "Samsung TV"
              : status === "connecting"
              ? "Conectando…"
              : "Sin conexión"}
          </Text>
          <Ionicons
            name={mode === "wifi" ? "wifi" : "bluetooth"}
            size={12}
            color={colors.mutedForeground}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSettingsVisible(true)}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          testID="settings-btn"
        >
          <Ionicons name="ellipsis-vertical" size={19} color={colors.foreground} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => sendKey("KEY_POWER")}
          style={styles.powerBtn}
          testID="power-btn"
          activeOpacity={0.8}
        >
          <Ionicons name="power" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ─── VOLUME + TOUCHPAD + CHANNEL ─────────────── */}
      <View style={styles.centerSection}>
        {/* Volume column */}
        <View style={styles.sideCol}>
          <Text style={[styles.colLabel, { color: colors.mutedForeground }]}>VOL</Text>
          <View
            style={[
              styles.sideGroup,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              onPress={() => sendKey("KEY_VOLUP")}
              style={styles.sideBtn}
              testID="vol-up"
            >
              <Ionicons name="add" size={22} color={colors.foreground} />
            </TouchableOpacity>
            <View style={[styles.sideDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              onPress={() => sendKey("KEY_VOLDOWN")}
              style={styles.sideBtn}
              testID="vol-down"
            >
              <Ionicons name="remove" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>
        </View>

        {/* TouchPad */}
        <View style={styles.padWrap}>
          <TouchPad
            onUp={() => sendKey("KEY_UP")}
            onDown={() => sendKey("KEY_DOWN")}
            onLeft={() => sendKey("KEY_LEFT")}
            onRight={() => sendKey("KEY_RIGHT")}
            onOk={() => sendKey("KEY_ENTER")}
            width={190}
            height={190}
          />
        </View>

        {/* Channel column */}
        <View style={styles.sideCol}>
          <Text style={[styles.colLabel, { color: colors.mutedForeground }]}>CH</Text>
          <View
            style={[
              styles.sideGroup,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              onPress={() => sendKey("KEY_CHUP")}
              style={styles.sideBtn}
              testID="ch-up"
            >
              <Ionicons name="chevron-up" size={22} color={colors.foreground} />
            </TouchableOpacity>
            <View style={[styles.sideDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              onPress={() => sendKey("KEY_CHDOWN")}
              style={styles.sideBtn}
              testID="ch-down"
            >
              <Ionicons name="chevron-down" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* ─── FUNCTION ROW ─────────────────────────────── */}
      <View style={styles.funcRow}>
        {[
          { key: "KEY_MENU", icon: "menu" as const, label: "MENU" },
          { key: "KEY_HOME", icon: "home-outline" as const, label: "HOME" },
          { key: "KEY_RETURN", icon: "arrow-back" as const, label: "BACK" },
          { key: "KEY_MUTE", icon: "volume-mute-outline" as const, label: "MUTE" },
        ].map(({ key, icon, label }) => (
          <TouchableOpacity
            key={key}
            onPress={() => sendKey(key)}
            style={[
              styles.funcBtn,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Ionicons name={icon} size={18} color={colors.foreground} />
            <Text style={[styles.funcLabel, { color: colors.mutedForeground }]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ─── APP SHORTCUTS ────────────────────────────── */}
      <View style={styles.shortcuts}>
        <Text style={[styles.shortcutsHint, { color: colors.mutedForeground }]}>
          mantén presionado para editar
        </Text>
        <View style={styles.shortcutsRow}>
          <ShortcutButton index={0} shortcut={shortcuts[0]} />
          <ShortcutButton index={1} shortcut={shortcuts[1]} />
        </View>
        <View style={styles.shortcutsRow}>
          <ShortcutButton index={2} shortcut={shortcuts[2]} />
          <ShortcutButton index={3} shortcut={shortcuts[3]} />
        </View>
      </View>

      {/* ─── MODALS ───────────────────────────────────── */}
      <ConnectionModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
      <KeyboardModal
        visible={keyboardVisible}
        onClose={() => setKeyboardVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  /* Top bar */
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  statusPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  powerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#e8302a",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#e8302a",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5,
  },

  /* Center section: VOL | TOUCHPAD | CH */
  centerSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 14,
  },
  sideCol: {
    alignItems: "center",
    gap: 8,
  },
  colLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  sideGroup: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    width: 52,
  },
  sideBtn: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  sideDivider: {
    height: 1,
    marginHorizontal: 10,
  },
  padWrap: {
    alignItems: "center",
    justifyContent: "center",
  },

  /* Function row */
  funcRow: {
    flexDirection: "row",
    paddingHorizontal: 18,
    gap: 10,
    paddingVertical: 4,
  },
  funcBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  funcLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },

  /* Shortcuts */
  shortcuts: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    gap: 10,
  },
  shortcutsHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  shortcutsRow: {
    flexDirection: "row",
    gap: 10,
  },
});
