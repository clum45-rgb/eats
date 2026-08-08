
import ImageUpload from "@/components/scan/ImageUpload";
import ScanImage from "@/components/scan/ScanImage";
export default function ScanPage() {
    return (
      <div>
        <h1>Scan</h1>

        <h2> Upload an image to be scanned! </h2>
      
        <ScanImage />
        
      </div>
    );
  }