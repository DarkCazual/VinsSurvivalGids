import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <DashboardClient
      userId={user.id}
      userEmail={user.email || "ondernemer@vinssurvivalgids.nl"}
    />
  );
}
