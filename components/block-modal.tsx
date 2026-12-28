"use client"

import { BLOCK_CATALOG } from "@/lib/editor-utils"
import {
  BlockInsertionModalProps,
  CategoryFilter,
  InsertableBlockType,
} from "@/lib/types"
import { cn } from "cn"
import {
  Code2,
  Heading2,
  Image as ImageIcon,
  Info,
  List,
  Minus,
  Quote,
  Search,
  SquarePlus,
  Text,
  X,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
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

const CATEGORIES: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All Blocks" },
  { id: "text", label: "Text & Structure" },
  { id: "callout", label: "Callouts & Code" },
  { id: "media", label: "Media & Breaks" },
]

function BlockCardIcon({
  type,
  className,
}: {
  type: InsertableBlockType
  className?: string
}) {
  switch (type) {
    case "heading":
      return <Heading2 className={className} aria-hidden="true" />
    case "quote":
      return <Quote className={className} aria-hidden="true" />
    case "list":
      return <List className={className} aria-hidden="true" />
    case "callout":
      return <Info className={className} aria-hidden="true" />
    case "code":
      return <Code2 className={className} aria-hidden="true" />
    case "image":
      return <ImageIcon className={className} aria-hidden="true" />
    case "divider":
      return <Minus className={className} aria-hidden="true" />
    case "paragraph":
    default:
      return <Text className={className} aria-hidden="true" />
  }
}

export function BlockInsertionModal({
  open,
  onClose,
  onInsert,
}: BlockInsertionModalProps) {
  const [query, setQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all")
  const [selectedType, setSelectedType] =
    useState<InsertableBlockType>("heading")
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  const filteredBlocks = useMemo(() => {
    const q = query.trim().toLowerCase()
    return BLOCK_CATALOG.filter((entry) => {
      const matchCat =
        activeCategory === "all" || entry.category === activeCategory
      const matchQuery =
        !q ||
        entry.name.toLowerCase().includes(q) ||
        entry.modalDescription.toLowerCase().includes(q) ||
        entry.shortcut.toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [query, activeCategory])

  const effectiveSelected = useMemo(() => {
    const match = filteredBlocks.find((b) => b.type === selectedType)
    return match ?? filteredBlocks[0] ?? null
  }, [filteredBlocks, selectedType])

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => searchInputRef.current?.focus(), 40)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (filteredBlocks.length === 0) return

      const currentIdx = Math.max(
        0,
        filteredBlocks.findIndex((b) => b.type === effectiveSelected?.type)
      )

      if (e.key === "ArrowDown") {
        e.preventDefault()
        const nextIdx = Math.min(filteredBlocks.length - 1, currentIdx + 2)
        setSelectedType(filteredBlocks[nextIdx].type)
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        const nextIdx = Math.max(0, currentIdx - 2)
        setSelectedType(filteredBlocks[nextIdx].type)
      } else if (e.key === "ArrowRight") {
        if (document.activeElement !== searchInputRef.current) {
          e.preventDefault()
          const nextIdx = Math.min(filteredBlocks.length - 1, currentIdx + 1)
          setSelectedType(filteredBlocks[nextIdx].type)
        }
      } else if (e.key === "ArrowLeft") {
        if (document.activeElement !== searchInputRef.current) {
          e.preventDefault()
          const nextIdx = Math.max(0, currentIdx - 1)
          setSelectedType(filteredBlocks[nextIdx].type)
        }
      } else if (e.key === "Enter" && effectiveSelected) {
        e.preventDefault()
        onInsert(effectiveSelected.type)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, filteredBlocks, effectiveSelected, onInsert])

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card p-0 shadow-xl ring-0 sm:max-w-2xl"
      >
        {/* Modal Header */}
        <header className="flex shrink-0 items-center justify-between gap-gutter-md border-b border-border px-gutter-lg py-gutter-md">
          <div className="flex min-w-0 items-center gap-gutter-sm">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded bg-accent text-primary">
              <SquarePlus className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col">
              <DialogTitle className="font-title text-title-lg font-bold text-foreground">
                Insert Block
              </DialogTitle>
              <DialogDescription className="truncate font-label text-label-sm text-muted-foreground">
                Choose a block to insert below your current paragraph
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close insert block modal"
            className="shrink-0 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </Button>
        </header>

        {/* Search & Category Filter */}
        <div className="flex shrink-0 flex-col gap-gutter-md border-b border-border bg-muted px-gutter-lg pt-gutter-md pb-gutter-sm">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 z-10 h-4.5 w-4.5 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blocks, callouts, or media…"
              aria-label="Search block types"
              className="h-10 rounded border-border bg-card pr-16 pl-10 font-body text-body-md text-foreground placeholder:text-muted-foreground md:text-body-md"
            />
            <span className="pointer-events-none absolute right-3 rounded-sm border border-border bg-secondary px-gutter-sm py-0.5 font-code text-code-md text-muted-foreground">
              ⌘/
            </span>
          </div>

          <Tabs
            value={activeCategory}
            onValueChange={(val) => setActiveCategory(val as CategoryFilter)}
          >
            <TabsList className="flex h-auto flex-wrap justify-start gap-gutter-xs bg-transparent p-0">
              {CATEGORIES.map((cat) => (
                <TabsTrigger
                  key={cat.id}
                  value={cat.id}
                  className="rounded-full border border-border bg-card px-gutter-md py-gutter-xs font-label text-label-md whitespace-nowrap text-muted-foreground after:hidden hover:text-foreground data-active:border-primary data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none"
                >
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Block Options Grid */}
        <ScrollArea className="max-h-[52vh]">
          <div className="grid grid-cols-1 gap-gutter-sm p-gutter-lg sm:grid-cols-2">
            {filteredBlocks.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center sm:col-span-2">
                <p className="font-title text-title-md text-foreground">
                  No matching blocks
                </p>
                <p className="font-body text-body-md text-muted-foreground">
                  Try another search term or switch to All Blocks.
                </p>
              </div>
            ) : (
              filteredBlocks.map((entry) => {
                const isSelected = effectiveSelected?.type === entry.type
                return (
                  <button
                    key={entry.type}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedType(entry.type)}
                    onDoubleClick={() => onInsert(entry.type)}
                    className={cn(
                      "flex items-start gap-gutter-md rounded p-gutter-md text-left transition-colors duration-100",
                      isSelected
                        ? "border-2 border-primary bg-muted"
                        : "border border-border bg-card hover:bg-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded",
                        isSelected
                          ? "bg-accent text-primary"
                          : entry.type === "callout"
                            ? "bg-secondary text-light-secondary"
                            : "bg-secondary text-muted-foreground"
                      )}
                    >
                      <BlockCardIcon type={entry.type} className="h-5 w-5" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="truncate font-title text-title-md text-foreground">
                          {entry.name}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 font-code text-code-md",
                            isSelected
                              ? "text-primary"
                              : "text-muted-foreground"
                          )}
                        >
                          {entry.shortcut}
                        </span>
                      </div>
                      <span className="font-label text-label-sm text-muted-foreground">
                        {entry.modalDescription}
                      </span>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </ScrollArea>

        {/* Modal Footer */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-gutter-md border-t border-border bg-muted px-gutter-lg py-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="rounded-sm border border-border bg-card px-gutter-xs py-0.5 font-code text-code-md text-muted-foreground">
              ↑↓
            </span>
            <span className="font-label text-label-sm text-muted-foreground">
              Navigate
            </span>
            <span className="rounded-sm border border-border bg-card px-gutter-xs py-0.5 font-code text-code-md text-muted-foreground">
              ↵
            </span>
            <span className="font-label text-label-sm text-muted-foreground">
              Insert
            </span>
          </div>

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
              disabled={!effectiveSelected}
              onClick={() =>
                effectiveSelected && onInsert(effectiveSelected.type)
              }
              className="h-9 rounded-full bg-primary px-gutter-md font-label text-label-lg text-primary-foreground hover:bg-light-primary-container"
            >
              {effectiveSelected
                ? `Insert ${effectiveSelected.name}`
                : "Insert Block"}
            </Button>
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
