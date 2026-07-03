import { UserProfilePage } from "@/components/user/UserProfilePage";

export default function UserPage({
  params,
}: {
  params: { id: string; tab?: string[] };
}) {
  return <UserProfilePage userId={params.id} />;
}
