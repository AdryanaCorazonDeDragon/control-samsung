import React, { useState } from "react";
import {
  Platform,
  ScrollView,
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
import { DPad } from "@/components/DPad";
import { ConnectionModal } from "@/components/ConnectionModal";
import { KeyboardModal } from "@/components/KeyboardModal";
import { ShortcutButton } from "@/components/ShortcutButton";

export default function RemoteScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sendKey, status, mode, shortcuts } = useRemote();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const isConnected = status === "connected";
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
        { backgroundColor: colors.background, paddingTop: topPad, paddingBottom: bottomPad },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* ─── TOP BAR ──────────────────────────────────── */}
      <View style={styles.topBar}>
        {/* Keyboard button */}
        <TouchableOpacity
          onPress={() => setKeyboardVisible(true)}
          style={[styles.topBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          testID="keyboard-btn"
        >
          <Ionicons name="keypad-outline" size={20} color={colors.foreground} />
        </TouchableOpacity>

        {/* Status + device */}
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
            size={13}
            color={colors.mutedForeground}
          />
        </TouchableOpacity>

        {/* 3-dot options */}
        <TouchableOpacity
          onPress={() => setSettingsVisible(true)}
          style={[styles.topBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          testID="settings-btn"
        >
          <Ionicons name="ellipsis-vertical" size={20} color={colors.foreground} />
        </TouchableOpacity>

        {/* Power */}
        <RemoteButton
          onPress={() => sendKey("KEY_POWER")}
          variant="danger"
          size="md"
          icon={<Ionicons name="power" size={20} color="#fff" />}
          testID="power-btn"
        />
      </View>

      {/* ─── VOLUME + DPAD + CHANNEL ──────────────────── */}
      <View style={styles.mainRow}>
        {/* Volume column */}
        <View style={styles.sideCol}>
          <Text style={[styles.colLabel, { color: colors.mutedForeground }]}>VOL</Text>
          <RemoteButton
            onPress={() => sendKey("KEY_VOLUP")}
            icon={<Ionicons name="add" size={22} color={colors.foreground} />}
            size="md"
            testID="vol-up"
          />
          <View style={styles.colGap} />
          <RemoteButton
            onPress={() => sendKey("KEY_VOLDOWN")}
            icon={<Ionicons name="remove" size={22} color={colors.foreground} />}
            size="md"
            testID="vol-down"
          />
        </View>

        {/* DPad */}
        <View style={styles.dpadWrap}>
          <DPad
            onUp={() => sendKey("KEY_UP")}
            onDown={() => sendKey("KEY_DOWN")}
            onLeft={() => sendKey("KEY_LEFT")}
            onRight={() => sendKey("KEY_RIGHT")}
            onOk={() => sendKey("KEY_ENTER")}
          />
        </View>

        {/* Channel column */}
        <View style={styles.sideCol}>
          <Text style={[styles.colLabel, { color: colors.mutedForeground }]}>CH</Text>
          <RemoteButton
            onPress={() => sendKey("KEY_CHUP")}
            icon={<Ionicons name="chevron-up" size={22} color={colors.foreground} />}
            size="md"
            testID="ch-up"
          />
          <View style={styles.colGap} />
          <RemoteButton
            onPress={() => sendKey("KEY_CHDOWN")}
            icon={<Ionicons name="chevron-down" size={22} color={colors.foreground} />}
            size="md"
            testID="ch-down"
          />
        </View>
      </View>

      {/* ─── FUNCTION ROW ─────────────────────────────── */}
      <View style={styles.funcRow}>
        <RemoteButton
          onPress={() => sendKey("KEY_MENU")}
          icon={<Ionicons name="menu" size={20} color={colors.foreground} />}
          label="MENU"
          size="md"
        />
        <RemoteButton
          onPress={() => sendKey("KEY_HOME")}
          icon={<Ionicons name="home-outline" size={20} color={colors.foreground} />}
          label="HOME"
          size="md"
        />
        <RemoteButton
          onPress={() => sendKey("KEY_RETURN")}
          icon={<Ionicons name="arrow-back" size={20} color={colors.foreground} />}
          label="BACK"
          size="md"
        />
        <RemoteButton
          onPress={() => sendKey("KEY_MUTE")}
          icon={<Ionicons name="volume-mute-outline" size={20} color={colors.foreground} />}
          label="MUTE"
          size="md"
        />
      </View>

      {/* ─── APP SHORTCUTS ────────────────────────────── */}
      <View style={styles.shortcutsSection}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Accesos rápidos  ·  mantén presionado para editar
        </Text>
        <View style={styles.shortcutsGrid}>
          <View style={styles.shortcutsRow}>
            <ShortcutButton index={0} shortcut={shortcuts[0]} />
            <ShortcutButton index={1} shortcut={shortcuts[1]} />
          </View>
          <View style={styles.shortcutsRow}>
            <ShortcutButton index={2} shortcut={shortcuts[2]} />
            <ShortcutButton index={3} shortcut={shortcuts[3]} />
          </View>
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
  },
  topBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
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
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  sideCol: {
    alignItems: "center",
    gap: 0,
    width: 56,
  },
  colLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  colGap: {
    height: 10,
  },
  dpadWrap: {
    flex: 1,
    alignItems: "center",
  },
  funcRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  shortcutsSection: {
    paddingHorizontal: 16,
    flex: 1,
  },
  sectionLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginBottom: 10,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  shortcutsGrid: {
    gap: 10,
  },
  shortcutsRow: {
    flexDirection: "row",
    gap: 10,
  },
});
