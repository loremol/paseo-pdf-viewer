import { type PluginFilePanelProps, useFileUrl } from "@getpaseo/plugin/client";
import { DocumentFrame, Loading } from "@getpaseo/plugin/client/ui";
import { Platform } from "react-native";
import { AndroidPdf } from "./android-pdf";
import { Message } from "./message";

export function PdfPanel(props: PluginFilePanelProps) {
  // Android's WebView is the only one that cannot show a PDF by itself.
  return Platform.OS === "android" ? <AndroidPdf {...props} /> : <SystemPdf {...props} />;
}

function SystemPdf({ file, theme }: PluginFilePanelProps) {
  const url = useFileUrl(file);
  if (url.status === "loading") return <Loading />;
  if (url.status === "error") return <Message theme={theme} text={url.error.message} />;
  return <DocumentFrame url={url.url} testID="pdf-panel" />;
}
