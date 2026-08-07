import { openai } from "@/lib/openai/openai";
import { createClient } from "@/lib/supabase/server";

export async function scanImage(path: string) {
    const supabase = await createClient();

    const { data, error } = await supabase.storage
        .from("ingredient-images")
        .createSignedUrl(path, 60);

    if (error) {
        throw error;
    }

    const signedUrl = data.signedUrl;

    console.log("Signed URL: ", signedUrl);
    
    const response = await openai.responses.create({
        model: "gpt-5.5",
        input: [
            {
                role: "user",
                content: [
                    {
                        type: "input_text",
                        text: "Identify all food ingredients visible in this image. Return only the ingredient names.",
                    },
                    {
                        type: "input_image",
                        image_url: signedUrl,
                        detail: "auto",
                    },
                ],
            },
        ],
    });


    // TODO
}
