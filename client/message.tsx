import type { PluginFilePanelProps } from "@getpaseo/plugin/client";
import { Text, View } from "react-native";

export function Message({ theme, text }: { theme: PluginFilePanelProps["theme"]; text: string }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        backgroundColor: theme.colors.surface0,
      }}
    >
      <Text
        style={{
          color: theme.colors.foregroundMuted,
          fontSize: theme.fontSize?.base ?? 14,
          textAlign: "center",
        }}
      >
        {text}
      </Text>
    </View>
  );
}
