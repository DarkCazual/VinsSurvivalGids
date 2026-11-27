import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { H3Client } from "../h3/H3Client";

export default async function HuisstijlPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <H3Client
      userId={user.id}
      userEmail={user.email || ""}
      initialTab="huisstijl"
    />
  );
}
