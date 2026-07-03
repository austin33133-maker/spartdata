import { redirect } from "next/navigation";

/** 旧画廊路由 → 灵感广场 */
export default function GalleryPage() {
  redirect("/inspiration");
}
