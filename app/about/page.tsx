import { redirect } from "next/navigation";

/** Legacy /about → canonical /company */
export default function AboutRedirectPage() {
  redirect("/company");
}
