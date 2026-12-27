"use client"

import { EditorialImageProps } from "@/lib/types"
import { cn } from "@/lib/utils"
import { ImageOff } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

export function EditorialImage({
  src,
  alt,
  className,
  aspectClassName = "aspect-video",
  priority = false,
  sizes = "(max-width: 768px) 100vw, 768px",
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false)
  const isDataOrBlob = src.startsWith("data:") || src.startsWith("blob:")

  if (!src || hasError) {
    return (
      <div
        className={cn(
          "from-light-surface-container to-light-surface-variant relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden bg-linear-to-br p-6 text-center",
          aspectClassName,
          className
        )}
      >
        <ImageOff
          className="text-light-on-surface-variant h-6 w-6"
          aria-hidden="true"
        />
        <span className="font-label text-label-sm text-light-on-surface-variant line-clamp-2 max-w-xs">
          {alt || "Editorial photograph unavailable"}
        </span>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "bg-light-surface-container-low relative w-full overflow-hidden",
        aspectClassName,
        className
      )}
    >
      {isDataOrBlob ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="object-cover"
        />
      )}
    </div>
  )
}
