const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const CODES = Uint8Array.from(ALPHABET, (character) => character.charCodeAt(0));
const PAD = 61;
const TEXT_BLOCK = 8192;

/** Base64 without `btoa`, which not every React Native runtime has. */
export function toBase64(bytes: Uint8Array): string {
  const out = new Uint8Array(Math.ceil(bytes.length / 3) * 4);
  let position = 0;
  for (let index = 0; index < bytes.length; index += 3) {
    const left = bytes.length - index;
    const group =
      (bytes[index] << 16) |
      ((left > 1 ? bytes[index + 1] : 0) << 8) |
      (left > 2 ? bytes[index + 2] : 0);
    out[position++] = CODES[group >> 18];
    out[position++] = CODES[(group >> 12) & 63];
    out[position++] = left > 1 ? CODES[(group >> 6) & 63] : PAD;
    out[position++] = left > 2 ? CODES[group & 63] : PAD;
  }
  const parts: string[] = [];
  for (let start = 0; start < out.length; start += TEXT_BLOCK) {
    parts.push(String.fromCharCode(...out.subarray(start, start + TEXT_BLOCK)));
  }
  return parts.join("");
}
