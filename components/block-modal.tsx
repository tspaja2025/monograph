"use client"

import { BLOCK_CATALOG } from "@/lib/editor-utils"
import {
  BlockModalProps,
  CategoryFilter,
  InsertableBlockType,
} from "@/lib/types"
import { cn } from "@/lib/utils"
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
  X,
} from "lucide-react"
import { motion } from "motion/react"
import { useEffect, useMemo, useRef, useState } from "react"

const CATEGORIES: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All Blocks" },
  { id: "text", label: "Text & Structure" },
  { id: "callout", label: "Callouts & Code" },
  { id: "media", label: "Media & Breaks" },
]

function getCardIcon(type: InsertableBlockType) {
  switch (type) {
    case "heading":
      return Heading2
    case "quote":
      return Quote
    case "list":
      return List
    case "callout":
      return Info
    case "code":
      return Code2
    case "image":
      return ImageIcon
    case "divider":
      return Minus
    case "paragraph":
    default:
      return Text
  }
}

export function BlockInsertionModal({ onClose, onInsert }: BlockModalProps) {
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
    searchInputRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
        return
      }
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
  }, [filteredBlocks, effectiveSelected, onClose, onInsert])

  return (
    <div
      className="p-gutter-md sm:p-page-margin fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="block-modal-title"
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
        className="bg-light-surface-container-lowest border-light-outline-variant relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border shadow-xl"
      >
        {/* Modal Header */}
        <header className="px-gutter-lg py-gutter-md border-light-outline-variant gap-gutter-md flex shrink-0 items-center justify-between border-b">
          <div className="gap-gutter-sm flex min-w-0 items-center">
            <span className="bg-light-surface-variant text-light-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded">
              <SquarePlus className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col">
              <h2
                id="block-modal-title"
                className="font-title text-title-lg text-light-on-surface"
              >
                Insert Block
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                Choose a block to insert below your current paragraph
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close insert block modal"
            className="text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:ring-light-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </header>

        {/* Search & Category Filter */}
        <div className="px-gutter-lg pt-gutter-md pb-gutter-sm gap-gutter-md border-light-outline-variant bg-light-surface-container-low flex shrink-0 flex-col border-b">
          <div className="relative flex items-center">
            <Search
              className="text-light-on-surface-variant pointer-events-none absolute left-3 h-4.5 w-4.5"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blocks, callouts, or media…"
              aria-label="Search block types"
              className="py-gutter-sm bg-light-surface-container-lowest border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-light-primary w-full rounded border pr-16 pl-10 focus:ring-1 focus:outline-none"
            />
            <span className="font-code text-code-md text-light-on-surface-variant bg-light-surface-container px-gutter-sm border-light-outline-variant absolute right-3 rounded-sm border py-0.5">
              ⌘/
            </span>
          </div>

          <div
            className="gap-gutter-xs flex flex-wrap items-center"
            role="tablist"
            aria-label="Block categories"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "px-gutter-md py-gutter-xs font-label text-label-md shrink-0 rounded-full whitespace-nowrap transition-colors duration-100",
                    isSelected
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface border"
                  )}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Block Options Grid */}
        <div className="p-gutter-lg gap-gutter-sm grid grid-cols-1 overflow-y-auto sm:grid-cols-2">
          {filteredBlocks.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center sm:col-span-2">
              <p className="font-title text-title-md text-light-on-surface">
                No matching blocks
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Try another search term or switch to All Blocks.
              </p>
            </div>
          ) : (
            filteredBlocks.map((entry) => {
              const Icon = getCardIcon(entry.type)
              const isSelected = effectiveSelected?.type === entry.type
              return (
                <button
                  key={entry.type}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedType(entry.type)}
                  onDoubleClick={() => onInsert(entry.type)}
                  className={cn(
                    "p-gutter-md gap-gutter-md flex items-start rounded text-left transition-colors duration-100",
                    isSelected
                      ? "border-light-primary bg-light-surface-container-low border-2"
                      : "border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low border"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded",
                      isSelected
                        ? "bg-light-surface-variant text-light-primary"
                        : entry.type === "callout"
                          ? "bg-light-surface-container text-light-secondary"
                          : "bg-light-surface-container text-light-on-surface-variant"
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="gap-gutter-sm flex items-center justify-between">
                      <span className="font-title text-title-md text-light-on-surface truncate">
                        {entry.name}
                      </span>
                      <span
                        className={cn(
                          "font-code text-code-md shrink-0",
                          isSelected
                            ? "text-light-primary"
                            : "text-light-on-surface-variant"
                        )}
                      >
                        {entry.shortcut}
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {entry.modalDescription}
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Modal Footer */}
        <footer className="px-gutter-lg py-gutter-md border-light-outline-variant bg-light-surface-container-low gap-gutter-md flex shrink-0 flex-wrap items-center justify-between border-t">
          <div className="gap-gutter-sm flex items-center">
            <span className="font-code text-code-md text-light-on-surface-variant bg-light-surface-container-lowest px-gutter-xs border-light-outline-variant rounded-sm border py-0.5">
              ↑↓
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Navigate
            </span>
            <span className="font-code text-code-md text-light-on-surface-variant bg-light-surface-container-lowest px-gutter-xs border-light-outline-variant rounded-sm border py-0.5">
              ↵
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Insert
            </span>
          </div>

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
              disabled={!effectiveSelected}
              onClick={() =>
                effectiveSelected && onInsert(effectiveSelected.type)
              }
              className="px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:ring-light-primary inline-flex items-center justify-center rounded-full whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50"
            >
              {effectiveSelected
                ? `Insert ${effectiveSelected.name}`
                : "Insert Block"}
            </button>
          </div>
        </footer>
      </motion.div>
    </div>
  )
}
