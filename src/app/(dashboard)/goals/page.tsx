import { redirect } from "next/navigation";

export default function LegacyGoalsRedirect() {
  redirect("/growth?tab=goals");
}
