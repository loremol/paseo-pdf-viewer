import { type PluginFilePanelProps, useFileBytes, useRpc } from "@getpaseo/plugin/client";
import { HtmlFrame, type HtmlFrameHandle, Loading } from "@getpaseo/plugin/client/ui";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { pageMessage, viewerAssetRpc, viewerPageRpc } from "../shared/viewer";
import { toBase64 } from "./base64";
import { Message } from "./message";

// A frame message holds at most 4 MB. A multiple of 3 keeps base64 padding out of the middle.
const CHUNK_BYTES = 768 * 1024;

export function AndroidPdf({ file, theme, host }: PluginFilePanelProps) {
  const contents = useFileBytes(file);
  const loadPage = useRpc(viewerPageRpc);
  const loadAsset = useRpc(viewerAssetRpc);
  const page = useQuery({
    queryKey: ["paseo-pdf-viewer", host.id, "page"],
    queryFn: () => loadPage({}),
    staleTime: Infinity,
  });

  const frame = useRef<HtmlFrameHandle>(null);
  const sent = useRef<{ id: number; bytes: Uint8Array } | null>(null);
  // Counts page loads, because Android can kill and reload a WebView in the background.
  const [pageLoads, setPageLoads] = useState(0);
  const [shown, setShown] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const bytes = contents.status === "ready" ? contents.bytes : null;
  useEffect(() => {
    if (pageLoads === 0 || !bytes) return;
    const id = (sent.current?.id ?? 0) + 1;
    sent.current = { id, bytes };
    setFailure(null);
    frame.current?.postMessage({ type: "load", id, size: bytes.length });
  }, [pageLoads, bytes]);

  const { surface0, foreground } = theme.colors;
  useEffect(() => {
    if (pageLoads === 0) return;
    frame.current?.postMessage({ type: "theme", background: surface0, foreground });
  }, [pageLoads, surface0, foreground]);

  async function sendAsset(request: number, kind: "cmap" | "font", name: string) {
    const data = await loadAsset({ kind, name }).then(toBase64, () => null);
    frame.current?.postMessage({ type: "asset", request, data });
  }

  function onMessage(value: unknown) {
    const parsed = pageMessage.safeParse(value);
    if (!parsed.success) return;
    const message = parsed.data;
    switch (message.type) {
      case "ready":
        setPageLoads((count) => count + 1);
        return;
      case "pull": {
        const current = sent.current;
        if (current?.id !== message.id) return;
        const chunk = current.bytes.subarray(message.offset, message.offset + CHUNK_BYTES);
        frame.current?.postMessage({
          type: "chunk",
          id: message.id,
          offset: message.offset,
          data: toBase64(chunk),
        });
        return;
      }
      case "asset":
        void sendAsset(message.request, message.kind, message.name);
        return;
      case "shown":
        setShown(true);
        setFailure(null);
        return;
      case "failed":
        setFailure(message.message);
        return;
    }
  }

  const error =
    (contents.status === "error" && contents.error.message) ||
    (page.isError && page.error.message) ||
    failure;
  if (error) return <Message theme={theme} text={error} />;
  return (
    <View style={{ flex: 1, backgroundColor: surface0 }}>
      {page.data ? (
        <HtmlFrame
          ref={frame}
          html={page.data.html}
          fill
          onMessage={onMessage}
          onError={(event) => {
            if (event.type === "load") setFailure(event.message);
          }}
          testID="pdf-panel"
        />
      ) : null}
      {shown ? null : (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Loading />
        </View>
      )}
    </View>
  );
}
