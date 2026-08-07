import { testScan } from "@/app/actions/testScan";
import ImageUpload from "@/components/scan/ImageUpload";
export default function ScanPage() {
    return (
      <div>
        <h1>Scan</h1>

        <h2> Upload an image to be scanned! </h2>
        <ImageUpload />
        <button onClick={testScan}>Test Scan</button>
      </div>
    );
  }