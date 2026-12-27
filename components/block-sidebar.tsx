"use client"

import { BLOCK_TYPE_LABELS } from "@/lib/editor-utils"
import {
  BlockAlignment,
  BlockSettingsSidebarProps,
  BlockSpacing,
  BlockSurface,
  BlockType,
  ColumnMeasure,
} from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  Code2,
  Copy,
  Heading2,
  Image as ImageIcon,
  Info,
  List,
  Minus,
  Quote,
  Text,
  Trash2,
  Type,
  X,
} from "lucide-react"

function BlockTypeIcon({
  type,
  className,
}: {
  type: BlockType
  className?: string
}) {
  switch (type) {
    case "title":
      return <Type className={className} aria-hidden="true" />
    case "subtitle":
      return <Type className={className} aria-hidden="true" />
    case "heading":
      return <Heading2 className={className} aria-hidden="true" />
    case "quote":
      return <Quote className={className} aria-hidden="true" />
    case "callout":
      return <Info className={className} aria-hidden="true" />
    case "list":
      return <List className={className} aria-hidden="true" />
    case "image":
      return <ImageIcon className={className} aria-hidden="true" />
    case "code":
      return <Code2 className={className} aria-hidden="true" />
    case "divider":
      return <Minus className={className} aria-hidden="true" />
    case "paragraph":
    default:
      return <Text className={className} aria-hidden="true" />
  }
}

export function BlockSettingsSidebar({
  block,
  onClose,
  onUpdateBlock,
  onConvertType,
  onDuplicateBlock,
  onDeleteBlock,
  onReplaceImage,
}: BlockSettingsSidebarProps) {
  const activeType: BlockType = block?.type ?? "quote"
  const canConvert =
    block &&
    block.type !== "title" &&
    block.type !== "subtitle" &&
    block.type !== "image" &&
    block.type !== "divider"
  const canDelete = block && block.type !== "title" && block.type !== "subtitle"

  const currentAlignment: BlockAlignment = block?.alignment ?? "left"
  const currentSpacing: BlockSpacing = block?.spacing ?? "16px"
  const currentAccentRule: boolean = block?.accentRule ?? activeType === "quote"
  const currentSurface: BlockSurface = block?.surface ?? "paper"
  const currentMeasure: ColumnMeasure = block?.measure ?? "65ch"

  const measureOrder: ColumnMeasure[] = ["58ch", "65ch", "72ch"]
  const cycleMeasure = () => {
    if (!block) return
    const idx = measureOrder.indexOf(currentMeasure)
    const next = measureOrder[(idx + 1) % measureOrder.length]
    onUpdateBlock(block.id, { measure: next })
  }

  return (
    <aside
      aria-label="Block settings"
      className="border-light-outline-variant bg-light-surface-container-low p-gutter-lg gap-gutter-lg flex w-full shrink-0 flex-col border-t lg:w-80 lg:border-t-0 lg:border-l"
    >
      {/* Sidebar Header */}
      <div className="pb-gutter-md border-light-outline-variant flex items-center justify-between border-b">
        <div className="gap-gutter-sm flex min-w-0 items-center">
          <span className="bg-light-surface-container-lowest border-light-outline-variant text-light-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border">
            <BlockTypeIcon type={activeType} className="h-4.5 w-4.5" />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Block Settings
            </span>
            <span className="font-title text-title-md text-light-on-surface truncate">
              {BLOCK_TYPE_LABELS[activeType]}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close block settings"
          className="text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface focus-visible:ring-light-primary inline-flex h-7 w-7 items-center justify-center rounded transition-colors duration-100 ease-out focus-visible:ring-2 focus-visible:outline-none"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>

      {/* Turn Into Block Type */}
      <section className="gap-gutter-sm flex flex-col">
        <span className="font-label text-label-md text-light-on-surface">
          Block type
        </span>
        <div
          className="gap-gutter-xs grid grid-cols-2"
          role="group"
          aria-label="Convert block type"
        >
          {(
            [
              { type: "paragraph", label: "Paragraph", Icon: Text },
              { type: "heading", label: "Heading", Icon: Heading2 },
              { type: "quote", label: "Pull Quote", Icon: Quote },
              { type: "callout", label: "Callout", Icon: Info },
            ] as const
          ).map(({ type, label, Icon }) => {
            const isActive = activeType === type
            return (
              <button
                key={type}
                type="button"
                disabled={!canConvert}
                aria-pressed={isActive}
                onClick={() =>
                  block && canConvert && onConvertType(block.id, type)
                }
                className={cn(
                  "gap-gutter-xs px-gutter-sm py-gutter-xs flex items-center rounded-sm border whitespace-nowrap transition-colors duration-100 ease-out",
                  !canConvert && "cursor-not-allowed opacity-50",
                  isActive
                    ? "bg-light-surface-variant border-light-primary text-light-on-surface"
                    : "bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive
                      ? "text-light-primary"
                      : type === "callout"
                        ? "text-light-secondary"
                        : "text-light-on-surface-variant"
                  )}
                  aria-hidden="true"
                />
                <span className="font-label text-label-sm">{label}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Optional Replace Image Shortcut when an Image Block is selected */}
      {block?.type === "image" && onReplaceImage && (
        <section className="gap-gutter-sm flex flex-col">
          <span className="font-label text-label-md text-light-on-surface">
            Photograph
          </span>
          <button
            type="button"
            onClick={() => onReplaceImage(block.id)}
            className="gap-gutter-sm px-gutter-md py-gutter-xs bg-light-surface-container-lowest border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container inline-flex w-full items-center justify-center rounded-sm border transition-colors duration-100 ease-out"
          >
            <ImageIcon
              className="text-light-primary h-4 w-4"
              aria-hidden="true"
            />
            <span>Replace from Media Library</span>
          </button>
        </section>
      )}

      {/* Alignment & Measure */}
      <section className="gap-gutter-sm flex flex-col">
        <span className="font-label text-label-md text-light-on-surface">
          Alignment &amp; measure
        </span>
        <div
          className="gap-gutter-xs p-gutter-xs bg-light-surface-container border-light-outline-variant grid grid-cols-3 rounded border"
          role="group"
          aria-label="Text alignment"
        >
          {(
            [
              { value: "left", label: "Left", Icon: AlignLeft },
              { value: "center", label: "Center", Icon: AlignCenter },
              { value: "justify", label: "Justify", Icon: AlignJustify },
            ] as const
          ).map(({ value, label, Icon }) => {
            const isSelected = currentAlignment === value
            return (
              <button
                key={value}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  block && onUpdateBlock(block.id, { alignment: value })
                }
                className={cn(
                  "gap-gutter-xs py-gutter-xs flex items-center justify-center rounded-sm whitespace-nowrap transition-colors duration-100 ease-out",
                  isSelected
                    ? "bg-light-surface-container-lowest text-light-on-surface shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm">{label}</span>
              </button>
            )
          })}
        </div>

        <div className="pt-gutter-xs flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Column measure
          </span>
          <button
            type="button"
            onClick={cycleMeasure}
            title="Click to cycle column measure (58ch / 65ch / 72ch)"
            className="font-code text-code-md text-light-on-surface bg-light-surface-container-lowest px-gutter-sm border-light-outline-variant hover:border-light-primary rounded-sm border py-0.5 tabular-nums transition-colors duration-100"
          >
            {currentMeasure}
          </button>
        </div>
      </section>

      {/* Spacing & Surface Controls */}
      <section className="gap-gutter-sm pt-gutter-sm border-light-outline-variant flex flex-col border-t">
        <span className="font-label text-label-md text-light-on-surface">
          Spacing &amp; surface
        </span>

        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Vertical rhythm
          </span>
          <div className="gap-gutter-xs inline-flex items-center">
            {(["8px", "16px", "24px"] as const).map((sp) => {
              const isSelected = currentSpacing === sp
              return (
                <button
                  key={sp}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    block && onUpdateBlock(block.id, { spacing: sp })
                  }
                  className={cn(
                    "px-gutter-sm rounded-sm py-0.5 tabular-nums transition-colors duration-100 ease-out",
                    isSelected
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface border"
                  )}
                >
                  <span className="font-label text-label-sm">{sp}</span>
                </button>
              )
            })}
          </div>
        </div>

        <label className="py-gutter-xs flex cursor-pointer items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Left accent rule
          </span>
          <input
            type="checkbox"
            checked={currentAccentRule}
            onChange={(e) =>
              block && onUpdateBlock(block.id, { accentRule: e.target.checked })
            }
            className="border-light-outline-variant accent-light-primary focus:ring-light-primary h-4 w-4 rounded-sm"
          />
        </label>

        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Surface tint
          </span>
          <div
            className="gap-gutter-sm inline-flex items-center"
            role="group"
            aria-label="Surface tint"
          >
            {(
              [
                { id: "paper", label: "Paper surface", bg: "bg-light-surface" },
                {
                  id: "stone",
                  label: "Warm stone surface",
                  bg: "bg-light-surface-container",
                },
                {
                  id: "blush",
                  label: "Blush accent surface",
                  bg: "bg-light-surface-variant",
                },
              ] as const
            ).map((swatch) => {
              const isSelected = currentSurface === swatch.id
              return (
                <button
                  key={swatch.id}
                  type="button"
                  aria-label={swatch.label}
                  aria-pressed={isSelected}
                  onClick={() =>
                    block && onUpdateBlock(block.id, { surface: swatch.id })
                  }
                  className={cn(
                    "h-6 w-6 rounded-full transition-transform duration-100",
                    swatch.bg,
                    isSelected
                      ? "border-light-primary scale-105 border-2"
                      : "border-light-outline-variant hover:border-light-outline border"
                  )}
                />
              )
            })}
          </div>
        </div>
      </section>

      {/* Block Actions */}
      <section className="pt-gutter-md border-light-outline-variant gap-gutter-xs mt-auto flex flex-col border-t">
        <button
          type="button"
          disabled={!block || block.type === "title"}
          onClick={() => block && onDuplicateBlock(block.id)}
          className={cn(
            "px-gutter-sm py-gutter-xs text-light-on-surface hover:bg-light-surface-container flex w-full items-center justify-between rounded-sm transition-colors duration-100 ease-out",
            (!block || block.type === "title") &&
              "cursor-not-allowed opacity-50"
          )}
        >
          <span className="gap-gutter-sm inline-flex items-center">
            <Copy
              className="text-light-on-surface-variant h-4.5 w-4.5"
              aria-hidden="true"
            />
            <span className="font-body text-body-md">Duplicate block</span>
          </span>
          <span className="font-code text-code-md text-light-on-surface-variant">
            ⌘D
          </span>
        </button>
        <button
          type="button"
          disabled={!canDelete}
          onClick={() => block && canDelete && onDeleteBlock(block.id)}
          className={cn(
            "px-gutter-sm py-gutter-xs text-light-error hover:bg-light-error-container flex w-full items-center justify-between rounded-sm transition-colors duration-100 ease-out",
            !canDelete && "cursor-not-allowed opacity-50"
          )}
        >
          <span className="gap-gutter-sm inline-flex items-center">
            <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
            <span className="font-body text-body-md">Delete block</span>
          </span>
          <span className="font-code text-code-md">⌫</span>
        </button>
      </section>
    </aside>
  )
}
