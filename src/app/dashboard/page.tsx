import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { DashboardClient } from "./DashboardClient";
import { SiteFooter } from "@/components/SiteFooter";

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface)] text-[var(--text)]">
      <div className="flex-grow">
        <DashboardClient
          userId={user.id}
          userEmail={user.email || "ondernemer@vinssurvivalgids.nl"}
        />
      </div>
      <SiteFooter />
    </div>
  );
}
