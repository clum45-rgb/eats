"use server";

import { scanImage } from "@/services/scanService";

export async function testScan() {
    await scanImage("e4a60c8a-aac4-47cd-b15c-aed68b8ec61e/1786136108964-flowers-fruits-garden-strawberry-plant-species.JPG");
}