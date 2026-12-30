import type { PluginServerContext } from "@getpaseo/plugin/server";
import { assets, viewerHtml } from "./server/assets.generated";
import { viewerAssetRpc, viewerPageRpc } from "./shared/viewer";

export default function contribute(server: PluginServerContext) {
  server.handle(viewerPageRpc, () => ({ html: viewerHtml }));
  server.handle(viewerAssetRpc, ({ kind, name }) => {
    if (!Object.hasOwn(assets[kind], name)) throw new Error(`Unknown ${kind}: ${name}`);
    return new Uint8Array(Buffer.from(assets[kind][name], "base64"));
  });
  return () => {};
}
