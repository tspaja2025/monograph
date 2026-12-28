"use client"

import { BLOCK_TYPE_LABELS } from "@/lib/editor-utils"
import {
  BlockAlignment,
  BlockSidebarProps,
  BlockSpacing,
  BlockSurface,
  BlockType,
  ColumnMeasure,
} from "@/lib/types"
import { cn } from "cn"
import {
  Heading2,
  Info,
  Image as ImageIcon,
  List,
  Quote,
  Type,
  Code2,
  Minus,
  Text,
  X,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  Copy,
  Trash2,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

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
}: BlockSidebarProps) {
  const { isMobile, setOpen, setOpenMobile } = useSidebar()

  const handleClose = () => {
    if (isMobile) {
      setOpenMobile(false)
    } else {
      setOpen(false)
    }
    onClose?.()
  }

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
    <Sidebar
      side="right"
      variant="sidebar"
      collapsible="offcanvas"
      className="border-sidebar-border"
    >
      {/* Sidebar Header */}
      <SidebarHeader className="flex-row items-center justify-between gap-gutter-sm border-b border-sidebar-border p-gutter-lg pb-gutter-md">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border bg-card text-primary">
            <BlockTypeIcon type={activeType} className="h-4.5 w-4.5" />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="font-label text-label-sm text-muted-foreground">
              Block Settings
            </span>
            <span className="truncate font-title text-title-md text-foreground">
              {BLOCK_TYPE_LABELS[activeType]}
            </span>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleClose}
          aria-label="Close block settings"
          className="shrink-0 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </Button>
      </SidebarHeader>

      <SidebarContent
        aria-label="Block settings"
        className="gap-gutter-lg p-gutter-lg"
      >
        {/* Turn Into Block Type */}
        <SidebarGroup className="gap-gutter-sm p-0">
          <SidebarGroupLabel className="h-auto p-0 font-label text-label-md text-foreground">
            Block type
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div
              className="grid grid-cols-2 gap-gutter-xs"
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
                  <Button
                    key={type}
                    type="button"
                    variant="outline"
                    disabled={!canConvert}
                    aria-pressed={isActive}
                    onClick={() =>
                      block && canConvert && onConvertType(block.id, type)
                    }
                    className={cn(
                      "h-8 justify-start rounded-sm px-gutter-sm font-label text-label-sm",
                      isActive
                        ? "border-primary bg-accent text-foreground hover:bg-accent"
                        : "border-border bg-card text-foreground hover:bg-secondary"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive
                          ? "text-primary"
                          : type === "callout"
                            ? "text-light-secondary"
                            : "text-muted-foreground"
                      )}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </Button>
                )
              })}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Replace Image Shortcut when an Image Block is selected */}
        {block?.type === "image" && onReplaceImage && (
          <SidebarGroup className="gap-gutter-sm p-0">
            <SidebarGroupLabel className="h-auto p-0 font-label text-label-md text-foreground">
              Photograph
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <Button
                type="button"
                variant="outline"
                onClick={() => onReplaceImage(block.id)}
                className="h-9 w-full rounded-sm border-border bg-card font-label text-label-md hover:bg-secondary"
              >
                <ImageIcon
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                  data-icon="inline-start"
                />
                <span>Replace from Media Library</span>
              </Button>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Alignment & Measure */}
        <SidebarGroup className="gap-gutter-sm p-0">
          <SidebarGroupLabel className="h-auto p-0 font-label text-label-md text-foreground">
            Alignment &amp; measure
          </SidebarGroupLabel>
          <SidebarGroupContent className="flex flex-col gap-gutter-sm">
            <div
              className="grid grid-cols-3 gap-gutter-xs rounded border border-border bg-secondary p-gutter-xs"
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
                      "flex items-center justify-center gap-gutter-xs rounded-sm px-1 py-gutter-xs whitespace-nowrap transition-colors duration-100 ease-out",
                      isSelected
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="font-label text-label-sm">{label}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between pt-gutter-xs">
              <span className="font-body text-body-md text-muted-foreground">
                Column measure
              </span>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={cycleMeasure}
                      className="h-7 rounded-sm border-border bg-card px-gutter-sm font-code text-code-md tabular-nums"
                    />
                  }
                >
                  {currentMeasure}
                </TooltipTrigger>
                <TooltipContent>
                  Cycle measure (58ch / 65ch / 72ch)
                </TooltipContent>
              </Tooltip>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="mx-0" />

        {/* Spacing & Surface Controls */}
        <SidebarGroup className="gap-gutter-sm p-0">
          <SidebarGroupLabel className="h-auto p-0 font-label text-label-md text-foreground">
            Spacing &amp; surface
          </SidebarGroupLabel>
          <SidebarGroupContent className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-muted-foreground">
                Vertical rhythm
              </span>
              <div className="inline-flex items-center gap-gutter-xs">
                {(["8px", "16px", "24px"] as const).map((sp) => {
                  const isSelected = currentSpacing === sp
                  return (
                    <Button
                      key={sp}
                      type="button"
                      size="xs"
                      variant={isSelected ? "default" : "outline"}
                      aria-pressed={isSelected}
                      onClick={() =>
                        block && onUpdateBlock(block.id, { spacing: sp })
                      }
                      className={cn(
                        "h-6 rounded-sm px-gutter-sm font-label text-label-sm tabular-nums",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {sp}
                    </Button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between py-gutter-xs">
              <Label
                htmlFor="left-accent-rule"
                className="cursor-pointer font-body text-body-md font-normal text-muted-foreground"
              >
                Left accent rule
              </Label>
              <Checkbox
                id="left-accent-rule"
                checked={currentAccentRule}
                onCheckedChange={(checked) =>
                  block &&
                  onUpdateBlock(block.id, { accentRule: Boolean(checked) })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-muted-foreground">
                Surface tint
              </span>
              <div
                className="inline-flex items-center gap-gutter-sm"
                role="group"
                aria-label="Surface tint"
              >
                {(
                  [
                    {
                      id: "paper",
                      label: "Paper surface",
                      bg: "bg-background",
                    },
                    {
                      id: "stone",
                      label: "Warm stone surface",
                      bg: "bg-secondary",
                    },
                    {
                      id: "blush",
                      label: "Blush accent surface",
                      bg: "bg-accent",
                    },
                  ] as const
                ).map((swatch) => {
                  const isSelected = currentSurface === swatch.id
                  return (
                    <Tooltip key={swatch.id}>
                      <TooltipTrigger
                        render={
                          <button
                            type="button"
                            aria-label={swatch.label}
                            aria-pressed={isSelected}
                            onClick={() =>
                              block &&
                              onUpdateBlock(block.id, { surface: swatch.id })
                            }
                            className={cn(
                              "h-6 w-6 rounded-full transition-transform duration-100",
                              swatch.bg,
                              isSelected
                                ? "scale-105 border-2 border-primary"
                                : "border border-border hover:border-light-outline"
                            )}
                          />
                        }
                      />
                      <TooltipContent>{swatch.label}</TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Block Actions */}
      <SidebarFooter className="gap-gutter-xs border-t border-sidebar-border p-gutter-lg pt-gutter-md">
        <Button
          type="button"
          variant="ghost"
          disabled={!block || block.type === "title"}
          onClick={() => block && onDuplicateBlock(block.id)}
          className="h-9 w-full justify-between rounded-sm px-gutter-sm font-body text-body-md font-normal text-foreground hover:bg-secondary"
        >
          <span className="inline-flex items-center gap-gutter-sm">
            <Copy
              className="h-4.5 w-4.5 text-muted-foreground"
              aria-hidden="true"
            />
            <span>Duplicate block</span>
          </span>
          <span className="font-code text-code-md text-muted-foreground">
            ⌘D
          </span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={!canDelete}
          onClick={() => block && canDelete && onDeleteBlock(block.id)}
          className="h-9 w-full justify-between rounded-sm px-gutter-sm font-body text-body-md font-normal text-destructive hover:bg-destructive/15 hover:text-destructive"
        >
          <span className="inline-flex items-center gap-gutter-sm">
            <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Delete block</span>
          </span>
          <span className="font-code text-code-md">⌫</span>
        </Button>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
