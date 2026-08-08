
import ImageUpload from "@/components/scan/ImageUpload";
import TestScan from "@/components/scan/TestScan";
export default function ScanPage() {
    return (
      <div>
        <h1>Scan</h1>

        <h2> Upload an image to be scanned! </h2>
        <ImageUpload />
        <TestScan />
        
      </div>
    );
  }