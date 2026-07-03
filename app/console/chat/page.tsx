import { redirect } from "next/navigation";

/** Legacy URL — unified with Studio image generator. */
export default function ConsoleChatRedirectPage() {
  redirect("/ai-tool/image-generator");
}
