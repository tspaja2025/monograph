"use client"

import { createId } from "@/lib/editor-utils"
import { MediaAsset, MediaFilter, MediaLibraryModalProps } from "@/lib/types"
import { Check, Images, Search, Upload, X } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { EditorialImage } from "@/components/editorial-image"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "cn"

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function MediaLibraryModal({
  open,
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
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card p-0 shadow-xl ring-0 sm:max-w-4xl"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />

        {/* Modal Header */}
        <header className="flex shrink-0 items-center justify-between gap-gutter-md border-b border-border px-gutter-lg py-gutter-md">
          <div className="flex min-w-0 items-center gap-gutter-sm">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded bg-accent text-primary">
              <Images className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col">
              <DialogTitle className="font-title text-title-lg font-bold text-foreground">
                Media Library
              </DialogTitle>
              <DialogDescription className="truncate font-label text-label-sm text-muted-foreground">
                Select an editorial photograph or upload a new asset
              </DialogDescription>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-gutter-sm">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="h-8 rounded-full border-border bg-card px-gutter-md font-label text-label-md whitespace-nowrap"
            >
              <Upload
                className="h-4 w-4 text-primary"
                aria-hidden="true"
                data-icon="inline-start"
              />
              <span>Upload Image</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close media library"
              className="text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </Button>
          </div>
        </header>

        {/* Search & Filter Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-gutter-md border-b border-border bg-muted px-gutter-lg py-gutter-md">
          <div className="relative flex min-w-64 flex-1 items-center">
            <Search
              className="pointer-events-none absolute left-3 z-10 h-4.5 w-4.5 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by filename, alt text, or issue…"
              aria-label="Search media assets"
              className="h-9 rounded border-border bg-card pr-gutter-md pl-10 font-body text-body-md text-foreground placeholder:text-muted-foreground md:text-body-md"
            />
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as MediaFilter)}
          >
            <TabsList className="flex h-auto flex-wrap justify-start gap-gutter-xs bg-transparent p-0">
              {(
                [
                  { id: "all", label: `All Assets (${assets.length})` },
                  { id: "desk", label: "Desk Studies" },
                  { id: "press", label: "Print & Type" },
                  ...(hasUploads
                    ? [{ id: "upload" as const, label: "Uploads" }]
                    : []),
                ] as const
              ).map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="rounded-full border border-border bg-card px-gutter-md py-gutter-xs font-label text-label-md whitespace-nowrap text-muted-foreground after:hidden hover:text-foreground data-active:border-primary data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {uploadError && (
          <div className="shrink-0 border-b border-border bg-light-error-container px-gutter-lg py-2 font-label text-label-sm text-light-on-error-container">
            {uploadError}
          </div>
        )}

        {/* Two-Pane Body: Asset Grid + Selected Inspector */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-[1fr_280px]">
          <ScrollArea className="max-h-[55vh]">
            <div className="grid grid-cols-1 content-start gap-gutter-md p-gutter-lg sm:grid-cols-2">
              {filteredAssets.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-12 text-center sm:col-span-2">
                  <p className="font-title text-title-md text-foreground">
                    No media found
                  </p>
                  <p className="font-body text-body-md text-muted-foreground">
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
                          ? "border-2 border-primary bg-muted"
                          : "border border-border bg-card hover:bg-muted"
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
                          <span className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5 p-gutter-sm">
                        <span className="truncate font-label text-label-md text-foreground">
                          {asset.filename}
                        </span>
                        <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                          {asset.dimensions} · {asset.fileSize}
                        </span>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </ScrollArea>

          {/* Right: Selected Asset Details Inspector */}
          <aside className="flex flex-col gap-gutter-md overflow-y-auto border-t border-border bg-muted p-gutter-lg md:border-t-0 md:border-l">
            {selectedAsset ? (
              <>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-muted-foreground">
                    Selected asset
                  </span>
                  <div className="overflow-hidden rounded border border-border bg-secondary">
                    <EditorialImage
                      src={selectedAsset.src}
                      alt={selectedAsset.alt}
                      aspectClassName="aspect-video"
                      sizes="240px"
                    />
                  </div>
                  <span className="truncate pt-gutter-xs font-title text-title-md text-foreground">
                    {selectedAsset.filename}
                  </span>
                  <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                    {selectedAsset.dimensions} · {selectedAsset.fileSize}
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <Label
                    htmlFor="media-alt-input"
                    className="font-label text-label-md text-foreground"
                  >
                    Alt text
                  </Label>
                  <Textarea
                    id="media-alt-input"
                    rows={3}
                    value={selectedAsset.alt}
                    onChange={(e) =>
                      onUpdateAssetMeta(selectedAsset.id, {
                        alt: e.target.value,
                      })
                    }
                    className="rounded border-border bg-card font-body text-body-md text-foreground md:text-body-md"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <Label
                    htmlFor="media-caption-input"
                    className="font-label text-label-md text-foreground"
                  >
                    Caption
                  </Label>
                  <Textarea
                    id="media-caption-input"
                    rows={2}
                    value={selectedAsset.caption}
                    onChange={(e) =>
                      onUpdateAssetMeta(selectedAsset.id, {
                        caption: e.target.value,
                      })
                    }
                    className="rounded border-border bg-card font-body text-body-md text-foreground md:text-body-md"
                  />
                </div>
              </>
            ) : (
              <p className="font-body text-body-md text-muted-foreground">
                Select an image to inspect and edit its details.
              </p>
            )}
          </aside>
        </div>

        {/* Modal Footer */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-gutter-md border-t border-border bg-muted px-gutter-lg py-gutter-md">
          <span className="font-label text-label-sm text-muted-foreground">
            Supports JPG, PNG, and WebP up to 10 MB
          </span>

          <div className="flex items-center gap-gutter-sm">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 rounded-full border-border bg-card px-gutter-md font-label text-label-lg"
            >
              Cancel
            </Button>

            <Button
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
              className="h-9 rounded-full bg-primary px-gutter-md font-label text-label-lg text-primary-foreground hover:bg-light-primary-container"
            >
              {mode === "replace" ? "Replace Image" : "Insert into Article"}
            </Button>
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
