import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

const assetKind = z.enum(["cmap", "font"]);

/** The self-contained pdf.js page that Android runs in an HtmlFrame. */
export const viewerPageRpc = defineRpc({
  name: "viewer.page",
  permissions: ["workspace.read"],
  input: z.object({}),
  output: z.object({ html: z.string() }),
});

/** A font or character map that a PDF uses without embedding it. */
export const viewerAssetRpc = defineRpc({
  name: "viewer.asset",
  permissions: ["workspace.read"],
  input: z.object({ kind: assetKind, name: z.string() }),
  output: z.instanceof(Uint8Array),
});

/** What the viewer page posts to the panel. */
export const pageMessage = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready") }),
  z.object({ type: z.literal("pull"), id: z.number(), offset: z.number().int().nonnegative() }),
  z.object({ type: z.literal("asset"), request: z.number(), kind: assetKind, name: z.string() }),
  z.object({ type: z.literal("shown") }),
  z.object({ type: z.literal("failed"), message: z.string() }),
]);
