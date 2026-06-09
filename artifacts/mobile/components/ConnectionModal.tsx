import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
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

interface ConnectionModalProps {
  visible: boolean;
  onClose: () => void;
}

export function ConnectionModal({ visible, onClose }: ConnectionModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { tvIp, setTvIp, mode, toggleMode, connect, disconnect, status } =
    useRemote();
  const [inputIp, setInputIp] = useState(tvIp);

  useEffect(() => {
    if (visible) setInputIp(tvIp);
  }, [visible, tvIp]);

  const handleSave = () => {
    setTvIp(inputIp.trim());
    disconnect();
    onClose();
  };

  const handleConnect = () => {
    setTvIp(inputIp.trim());
    connect();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.kvWrapper}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              paddingBottom: insets.bottom + 24,
            },
          ]}
        >
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <Text style={[styles.title, { color: colors.foreground }]}>
            Configuración
          </Text>

          {/* TV IP */}
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Dirección IP de la TV
          </Text>
          <TextInput
            value={inputIp}
            onChangeText={setInputIp}
            placeholder="192.168.1.100"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="decimal-pad"
            style={[
              styles.input,
              {
                backgroundColor: colors.muted,
                color: colors.foreground,
                borderColor: colors.border,
              },
            ]}
          />

          {/* Connection mode toggle */}
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Modo de conexión
          </Text>
          <View style={styles.modeRow}>
            <TouchableOpacity
              onPress={() => mode !== "wifi" && toggleMode()}
              style={[
                styles.modeBtn,
                {
                  backgroundColor:
                    mode === "wifi" ? colors.primary : colors.muted,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="wifi"
                size={18}
                color={
                  mode === "wifi"
                    ? colors.primaryForeground
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.modeBtnText,
                  {
                    color:
                      mode === "wifi"
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
                ]}
              >
                Wi-Fi
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => mode !== "bluetooth" && toggleMode()}
              style={[
                styles.modeBtn,
                {
                  backgroundColor:
                    mode === "bluetooth" ? colors.primary : colors.muted,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="bluetooth"
                size={18}
                color={
                  mode === "bluetooth"
                    ? colors.primaryForeground
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.modeBtnText,
                  {
                    color:
                      mode === "bluetooth"
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
                ]}
              >
                Bluetooth
              </Text>
            </TouchableOpacity>
          </View>

          {mode === "bluetooth" && (
            <Text style={[styles.note, { color: colors.warning }]}>
              Bluetooth requiere build nativo (no disponible en Expo Go)
            </Text>
          )}

          {/* Status indicator */}
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    status === "connected"
                      ? colors.success
                      : status === "connecting"
                      ? colors.warning
                      : status === "error"
                      ? colors.destructive
                      : colors.mutedForeground,
                },
              ]}
            />
            <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
              {status === "connected"
                ? "Conectado"
                : status === "connecting"
                ? "Conectando..."
                : status === "error"
                ? "Error de conexión"
                : "Desconectado"}
            </Text>
          </View>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              onPress={handleSave}
              style={[
                styles.actionBtn,
                { backgroundColor: colors.muted, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.actionBtnText, { color: colors.foreground }]}>
                Guardar
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConnect}
              style={[
                styles.actionBtn,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.actionBtnText,
                  { color: colors.primaryForeground },
                ]}
              >
                Conectar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  kvWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    marginBottom: 20,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    marginBottom: 20,
  },
  modeRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
  },
  modeBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  note: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginBottom: 16,
    textAlign: "center",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  btnRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  actionBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
});
