"use client"

import { InlineToolbarProps } from "@/lib/types"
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
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Input } from "@/components/ui/input"
import { cn } from "cn"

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

  const formatButtons = [
    { id: "bold", label: "Bold", Icon: Bold, active: activeFormats.bold },
    {
      id: "italic",
      label: "Italic",
      Icon: Italic,
      active: activeFormats.italic,
    },
    {
      id: "underline",
      label: "Underline",
      Icon: Underline,
      active: activeFormats.underline,
    },
    {
      id: "strikethrough",
      label: "Strikethrough",
      Icon: Strikethrough,
      active: activeFormats.strikethrough,
    },
  ] as const

  const extraButtons = [
    {
      id: "code",
      label: "Inline code",
      Icon: Code,
      active: activeFormats.code,
    },
  ] as const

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
      className="relative inline-flex items-center gap-gutter-xs rounded-full border border-light-outline bg-light-inverse-surface px-gutter-sm py-gutter-xs text-light-inverse-on-surface shadow-lg"
    >
      {/* Block Type Dropdown */}
      <div className="relative">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setTypeMenuOpen((prev) => !prev)
            setLinkInputOpen(false)
          }}
          aria-haspopup="menu"
          aria-expanded={typeMenuOpen}
          className="h-7 shrink-0 rounded-full px-gutter-sm whitespace-nowrap text-light-inverse-on-surface hover:bg-light-on-surface hover:text-light-inverse-on-surface"
        >
          <span className="font-label text-label-sm font-bold">
            {typeLabel}
          </span>
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>

        {typeMenuOpen && (
          <div
            role="menu"
            className="absolute top-9 left-0 z-40 flex w-36 flex-col gap-0.5 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg"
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
                  "w-full rounded-sm px-2.5 py-1.5 text-left font-label text-label-sm transition-colors",
                  activeBlockType === opt.id
                    ? "bg-accent font-bold text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <Separator orientation="vertical" className="h-4 bg-light-outline" />

      {formatButtons.map(({ id, label, Icon, active }) => (
        <Tooltip key={id}>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={label}
                aria-pressed={active}
                onClick={() => onFormat(id)}
                className={cn(
                  "rounded-full transition-colors duration-100",
                  active
                    ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                    : "text-light-inverse-on-surface hover:bg-light-on-surface hover:text-light-inverse-on-surface"
                )}
              />
            }
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}

      <Separator orientation="vertical" className="h-4 bg-light-outline" />

      {extraButtons.map(({ id, label, Icon, active }) => (
        <Tooltip key={id}>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={label}
                aria-pressed={active}
                onClick={() => onFormat(id)}
                className={cn(
                  "rounded-full transition-colors duration-100",
                  active
                    ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                    : "text-light-inverse-on-surface hover:bg-light-on-surface hover:text-light-inverse-on-surface"
                )}
              />
            }
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Insert link"
              aria-pressed={activeFormats.link || linkInputOpen}
              onClick={() => {
                setLinkInputOpen((prev) => !prev)
                setTypeMenuOpen(false)
              }}
              className={cn(
                "rounded-full transition-colors duration-100",
                activeFormats.link || linkInputOpen
                  ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  : "text-light-inverse-on-surface hover:bg-light-on-surface hover:text-light-inverse-on-surface"
              )}
            />
          }
        >
          <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Insert link</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Highlight text"
              aria-pressed={activeFormats.highlight}
              onClick={() => onFormat("highlight")}
              className={cn(
                "rounded-full transition-colors duration-100",
                activeFormats.highlight
                  ? "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  : "text-light-inverse-on-surface hover:bg-light-on-surface hover:text-light-inverse-on-surface"
              )}
            />
          }
        >
          <Highlighter className="h-3.5 w-3.5" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Highlight text</TooltipContent>
      </Tooltip>

      {linkInputOpen && (
        <form
          onSubmit={handleLinkSubmit}
          className="absolute top-10 right-0 z-40 flex items-center gap-1 rounded-md border border-border bg-popover p-1.5 shadow-lg"
        >
          <Input
            type="text"
            autoFocus
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            aria-label="Link URL"
            className="h-7 w-48 rounded-sm border-border bg-background px-2 font-code text-code-md text-foreground md:text-code-md"
          />
          <Button
            type="submit"
            size="icon-sm"
            aria-label="Apply link"
            className="rounded-sm bg-primary text-primary-foreground hover:bg-light-primary-container"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Cancel link"
            onClick={() => setLinkInputOpen(false)}
            className="rounded-sm text-muted-foreground hover:bg-secondary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </form>
      )}
    </div>
  )
}
