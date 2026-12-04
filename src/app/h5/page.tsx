import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { H5Client } from "./H5Client";
import { SiteFooter } from "@/components/SiteFooter";

export default async function Hoofdstuk5Page() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface)] text-[var(--text)] print:min-h-0 print:bg-white print:text-slate-900">
      <div className="flex-grow">
        <H5Client userId={user.id} userEmail={user.email || ""} />
      </div>
      <SiteFooter />
    </div>
  );
}
