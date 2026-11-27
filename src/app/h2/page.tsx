import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { H2Client } from "./H2Client";

export default async function Hoofdstuk2Page() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return <H2Client userId={user.id} userEmail={user.email || ""} />;
}
