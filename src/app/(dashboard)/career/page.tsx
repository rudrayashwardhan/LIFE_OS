import { redirect } from "next/navigation";

export default function LegacyCareerRedirect() {
  redirect("/growth?tab=career");
}
