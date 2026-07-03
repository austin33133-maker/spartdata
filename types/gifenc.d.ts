declare module "gifenc" {
  export function GIFEncoder(): {
    writeFrame: (
      data: Uint8Array,
      width: number,
      height: number,
      opts: Record<string, unknown>
    ) => void;
    finish: () => void;
    bytes: () => Uint8Array;
  };
  export function quantize(data: Uint8Array, colors: number): number[];
  export function applyPalette(data: Uint8Array, palette: number[]): Uint8Array;
}
