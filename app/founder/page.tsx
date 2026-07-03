import { redirect } from "next/navigation";

/** 旧链接 → 统一管理后台 */
export default function FounderPage() {
  redirect("/admin");
}
