import { redirect } from "next/navigation";

export default function LegacyExploreRedirect() {
  redirect("/growth?tab=explore");
}
