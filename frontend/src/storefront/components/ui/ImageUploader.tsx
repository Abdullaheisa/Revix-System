"use client";

import React, { useRef, useState, type DragEvent } from "react";
import { RevixIcon } from "./RevixIcons";

export interface ImageUploaderProps {
  label?: string;
  helperText?: string;
  value?: string | null;
  onChange?: (file: File | null, previewUrl: string | null) => void;
  aspectRatio?: "video" | "square" | "wide";
  className?: string;
  disabled?: boolean;
}

export function ImageUploader({
  label,
  helperText,
  value,
  onChange,
  aspectRatio = "video",
  className = "",
  disabled = false,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(value || null);

  // Sync if value changes externally
  React.useEffect(() => {
    setPreview(value || null);
  }, [value]);

  const handleFile = (file: File | null) => {
    if (!file) {
      setPreview(null);
      onChange?.(null, null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    onChange?.(file, url);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const aspectClasses = {
    video: "aspect-video",
    square: "aspect-square",
    wide: "aspect-[21/9]",
  }[aspectRatio];

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          {label}
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const files = e.target.files;
          if (files && files.length > 0) {
            handleFile(files[0]);
          }
        }}
      />

      {preview ? (
        <div
          className={`relative group overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${aspectClasses}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Upload Preview"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-102"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-2xs">
            <button
              type="button"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-md hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RevixIcon name="edit" size={14} />
              <span>Change</span>
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => handleFile(null)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-red-700 transition-colors cursor-pointer"
            >
              <RevixIcon name="trash-2" size={14} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${aspectClasses} ${
            disabled
              ? "opacity-50 cursor-not-allowed bg-slate-50 border-slate-200"
              : isDragOver
              ? "border-[#14532D] bg-[#E3EFE5]/40 cursor-pointer"
              : "border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-100/60 cursor-pointer"
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-2xs border border-slate-200 mb-2">
            <RevixIcon name="image" size={22} className="text-[#14532D]" />
          </div>
          <p className="text-xs font-bold text-slate-800">
            Click to upload or drag & drop photo
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            PNG, JPG or WEBP (up to 5MB)
          </p>
        </div>
      )}

      {helperText && <p className="text-[11px] text-slate-400">{helperText}</p>}
    </div>
  );
}

export default ImageUploader;

