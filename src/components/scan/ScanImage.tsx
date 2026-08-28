"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Images } from "lucide-react";
import { uploadIngredientImage } from "@/app/actions/uploadIngredientImage";
import { scanIngredientImage } from "@/app/actions/scanIngredientImage";
import IngredientReview from "./IngredientReview";
import type { DetectedIngredient } from "@/services/scanService";
import { Button } from "@/components/ui/button";
import { fileToJpeg } from "@/lib/images/toJpeg";

function scanErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    if (/not authenticated/i.test(error.message)) {
      return "Sign in to scan photos.";
    }
    return error.message;
  }
  return "Scan failed. Try another photo.";
}

export default function ScanImage() {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const libraryInputRef = useRef<HTMLInputElement>(null);

  const [jpegFile, setJpegFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<DetectedIngredient[] | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFile(file: File | undefined) {
    if (!file) return;

    setError(null);
    setIngredients(null);
    setConverting(true);

    try {
      const jpeg = await fileToJpeg(file);
      setJpegFile(jpeg);
      setPreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(jpeg);
      });
    } catch (err) {
      console.error(err);
      setError(scanErrorMessage(err));
    } finally {
      setConverting(false);
      if (cameraInputRef.current) cameraInputRef.current.value = "";
      if (libraryInputRef.current) libraryInputRef.current.value = "";
    }
  }

  function clearPhoto() {
    setJpegFile(null);
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    setIngredients(null);
    setError(null);
  }

  async function handleScan() {
    if (!jpegFile) {
      setError("Take a photo or choose one from your library first.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.set("image", jpegFile);

      const path = await uploadIngredientImage(formData);
      const result = await scanIngredientImage(path);

      if (!result?.length) {
        setIngredients([]);
        setError("No ingredients found. Try a clearer photo of your fridge or pantry.");
        return;
      }

      setIngredients(result);
    } catch (err) {
      console.error(err);
      setError(scanErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
      <input
        ref={libraryInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      <div className="space-y-4 rounded-2xl border border-border/80 bg-card/70 p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            size="lg"
            className="flex-1"
            disabled={converting || loading}
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera className="size-4" />
            Take photo
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="flex-1"
            disabled={converting || loading}
            onClick={() => libraryInputRef.current?.click()}
          >
            <Images className="size-4" />
            Photo library
          </Button>
        </div>

        {converting ? (
          <p className="text-sm text-muted-foreground">Preparing photo…</p>
        ) : null}

        {previewUrl ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Selected fridge or pantry photo"
              className="max-h-80 w-full rounded-xl border border-border/70 object-contain bg-secondary/40"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                size="lg"
                disabled={loading || converting}
                onClick={handleScan}
                className="sm:flex-1"
              >
                {loading ? "Scanning…" : "Scan ingredients"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={loading || converting}
                onClick={clearPhoto}
              >
                Choose another
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Take a photo of your fridge or pantry, or pick one from Photos.
          </p>
        )}

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      {ingredients && ingredients.length > 0 ? (
        <IngredientReview ingredients={ingredients} />
      ) : null}
    </div>
  );
}
