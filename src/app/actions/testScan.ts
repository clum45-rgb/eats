"use server";

import { scanImage } from "@/services/scanService";

export async function testScan() {
    const ingredients = await scanImage("e4a60c8a-aac4-47cd-b15c-aed68b8ec61e/1786169719473-vegatables_test.JPG");
    console.log("Ingredients: ", ingredients);

    return ingredients
}