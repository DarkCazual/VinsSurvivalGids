import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { H1Client } from "./H1Client";

export default async function Hoofdstuk1Page() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return <H1Client userId={user.id} userEmail={user.email || ""} />;
}
