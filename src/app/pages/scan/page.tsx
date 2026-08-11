import ScanImage from "@/components/scan/ScanImage";
import { PageHeader, PageShell } from "@/components/ui/page-shell";

export default function ScanPage() {
  return (
    <PageShell>
      <PageHeader
        title="Scan"
        description="Upload a photo of your fridge or pantry to detect ingredients."
      />
      <div className="animate-rise-delay-1">
        <ScanImage />
      </div>
    </PageShell>
  );
}
