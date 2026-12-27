"use client"

import { createId } from "@/lib/editor-utils"
import { MediaAsset, MediaFilter, MediaLibraryModalProps } from "@/lib/types"
import { cn } from "cn"
import { Check, Images, Search, Upload, X } from "lucide-react"
import { motion } from "motion/react"
import { useEffect, useMemo, useRef, useState } from "react"
import { EditorialImage } from "./editorial-image"

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function MediaLibraryModal({
  assets,
  mode = "insert",
  initialSelectedSrc,
  onClose,
  onAddAsset,
  onUpdateAssetMeta,
  onSelectAsset,
}: MediaLibraryModalProps) {
  const [query, setQuery] = useState("")
  const [activeTab, setActiveTab] = useState<MediaFilter>("all")
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialSelectedSrc) {
      const match = assets.find((a) => a.src === initialSelectedSrc)
      if (match) return match.id
    }
    return assets[0]?.id ?? ""
  })
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const hasUploads = useMemo(
    () => assets.some((a) => a.category === "upload"),
    [assets]
  )

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase()
    return assets.filter((asset) => {
      const matchCat = activeTab === "all" || asset.category === activeTab
      const matchQuery =
        !q ||
        asset.filename.toLowerCase().includes(q) ||
        asset.alt.toLowerCase().includes(q) ||
        asset.caption.toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [assets, activeTab, query])

  const selectedAsset = useMemo(
    () =>
      assets.find((a) => a.id === selectedId) ??
      filteredAssets[0] ??
      assets[0] ??
      null,
    [assets, filteredAssets, selectedId]
  )

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    setUploadError(null)
    const allowed = ["image/jpeg", "image/png", "image/webp"]
    if (!allowed.includes(file.type)) {
      setUploadError("Please upload a JPG, PNG, or WebP image.")
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds the 10 MB limit.")
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : ""
      if (!dataUrl) {
        setUploadError("Could not read the selected image file.")
        return
      }

      const probe = new window.Image()
      probe.onload = () => {
        const cleanName = file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
        const newAsset: MediaAsset = {
          id: createId("media"),
          category: "upload",
          src: dataUrl,
          filename: file.name,
          dimensions: `${probe.naturalWidth} × ${probe.naturalHeight}`,
          fileSize: formatBytes(file.size),
          alt: cleanName,
          caption: "",
        }
        onAddAsset(newAsset)
        setActiveTab("all")
        setSelectedId(newAsset.id)
      }
      probe.onerror = () => {
        const newAsset: MediaAsset = {
          id: createId("media"),
          category: "upload",
          src: dataUrl,
          filename: file.name,
          dimensions: "Custom upload",
          fileSize: formatBytes(file.size),
          alt: file.name,
          caption: "",
        }
        onAddAsset(newAsset)
        setActiveTab("all")
        setSelectedId(newAsset.id)
      }
      probe.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  return (
    <div
      className="p-gutter-md sm:p-page-margin fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-modal-title"
    >
      {/* Scrim */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.14 }}
        onClick={onClose}
        className="bg-light-on-surface/35 fixed inset-0 backdrop-blur-[1px]"
      />

      {/* Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
        className="bg-light-surface-container-lowest border-light-outline-variant relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border shadow-xl"
      >
        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />

        {/* Modal Header */}
        <header className="px-gutter-lg py-gutter-md border-light-outline-variant gap-gutter-md flex shrink-0 items-center justify-between border-b">
          <div className="gap-gutter-sm flex min-w-0 items-center">
            <span className="bg-light-surface-variant text-light-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded">
              <Images className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col">
              <h2
                id="media-modal-title"
                className="font-title text-title-lg text-light-on-surface"
              >
                Media Library
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                Select an editorial photograph or upload a new asset
              </span>
            </div>
          </div>

          <div className="gap-gutter-sm flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="gap-gutter-sm px-gutter-md bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low focus-visible:ring-light-primary inline-flex h-8 items-center rounded-full border whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
            >
              <Upload
                className="text-light-primary h-4 w-4"
                aria-hidden="true"
              />
              <span>Upload Image</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close media library"
              className="text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:ring-light-primary inline-flex h-8 w-8 items-center justify-center rounded transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Search & Filter Bar */}
        <div className="px-gutter-lg py-gutter-md border-light-outline-variant bg-light-surface-container-low gap-gutter-md flex shrink-0 flex-wrap items-center justify-between border-b">
          <div className="relative flex min-w-64 flex-1 items-center">
            <Search
              className="text-light-on-surface-variant pointer-events-none absolute left-3 h-4.5 w-4.5"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by filename, alt text, or issue…"
              aria-label="Search media assets"
              className="pr-gutter-md py-gutter-xs bg-light-surface-container-lowest border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary w-full rounded border pl-10 focus:ring-1 focus:outline-none"
            />
          </div>

          <div
            className="gap-gutter-xs flex flex-wrap items-center"
            role="tablist"
            aria-label="Media filter"
          >
            {(
              [
                { id: "all", label: `All Assets (${assets.length})` },
                { id: "desk", label: "Desk Studies" },
                { id: "press", label: "Print & Type" },
                ...(hasUploads
                  ? [{ id: "upload" as const, label: "Uploads" }]
                  : []),
              ] as const
            ).map((tab) => {
              const isSelected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-gutter-md py-gutter-xs font-label text-label-md rounded-full whitespace-nowrap transition-colors duration-100",
                    isSelected
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface border"
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {uploadError && (
          <div className="px-gutter-lg bg-light-error-container text-light-on-error-container font-label text-label-sm border-light-outline-variant border-b py-2">
            {uploadError}
          </div>
        )}

        {/* Two-Pane Body: Asset Grid + Selected Inspector */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[1fr_280px]">
          {/* Left: 2x2 Media Grid */}
          <div className="p-gutter-lg gap-gutter-md grid grid-cols-1 content-start sm:grid-cols-2">
            {filteredAssets.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-center sm:col-span-2">
                <p className="font-title text-title-md text-light-on-surface">
                  No media found
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Adjust your filter or upload a new photograph.
                </p>
              </div>
            ) : (
              filteredAssets.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id
                return (
                  <button
                    key={asset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(asset.id)}
                    onDoubleClick={() =>
                      onSelectAsset({
                        src: asset.src,
                        alt: asset.alt,
                        caption: asset.caption,
                      })
                    }
                    className={cn(
                      "flex flex-col overflow-hidden rounded text-left transition-colors duration-100",
                      isSelected
                        ? "border-light-primary bg-light-surface-container-low border-2"
                        : "border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low border"
                    )}
                  >
                    <div className="relative w-full">
                      <EditorialImage
                        src={asset.src}
                        alt={asset.alt}
                        aspectClassName="aspect-video"
                        sizes="(max-width: 768px) 100vw, 320px"
                      />
                      {isSelected && (
                        <span className="bg-light-primary text-light-on-primary absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full shadow-sm">
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <div className="p-gutter-sm flex flex-col gap-0.5">
                      <span className="font-label text-label-md text-light-on-surface truncate">
                        {asset.filename}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                        {asset.dimensions} · {asset.fileSize}
                      </span>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {/* Right: Selected Asset Details Inspector */}
          <aside className="border-light-outline-variant bg-light-surface-container-low p-gutter-lg gap-gutter-md flex flex-col border-t md:border-t-0 md:border-l">
            {selectedAsset ? (
              <>
                <div className="gap-gutter-xs flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Selected asset
                  </span>
                  <div className="border-light-outline-variant bg-light-surface-container overflow-hidden rounded border">
                    <EditorialImage
                      src={selectedAsset.src}
                      alt={selectedAsset.alt}
                      aspectClassName="aspect-video"
                      sizes="240px"
                    />
                  </div>
                  <span className="font-title text-title-md text-light-on-surface pt-gutter-xs truncate">
                    {selectedAsset.filename}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    {selectedAsset.dimensions} · {selectedAsset.fileSize}
                  </span>
                </div>

                <label className="gap-gutter-xs flex flex-col">
                  <span className="font-label text-label-md text-light-on-surface">
                    Alt text
                  </span>
                  <textarea
                    rows={3}
                    value={selectedAsset.alt}
                    onChange={(e) =>
                      onUpdateAssetMeta(selectedAsset.id, {
                        alt: e.target.value,
                      })
                    }
                    className="p-gutter-sm bg-light-surface-container-lowest border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary w-full rounded border focus:ring-1 focus:outline-none"
                  />
                </label>

                <label className="gap-gutter-xs flex flex-col">
                  <span className="font-label text-label-md text-light-on-surface">
                    Caption
                  </span>
                  <textarea
                    rows={2}
                    value={selectedAsset.caption}
                    onChange={(e) =>
                      onUpdateAssetMeta(selectedAsset.id, {
                        caption: e.target.value,
                      })
                    }
                    className="p-gutter-sm bg-light-surface-container-lowest border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-light-primary w-full rounded border focus:ring-1 focus:outline-none"
                  />
                </label>
              </>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant">
                Select an image to inspect and edit its details.
              </p>
            )}
          </aside>
        </div>

        {/* Modal Footer */}
        <footer className="px-gutter-lg py-gutter-md border-light-outline-variant bg-light-surface-container-low gap-gutter-md flex shrink-0 flex-wrap items-center justify-between border-t">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Supports JPG, PNG, and WebP up to 10 MB
          </span>

          <div className="gap-gutter-sm flex items-center">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container focus-visible:ring-light-primary inline-flex items-center justify-center rounded-full border whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={!selectedAsset}
              onClick={() =>
                selectedAsset &&
                onSelectAsset({
                  src: selectedAsset.src,
                  alt: selectedAsset.alt,
                  caption: selectedAsset.caption,
                })
              }
              className="px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:ring-light-primary inline-flex items-center justify-center rounded-full whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50"
            >
              {mode === "replace" ? "Replace Image" : "Insert into Article"}
            </button>
          </div>
        </footer>
      </motion.div>
    </div>
  )
}
