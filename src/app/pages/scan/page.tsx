import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import ScanImage from "@/components/scan/ScanImage";
import { PageHeader, PageShell } from "@/components/ui/page-shell";

export default async function ScanPage() {
  const user = await getUser();

  if (!user) {
    redirect("/pages/signin");
  }

  return (
    <PageShell>
      <PageHeader
        title="Scan"
        description="Take a photo of your fridge or pantry, or choose one from your library."
        meta={user.email}
      />
      <div className="animate-rise-delay-1">
        <ScanImage />
      </div>
    </PageShell>
  );
}
