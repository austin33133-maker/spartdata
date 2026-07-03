import type { ComponentProps } from "react";
import { SpartPotato } from "./SpartPotato";

/** @deprecated 请使用 SpartPotato — 保留兼容 */
export function LittleMango(props: ComponentProps<typeof SpartPotato>) {
  return <SpartPotato {...props} />;
}
