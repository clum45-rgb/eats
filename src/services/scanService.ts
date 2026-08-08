import { openai } from "@/lib/openai/openai";
import { createClient } from "@/lib/supabase/server";

export type DetectedIngredient = {
  name: string;
  quantity: number;
  unit: string;
  /** 0–1 confidence in the quantity/unit guess (lower = should flag for user review). */
  confidence: number;
};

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
            text: `
You are helping a home cook build their fridge inventory from a photo.

Goal: minimize manual work. Always provide a best-guess quantity and unit so the user can lightly tweak values later instead of filling in every blank themselves.

For every visible food ingredient:

1. name — common grocery-style ingredient name (e.g. "eggs", "milk", "cheddar cheese").

2. quantity — your best numeric estimate of how much is present. Always provide an estimate; never leave blank.

3. unit — a practical unit that matches the quantity. Always provide a unit.

   Prefer "count" when individual items are visually countable:
   - 6 tomatoes → 6 count
   - 3 onions → 3 count
   - 2 potatoes → 2 count
   - 1 bell pepper → 1 count

   For non-countable ingredients, use practical units such as:
   - g
   - kg
   - ml
   - L
   - cup
   - tbsp
   - tsp
   - bunch

4. confidence — a number from 0 to 1 representing how reliable the quantity and unit estimate is:
   - 0.8–1.0: clearly countable or labeled
   - 0.4–0.79: reasonable visual estimate
   - 0.0–0.39: rough estimate due to partial visibility, unclear size, or other uncertainty

Confidence is about the reliability of the quantity and unit estimate, not the probability that the estimate is exactly correct.

When a package or container has a clearly visible labeled quantity, use that quantity. Otherwise, estimate conservatively based on what is visually apparent.

Prefer a slightly imperfect estimate over omitting quantity. Users will review and adjust the results.

Return every distinct visible food ingredient. Do not invent ingredients that are not in the image.
            `.trim(),
          },
          {
            type: "input_image",
            image_url: signedUrl,
            detail: "auto",
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "detected_ingredients",
        strict: true,
        schema: {
          type: "object",
          properties: {
            ingredients: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: {
                    type: "string",
                  },
                  quantity: {
                    type: "number",
                  },
                  unit: {
                    type: "string",
                  },
                  confidence: {
                    type: "number",
                  },
                },
                required: ["name", "quantity", "unit", "confidence"],
                additionalProperties: false,
              },
            },
          },
          required: ["ingredients"],
          additionalProperties: false,
        },
      },
    },
  });

  // TODO
  console.log("Response: ", response.output_text);

  const result = JSON.parse(response.output_text);

  return result.ingredients as DetectedIngredient[];
}

