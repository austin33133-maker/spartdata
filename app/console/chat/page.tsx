import { redirect } from "next/navigation";

/** Legacy URL — unified with dedicated text chat page. */
export default function ConsoleChatRedirectPage() {
  redirect("/chat");
}
