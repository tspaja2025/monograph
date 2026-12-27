"use client"

import { InlineToolbarProps } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  Bold,
  Check,
  ChevronDown,
  Code,
  Highlighter,
  Italic,
  LinkIcon,
  Strikethrough,
  Underline,
  X,
} from "lucide-react"
import { useState } from "react"

export function InlineToolbar({
  activeBlockType,
  activeFormats,
  onFormat,
  onConvertType,
}: InlineToolbarProps) {
  const [typeMenuOpen, setTypeMenuOpen] = useState(false)
  const [linkInputOpen, setLinkInputOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState("https://")

  const typeLabel =
    activeBlockType === "heading"
      ? "Heading"
      : activeBlockType === "quote"
        ? "Quote"
        : activeBlockType === "callout"
          ? "Callout"
          : "Text"

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = linkUrl.trim()
    if (trimmed && trimmed !== "https://") {
      const safe = /^(https?:\/\/|#|mailto:)/i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`
      onFormat("link", safe)
    }
    setLinkInputOpen(false)
    setLinkUrl("https://")
  }

  const buttonClass = (active: boolean) =>
    cn(
      "focus-visible:ring-light-inverse-primary inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-100 ease-out focus-visible:ring-2 focus-visible:outline-none",
      active
        ? "bg-light-primary text-light-on-primary"
        : "text-light-inverse-on-surface hover:bg-light-on-surface"
    )

  return (
    <div
      role="toolbar"
      aria-label="Inline text formatting"
      onMouseDown={(e) => {
        // Keep text selection alive when clicking formatting controls
        if (!(e.target instanceof HTMLInputElement)) {
          e.preventDefault()
        }
      }}
      className="gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface border-light-outline relative inline-flex items-center rounded-full border shadow-lg"
    >
      {/* Block Type Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setTypeMenuOpen((prev) => !prev)
            setLinkInputOpen(false)
          }}
          aria-haspopup="menu"
          aria-expanded={typeMenuOpen}
          className="gap-gutter-xs px-gutter-sm hover:bg-light-on-surface inline-flex shrink-0 items-center rounded-full py-0.5 whitespace-nowrap transition-colors duration-100 ease-out"
        >
          <span className="font-label text-label-sm font-bold">
            {typeLabel}
          </span>
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {typeMenuOpen && (
          <div
            role="menu"
            className="bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface absolute top-9 left-0 z-40 flex w-36 flex-col gap-0.5 rounded-md border p-1 shadow-lg"
          >
            {(
              [
                { id: "paragraph", label: "Paragraph" },
                { id: "heading", label: "Heading" },
                { id: "quote", label: "Pull Quote" },
                { id: "callout", label: "Callout" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onConvertType(opt.id)
                  setTypeMenuOpen(false)
                }}
                className={cn(
                  "font-label text-label-sm w-full rounded-sm px-2.5 py-1.5 text-left transition-colors",
                  activeBlockType === opt.id
                    ? "bg-light-surface-variant text-light-primary font-bold"
                    : "hover:bg-light-surface-container-low text-light-on-surface"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <span className="bg-light-outline h-4 w-px" aria-hidden="true" />

      <button
        type="button"
        aria-label="Bold"
        aria-pressed={activeFormats.bold}
        onClick={() => onFormat("bold")}
        className={buttonClass(activeFormats.bold)}
      >
        <Bold className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Italic"
        aria-pressed={activeFormats.italic}
        onClick={() => onFormat("italic")}
        className={buttonClass(activeFormats.italic)}
      >
        <Italic className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Underline"
        aria-pressed={activeFormats.underline}
        onClick={() => onFormat("underline")}
        className={buttonClass(activeFormats.underline)}
      >
        <Underline className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Strikethrough"
        aria-pressed={activeFormats.strikethrough}
        onClick={() => onFormat("strikethrough")}
        className={buttonClass(activeFormats.strikethrough)}
      >
        <Strikethrough className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <span className="bg-light-outline h-4 w-px" aria-hidden="true" />

      <button
        type="button"
        aria-label="Inline code"
        aria-pressed={activeFormats.code}
        onClick={() => onFormat("code")}
        className={buttonClass(activeFormats.code)}
      >
        <Code className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Insert link"
        aria-pressed={activeFormats.link || linkInputOpen}
        onClick={() => {
          setLinkInputOpen((prev) => !prev)
          setTypeMenuOpen(false)
        }}
        className={buttonClass(activeFormats.link || linkInputOpen)}
      >
        <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Highlight text"
        aria-pressed={activeFormats.highlight}
        onClick={() => onFormat("highlight")}
        className={buttonClass(activeFormats.highlight)}
      >
        <Highlighter className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {linkInputOpen && (
        <form
          onSubmit={handleLinkSubmit}
          className="bg-light-surface-container-lowest border-light-outline-variant absolute top-10 right-0 z-40 flex items-center gap-1 rounded-md border p-1.5 shadow-lg"
        >
          <input
            type="text"
            autoFocus
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            aria-label="Link URL"
            className="border-light-outline-variant bg-light-surface text-light-on-surface font-code text-code-md focus:border-light-primary w-48 rounded-sm border px-2 py-1 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Apply link"
            className="bg-light-primary text-light-on-primary hover:bg-light-primary-container inline-flex h-7 w-7 items-center justify-center rounded-sm"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Cancel link"
            onClick={() => setLinkInputOpen(false)}
            className="text-light-on-surface-variant hover:bg-light-surface-container inline-flex h-7 w-7 items-center justify-center rounded-sm"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  )
}
