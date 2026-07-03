import { redirect } from "next/navigation";

/** 旧营销定价页 → 新会员中心 */
export default function VipHomeRedirect() {
  redirect("/me/membership");
}
