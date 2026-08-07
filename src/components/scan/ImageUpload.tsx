"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { scanImage } from "@/services/scanService";
export default function ImageUpload() {
    const [image, setImage] = useState<File>();

    async function uploadImage() {
        if (!image) return;

        const supabase = await createClient();
        const fileName = `${Date.now()}-${image.name}`;
        const { data: { user } } = await supabase.auth.getUser();
        const filePath = `${user?.id}/${fileName}`;
        if (!user) {
            console.error("User not found");
            return;
        }
        
        const { error } = await supabase.storage
            .from("ingredient-images")
            .upload(filePath, image);
    
        if (error) {
            console.error(error);
            return;
        }
        
        console.log("Upload successful!");
       
    }

    return (
        <div>
            <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (file) {
                        setImage(file);
                    }
                }}
            />

            <button onClick={uploadImage}>
                Upload
            </button>
        </div>
    );
}

