"use client"

import { createInitialArticles, INITIAL_MEDIA_ASSETS } from "@/lib/data"
import {
  BLOCK_CATALOG,
  countArticleWords,
  createBlock,
  createId,
  estimateReadTime,
  formatRelativeTime,
  SLASH_MENU_TYPES,
  slugify,
  stripHtml,
} from "@/lib/editor-utils"
import {
  Article,
  ArticleBlock,
  InsertableBlockType,
  MediaAsset,
  PublishSettings,
  StoredState,
} from "@/lib/types"
import { cn } from "cn"
import {
  ArrowLeft,
  Code2,
  Eye,
  GripVertical,
  Heading2,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  Minus,
  Plus,
  Quote,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { EditableBlockContent } from "@/components/editable-block-content"
import { EditorialImage } from "@/components/editorial-image"
import { BlockSettingsSidebar } from "@/components/block-sidebar"
import { BlockInsertionModal } from "@/components/block-modal"
import { MediaLibraryModal } from "@/components/media-library-modal"
import { ArticlesModal } from "@/components/articles-modal"
import { InlineToolbar } from "@/components/inline-toolbar"
import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { PreviewPublish } from "@/components/preview-publish"
import { toast } from "@/components/ui/toast"

const STORAGE_KEY = "monograph-studio-v1"

function getSlashIcon(type: InsertableBlockType) {
  switch (type) {
    case "heading":
      return Heading2
    case "quote":
      return Quote
    case "callout":
      return Info
    case "image":
      return ImageIcon
    case "code":
      return Code2
    case "divider":
    default:
      return Minus
  }
}

function wrapSelectionWithTag(tagName: "mark" | "code"): boolean {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
    return false
  }
  const range = selection.getRangeAt(0)
  const startContainer = range.startContainer
  const startEl =
    startContainer.nodeType === Node.ELEMENT_NODE
      ? (startContainer as Element)
      : startContainer.parentElement

  const existing = startEl?.closest(tagName)
  if (existing && existing.parentNode) {
    const parent = existing.parentNode
    while (existing.firstChild) {
      parent.insertBefore(existing.firstChild, existing)
    }
    parent.removeChild(existing)
    return true
  }

  const wrapper = document.createElement(tagName)
  try {
    range.surroundContents(wrapper)
  } catch {
    const fragment = range.extractContents()
    wrapper.appendChild(fragment)
    range.insertNode(wrapper)
  }
  selection.removeAllRanges()
  const nextRange = document.createRange()
  nextRange.selectNodeContents(wrapper)
  selection.addRange(nextRange)
  return true
}

function getBlockSurfaceClass(surface?: ArticleBlock["surface"]): string {
  if (surface === "stone") return "bg-light-surface-container rounded px-4 py-3"
  if (surface === "blush")
    return "bg-light-surface-variant/70 rounded px-4 py-3"
  return ""
}

function getBlockAlignClass(alignment?: ArticleBlock["alignment"]): string {
  if (alignment === "center") return "text-center"
  if (alignment === "justify") return "text-justify"
  return "text-left"
}

function getSpacingTopClass(spacing?: ArticleBlock["spacing"]): string {
  if (spacing === "8px") return "pt-2"
  if (spacing === "24px") return "pt-6"
  return "pt-4"
}

function BlockSettingsToggleButton() {
  const { isMobile, open, openMobile, toggleSidebar } = useSidebar()
  const isExpanded = isMobile ? openMobile : open

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={isExpanded}
      onClick={toggleSidebar}
      className="h-9 shrink-0 rounded-full border-border bg-card px-gutter-md font-label text-label-lg whitespace-nowrap shadow-sm hover:bg-muted"
    >
      <SlidersHorizontal
        className={cn(
          "h-[16px] w-[16px]",
          isExpanded ? "text-primary" : "text-muted-foreground"
        )}
        aria-hidden="true"
        data-icon="inline-start"
      />
      <span className="hidden sm:inline">Block Settings</span>
    </Button>
  )
}

export function MonographApp() {
  const [articles, setArticles] = useState<Article[]>(() =>
    createInitialArticles()
  )
  const [activeArticleId, setActiveArticleId] = useState<string>(
    "article-quiet-architecture"
  )
  const [mediaAssets, setMediaAssets] =
    useState<MediaAsset[]>(INITIAL_MEDIA_ASSETS)
  const [hydrated, setHydrated] = useState(false)

  const [viewMode, setViewMode] = useState<"editor" | "preview">("editor")
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedBlockId, setSelectedBlockId] = useState<string>("blk-quote-1")
  const [selectionToolbar, setSelectionToolbar] = useState<{
    blockId: string
    blockType: ArticleBlock["type"]
    top: number
    left: number
    placement: "above" | "below"
  } | null>(null)
  const savedRangeRef = useRef<Range | null>(null)
  const toolbarHostRef = useRef<HTMLDivElement | null>(null)

  const [slashMenuOpen, setSlashMenuOpen] = useState(true)
  const [slashFilter, setSlashFilter] = useState("")
  const [highlightedSlashIndex, setHighlightedSlashIndex] = useState(0)

  const [blockModalOpen, setBlockModalOpen] = useState(false)
  const [articlesModalOpen, setArticlesModalOpen] = useState(false)
  const [mediaModalState, setMediaModalState] = useState<{
    open: boolean
    mode: "insert" | "replace"
    targetBlockId?: string
    initialSrc?: string
  }>({ open: false, mode: "insert" })

  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null)
  const [dragOverBlockId, setDragOverBlockId] = useState<string | null>(null)

  const [activeFormats, setActiveFormats] = useState({
    bold: true,
    italic: false,
    underline: false,
    strikethrough: false,
    code: false,
    link: false,
    highlight: false,
  })

  const [now, setNow] = useState<number>(() => Date.now())
  const slashInputRef = useRef<HTMLInputElement | null>(null)
  const lastDeletedRef = useRef<{
    articleId: string
    block: ArticleBlock
    index: number
  } | null>(null)

  const showToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      let id = ""
      id = toast.add({
        title: text,
        timeout: 3600,
        actionProps:
          actionLabel && onAction
            ? {
                children: actionLabel,
                onClick: () => {
                  onAction()
                  if (id) toast.close(id)
                },
              }
            : undefined,
      })
    },
    []
  )

  // Hydrate from localStorage on client mount
  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(() => {
      if (cancelled) return
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StoredState>
          if (Array.isArray(parsed.articles) && parsed.articles.length > 0) {
            setArticles(parsed.articles)
            const validId = parsed.articles.some(
              (a) => a.id === parsed.activeArticleId
            )
              ? (parsed.activeArticleId as string)
              : parsed.articles[0].id
            setActiveArticleId(validId)
            const active = parsed.articles.find((a) => a.id === validId)
            const firstQuote = active?.blocks.find((b) => b.type === "quote")
            const firstPara = active?.blocks.find((b) => b.type === "paragraph")
            if (firstQuote) setSelectedBlockId(firstQuote.id)
            else if (active?.blocks[0]) setSelectedBlockId(active.blocks[0].id)
          }
          if (
            Array.isArray(parsed.mediaAssets) &&
            parsed.mediaAssets.length > 0
          ) {
            setMediaAssets(parsed.mediaAssets)
          }
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        if (!cancelled) setHydrated(true)
      }
    }, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return
    try {
      const payload: StoredState = {
        articles,
        activeArticleId,
        mediaAssets,
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore quota errors (e.g., very large uploaded images)
    }
  }, [articles, activeArticleId, mediaAssets, hydrated])

  // Refresh relative "Saved X ago" clock every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(id)
  }, [])

  // Track active inline selection formats and position floating toolbar strictly on highlight
  useEffect(() => {
    const updateSelectionToolbar = () => {
      // Keep toolbar visible while interacting with controls/inputs inside the toolbar (e.g. link URL input)
      if (
        toolbarHostRef.current &&
        toolbarHostRef.current.contains(document.activeElement)
      ) {
        return
      }

      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        setSelectionToolbar(null)
        return
      }

      const text = sel.toString()
      if (!text || text.trim().length === 0) {
        setSelectionToolbar(null)
        return
      }

      const range = sel.getRangeAt(0)
      const anchorEl =
        sel.anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (sel.anchorNode as Element)
          : sel.anchorNode?.parentElement
      const focusEl =
        sel.focusNode?.nodeType === Node.ELEMENT_NODE
          ? (sel.focusNode as Element)
          : sel.focusNode?.parentElement

      const editorRoot = anchorEl?.closest("#editor-blocks")
      if (!editorRoot || !focusEl?.closest("#editor-blocks")) {
        setSelectionToolbar(null)
        return
      }

      const editableHost = anchorEl?.closest('[contenteditable="true"]')
      const blockWrapper = anchorEl?.closest("[data-block-id]")
      if (!editableHost || !blockWrapper) {
        setSelectionToolbar(null)
        return
      }

      const rect = range.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) {
        setSelectionToolbar(null)
        return
      }

      savedRangeRef.current = range.cloneRange()

      const blockId = blockWrapper.getAttribute("data-block-id") ?? ""
      const rawType = (blockWrapper.getAttribute("data-block") ??
        "paragraph") as ArticleBlock["type"]

      const placement: "above" | "below" = rect.top < 76 ? "below" : "above"
      const rawLeft = rect.left + rect.width / 2
      const clampedLeft = Math.max(
        180,
        Math.min(window.innerWidth - 180, rawLeft)
      )
      const top = placement === "above" ? rect.top - 10 : rect.bottom + 10

      setSelectionToolbar({
        blockId,
        blockType: rawType,
        top,
        left: clampedLeft,
        placement,
      })

      try {
        setActiveFormats({
          bold: document.queryCommandState("bold"),
          italic: document.queryCommandState("italic"),
          underline: document.queryCommandState("underline"),
          strikethrough: document.queryCommandState("strikeThrough"),
          code: Boolean(anchorEl?.closest("code")),
          link: Boolean(anchorEl?.closest("a")),
          highlight: Boolean(anchorEl?.closest("mark")),
        })
      } catch {
        // Ignore browser command state errors
      }
    }

    const handleScrollOrResize = () => {
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return
      updateSelectionToolbar()
    }

    document.addEventListener("selectionchange", updateSelectionToolbar)
    window.addEventListener("scroll", handleScrollOrResize, true)
    window.addEventListener("resize", handleScrollOrResize)
    return () => {
      document.removeEventListener("selectionchange", updateSelectionToolbar)
      window.removeEventListener("scroll", handleScrollOrResize, true)
      window.removeEventListener("resize", handleScrollOrResize)
    }
  }, [])

  const activeArticle = useMemo(
    () => articles.find((a) => a.id === activeArticleId) ?? articles[0],
    [articles, activeArticleId]
  )

  const selectedBlock = useMemo(
    () =>
      activeArticle?.blocks.find((b) => b.id === selectedBlockId) ??
      activeArticle?.blocks[0] ??
      null,
    [activeArticle, selectedBlockId]
  )

  const wordCount = useMemo(
    () => (activeArticle ? countArticleWords(activeArticle) : 0),
    [activeArticle]
  )
  const readTime = estimateReadTime(wordCount)

  const slashEntries = useMemo(() => {
    const base = SLASH_MENU_TYPES.map((t) =>
      BLOCK_CATALOG.find((c) => c.type === t)
    ).filter(Boolean) as typeof BLOCK_CATALOG
    const q = slashFilter.trim().toLowerCase()
    if (!q) return base
    return BLOCK_CATALOG.filter(
      (entry) =>
        entry.name.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.shortcut.toLowerCase().includes(q)
    )
  }, [slashFilter])

  const mutateActiveArticle = useCallback(
    (updater: (article: Article) => Article) => {
      const ts = Date.now()
      setNow(ts)
      setArticles((prev) =>
        prev.map((a) =>
          a.id === activeArticleId ? { ...updater(a), updatedAt: ts } : a
        )
      )
    },
    [activeArticleId]
  )

  const handleUpdateBlock = useCallback(
    (blockId: string, patch: Partial<ArticleBlock>) => {
      mutateActiveArticle((article) => ({
        ...article,
        blocks: article.blocks.map((b) =>
          b.id === blockId ? { ...b, ...patch } : b
        ),
      }))
    },
    [mutateActiveArticle]
  )

  const handleConvertBlockType = useCallback(
    (
      blockId: string,
      nextType: "paragraph" | "heading" | "quote" | "callout"
    ) => {
      mutateActiveArticle((article) => ({
        ...article,
        blocks: article.blocks.map((b) => {
          if (b.id !== blockId) return b
          const plain = b.items ? b.items.join(" ") : b.content
          return {
            ...b,
            type: nextType,
            content:
              plain ||
              (nextType === "heading" ? "New section heading" : "Write here…"),
            attribution:
              nextType === "quote"
                ? (b.attribution ?? "— Author Name, Source (2026)")
                : b.attribution,
            accentRule: nextType === "quote" ? true : b.accentRule,
            surface: nextType === "callout" ? "stone" : b.surface,
          }
        }),
      }))
    },
    [mutateActiveArticle]
  )

  const handleDuplicateBlock = useCallback(
    (blockId: string) => {
      const newId = createId("blk")
      mutateActiveArticle((article) => {
        const idx = article.blocks.findIndex((b) => b.id === blockId)
        if (idx === -1) return article
        const orig = article.blocks[idx]
        const copy: ArticleBlock = {
          ...orig,
          id: newId,
          type: orig.type === "title" ? "heading" : orig.type,
          items: orig.items ? [...orig.items] : undefined,
        }
        const nextBlocks = [...article.blocks]
        nextBlocks.splice(idx + 1, 0, copy)
        return { ...article, blocks: nextBlocks }
      })
      setSelectedBlockId(newId)
      showToast("Block duplicated")
    },
    [mutateActiveArticle, showToast]
  )

  const handleDeleteBlock = useCallback(
    (blockId: string) => {
      if (!activeArticle) return
      const idx = activeArticle.blocks.findIndex((b) => b.id === blockId)
      if (idx === -1) return
      const target = activeArticle.blocks[idx]
      if (target.type === "title" || target.type === "subtitle") return

      lastDeletedRef.current = {
        articleId: activeArticle.id,
        block: target,
        index: idx,
      }

      mutateActiveArticle((article) => ({
        ...article,
        blocks: article.blocks.filter((b) => b.id !== blockId),
      }))

      const fallback =
        activeArticle.blocks[idx - 1] ?? activeArticle.blocks[idx + 1]
      if (fallback) setSelectedBlockId(fallback.id)

      showToast("Block removed", "Undo", () => {
        const saved = lastDeletedRef.current
        if (!saved) return
        setArticles((prev) =>
          prev.map((a) => {
            if (a.id !== saved.articleId) return a
            const nextBlocks = [...a.blocks]
            nextBlocks.splice(saved.index, 0, saved.block)
            return { ...a, blocks: nextBlocks, updatedAt: Date.now() }
          })
        )
        setSelectedBlockId(saved.block.id)
        lastDeletedRef.current = null
      })
    },
    [activeArticle, mutateActiveArticle, showToast]
  )

  const handleInsertBlock = useCallback(
    (
      type: InsertableBlockType,
      imageOverride?: { src: string; alt: string; caption: string }
    ) => {
      if (type === "image" && !imageOverride) {
        setBlockModalOpen(false)
        setSlashMenuOpen(false)
        setMediaModalState({ open: true, mode: "insert" })
        return
      }

      const newBlock = createBlock(
        type,
        imageOverride
          ? {
              imageSrc: imageOverride.src,
              imageAlt: imageOverride.alt,
              imageCaption: imageOverride.caption,
            }
          : undefined
      )

      mutateActiveArticle((article) => ({
        ...article,
        blocks: [...article.blocks, newBlock],
      }))
      setSelectedBlockId(newBlock.id)
      setBlockModalOpen(false)
      setSlashMenuOpen(false)
      setSlashFilter("")
    },
    [mutateActiveArticle]
  )

  // Global keyboard shortcuts (Cmd+/ opens Insert Block, Cmd+D duplicates active block)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key === "/") {
        e.preventDefault()
        setBlockModalOpen((prev) => !prev)
        return
      }
      if (mod && e.key.toLowerCase() === "d" && viewMode === "editor") {
        if (!blockModalOpen && !mediaModalState.open && !articlesModalOpen) {
          e.preventDefault()
          if (selectedBlockId) {
            handleDuplicateBlock(selectedBlockId)
          }
        }
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [
    viewMode,
    blockModalOpen,
    mediaModalState.open,
    articlesModalOpen,
    selectedBlockId,
    handleDuplicateBlock,
  ])

  const handleInlineFormat = useCallback(
    (
      format:
        | "bold"
        | "italic"
        | "underline"
        | "strikethrough"
        | "code"
        | "link"
        | "highlight",
      value?: string
    ) => {
      // Restore saved selection range if focus moved into the toolbar (e.g. link input)
      if (format === "link" && savedRangeRef.current) {
        const sel = window.getSelection()
        if (sel) {
          sel.removeAllRanges()
          sel.addRange(savedRangeRef.current)
        }
      }

      if (format === "highlight") {
        const applied = wrapSelectionWithTag("mark")
        if (!applied) {
          showToast("Select text inside a block to highlight it")
        }
      } else if (format === "code") {
        const applied = wrapSelectionWithTag("code")
        if (!applied) {
          showToast("Select text inside a block to format as code")
        }
      } else if (format === "link") {
        if (value) {
          document.execCommand("createLink", false, value)
        }
      } else {
        const cmd = format === "strikethrough" ? "strikeThrough" : format
        document.execCommand(cmd, false)
      }

      // Sync the active editable DOM back into React state immediately
      const sel = window.getSelection()
      if (sel && sel.rangeCount > 0) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange()
      }
      const el =
        sel?.anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (sel.anchorNode as Element)
          : sel?.anchorNode?.parentElement
      const editableHost = el?.closest(
        '[contenteditable="true"]'
      ) as HTMLElement | null
      const blockWrapper = el?.closest("[data-block-id]") as HTMLElement | null
      if (editableHost && blockWrapper) {
        const bId = blockWrapper.getAttribute("data-block-id")
        if (bId) {
          handleUpdateBlock(bId, { content: editableHost.innerHTML })
        }
      }
    },
    [handleUpdateBlock, showToast]
  )

  const handleUpdatePublishSettings = useCallback(
    (patch: Partial<PublishSettings>) => {
      mutateActiveArticle((article) => ({
        ...article,
        publishSettings: { ...article.publishSettings, ...patch },
      }))
    },
    [mutateActiveArticle]
  )

  const handlePublish = useCallback(() => {
    const isScheduled = activeArticle.publishSettings.releaseMode === "later"
    mutateActiveArticle((article) => ({
      ...article,
      status: isScheduled ? "scheduled" : "published",
      publishedAt: Date.now(),
    }))
    showToast(
      isScheduled ? "Article scheduled for dispatch" : "Article published live",
      viewMode === "editor" ? "View preview" : undefined,
      viewMode === "editor" ? () => setViewMode("preview") : undefined
    )
  }, [
    activeArticle.publishSettings.releaseMode,
    mutateActiveArticle,
    showToast,
    viewMode,
  ])

  const handleSaveAsDraft = useCallback(() => {
    mutateActiveArticle((article) => ({
      ...article,
      status: "draft",
    }))
    showToast("Saved as draft")
  }, [mutateActiveArticle, showToast])

  const handleReorderBlocks = useCallback(
    (sourceId: string, targetId: string) => {
      if (sourceId === targetId) return
      mutateActiveArticle((article) => {
        const fromIdx = article.blocks.findIndex((b) => b.id === sourceId)
        const toIdx = article.blocks.findIndex((b) => b.id === targetId)
        if (fromIdx === -1 || toIdx === -1) return article
        const nextBlocks = [...article.blocks]
        const [moved] = nextBlocks.splice(fromIdx, 1)
        nextBlocks.splice(toIdx, 0, moved)
        return { ...article, blocks: nextBlocks }
      })
    },
    [mutateActiveArticle]
  )

  const handleCreateArticle = useCallback(() => {
    const id = createId("article")
    const titleText = "Untitled Essay"
    const next: Article = {
      id,
      issueLabel: "Issue 14 · Craft & Typography",
      status: "draft",
      updatedAt: Date.now(),
      blocks: [
        {
          id: createId("blk"),
          type: "title",
          content: titleText,
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: createId("blk"),
          type: "subtitle",
          content: "Write a concise deck that frames the core idea.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: createId("blk"),
          type: "paragraph",
          content:
            "Start drafting your essay here, or press / below to insert a block.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
      ],
      publishSettings: {
        slug: slugify(`${titleText}-${Date.now().toString(36).slice(-4)}`),
        releaseMode: "now",
        scheduledDate: "2026-12-28",
        scheduledTime: "09:00",
        sendEmailDispatch: true,
        enableReaderHighlights: true,
      },
    }
    setArticles((prev) => [next, ...prev])
    setActiveArticleId(id)
    setSelectedBlockId(next.blocks[2].id)
    setArticlesModalOpen(false)
    setViewMode("editor")
    showToast("New draft created")
  }, [showToast])

  const handleDuplicateArticle = useCallback(
    (id: string) => {
      const source = articles.find((a) => a.id === id)
      if (!source) return
      const newId = createId("article")
      const copy: Article = {
        ...source,
        id: newId,
        status: "draft",
        updatedAt: Date.now(),
        blocks: source.blocks.map((b) => ({
          ...b,
          id: createId("blk"),
          content:
            b.type === "title" ? `${stripHtml(b.content)} (Copy)` : b.content,
          items: b.items ? [...b.items] : undefined,
        })),
        publishSettings: {
          ...source.publishSettings,
          slug: `${source.publishSettings.slug}-copy`,
        },
      }
      setArticles((prev) => [copy, ...prev])
      setActiveArticleId(newId)
      setArticlesModalOpen(false)
      showToast("Article duplicated")
    },
    [articles, showToast]
  )

  const handleDeleteArticle = useCallback(
    (id: string) => {
      if (articles.length <= 1) return
      const remaining = articles.filter((a) => a.id !== id)
      setArticles(remaining)
      if (activeArticleId === id && remaining[0]) {
        setActiveArticleId(remaining[0].id)
        setSelectedBlockId(remaining[0].blocks[0]?.id ?? "")
      }
      showToast("Article deleted")
    },
    [articles, activeArticleId, showToast]
  )

  const handleAddMediaAsset = useCallback(
    (asset: MediaAsset) => {
      setMediaAssets((prev) => [asset, ...prev])
      showToast(`Uploaded ${asset.filename}`)
    },
    [showToast]
  )

  const handleUpdateAssetMeta = useCallback(
    (assetId: string, patch: Partial<Pick<MediaAsset, "alt" | "caption">>) => {
      setMediaAssets((prev) =>
        prev.map((a) => (a.id === assetId ? { ...a, ...patch } : a))
      )
    },
    []
  )

  const handleSelectMediaAsset = useCallback(
    (asset: { src: string; alt: string; caption: string }) => {
      if (mediaModalState.mode === "replace" && mediaModalState.targetBlockId) {
        handleUpdateBlock(mediaModalState.targetBlockId, {
          imageSrc: asset.src,
          imageAlt: asset.alt,
          imageCaption: asset.caption,
        })
        showToast("Image updated")
      } else {
        handleInsertBlock("image", asset)
        showToast("Image inserted into article")
      }
      setMediaModalState({ open: false, mode: "insert" })
    },
    [mediaModalState, handleUpdateBlock, handleInsertBlock, showToast]
  )

  const statusPrefix =
    activeArticle.status === "published"
      ? "Published"
      : activeArticle.status === "scheduled"
        ? "Scheduled"
        : "Draft"

  const draftStatusText = `${statusPrefix} · Saved ${formatRelativeTime(
    activeArticle.updatedAt,
    now
  )} · ${wordCount.toLocaleString()} words`

  return (
    <>
      <AnimatePresence mode="wait">
        {viewMode === "preview" ? (
          <PreviewPublish
            key="preview"
            article={activeArticle}
            onBackToEditor={() => setViewMode("editor")}
            onUpdatePublishSettings={handleUpdatePublishSettings}
            onPublish={handlePublish}
            onSaveAsDraft={handleSaveAsDraft}
          />
        ) : (
          <motion.div
            key="editor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="min-h-screen bg-light-surface text-light-on-surface"
          >
            <SidebarProvider
              defaultOpen
              open={sidebarOpen}
              onOpenChange={setSidebarOpen}
              style={{ "--sidebar-width": "20rem" } as React.CSSProperties}
              className="min-h-screen bg-light-surface text-light-on-surface"
            >
              <SidebarInset className="min-w-0 bg-light-surface text-light-on-surface">
                {/* Floating Header Pills */}
                <header className="pointer-events-none sticky top-0 z-30 flex w-full flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-gutter-md lg:px-page-margin">
                  {/* Top-Left Document Pill */}
                  <div className="pointer-events-auto inline-flex max-w-full items-center gap-gutter-sm rounded-full border border-border bg-card px-gutter-md py-gutter-xs shadow-sm">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setArticlesModalOpen(true)}
                      aria-label="Back to articles"
                      className="shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
                    </Button>
                    <span className="shrink-0 font-label text-label-lg whitespace-nowrap text-foreground">
                      Monograph
                    </span>
                    <span
                      className="hidden text-border sm:inline"
                      aria-hidden="true"
                    >
                      /
                    </span>
                    <span className="hidden truncate font-label text-label-sm text-muted-foreground tabular-nums sm:inline">
                      {draftStatusText}
                    </span>
                  </div>

                  {/* Top-Right Action Pills */}
                  <div className="pointer-events-auto inline-flex shrink-0 items-center gap-gutter-sm">
                    <BlockSettingsToggleButton />

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setViewMode("preview")}
                      className="h-9 shrink-0 rounded-full border-border bg-card px-gutter-md font-label text-label-lg whitespace-nowrap shadow-sm hover:bg-muted"
                    >
                      <Eye
                        className="h-4.25 w-4.25"
                        aria-hidden="true"
                        data-icon="inline-start"
                      />
                      <span>Preview</span>
                    </Button>

                    <Button
                      type="button"
                      onClick={handlePublish}
                      className="h-9 shrink-0 rounded-full bg-primary px-gutter-md font-label text-label-lg whitespace-nowrap text-primary-foreground shadow-sm hover:bg-light-primary-container"
                    >
                      {activeArticle.status === "published"
                        ? "Published"
                        : "Publish Article"}
                    </Button>
                  </div>
                </header>

                {/* Focused Article Canvas */}
                <div className="min-w-0 flex-1">
                  <div className="mx-auto w-full max-w-3xl px-gutter-md pt-section pb-32 sm:px-page-margin">
                    <article
                      id="editor-blocks"
                      className="flex flex-col gap-gutter-md"
                    >
                      {/* Article Metadata Eyebrow */}
                      <div className="flex flex-wrap items-center gap-gutter-sm pl-10">
                        <span className="font-label text-label-md text-light-secondary">
                          {activeArticle.issueLabel}
                        </span>
                        <span
                          className="text-light-outline-variant"
                          aria-hidden="true"
                        >
                          ·
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                          {readTime} min read
                        </span>
                      </div>

                      {/* Editable Article Blocks */}
                      {activeArticle.blocks.map((block, index) => {
                        const isSelected = selectedBlockId === block.id
                        const isDropTarget =
                          dragOverBlockId === block.id &&
                          draggedBlockId !== block.id
                        const surfaceClass = getBlockSurfaceClass(block.surface)
                        const alignClass = getBlockAlignClass(block.alignment)
                        const spacingClass =
                          index === 0 ? "" : getSpacingTopClass(block.spacing)
                        const measureStyle =
                          block.type === "paragraph" &&
                          block.alignment !== "center"
                            ? { maxWidth: block.measure ?? "65ch" }
                            : undefined

                        return (
                          <div
                            key={block.id}
                            data-block-id={block.id}
                            data-block={block.type}
                            draggable={block.type !== "title"}
                            onDragStart={() => setDraggedBlockId(block.id)}
                            onDragOver={(e) => {
                              e.preventDefault()
                              if (
                                draggedBlockId &&
                                draggedBlockId !== block.id
                              ) {
                                setDragOverBlockId(block.id)
                              }
                            }}
                            onDragLeave={() => {
                              if (dragOverBlockId === block.id) {
                                setDragOverBlockId(null)
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault()
                              if (draggedBlockId) {
                                handleReorderBlocks(draggedBlockId, block.id)
                              }
                              setDraggedBlockId(null)
                              setDragOverBlockId(null)
                            }}
                            onDragEnd={() => {
                              setDraggedBlockId(null)
                              setDragOverBlockId(null)
                            }}
                            onClick={() => {
                              setSelectedBlockId(block.id)
                            }}
                            className={cn(
                              "group relative flex items-start gap-gutter-sm transition-opacity duration-100",
                              spacingClass,
                              draggedBlockId === block.id && "opacity-50",
                              isDropTarget &&
                                'before:absolute before:-top-1 before:right-0 before:left-10 before:h-0.5 before:rounded-full before:bg-light-primary before:content-[""]'
                            )}
                          >
                            {/* Left-Gutter Drag Handle */}
                            <div
                              className={cn(
                                "flex w-8 shrink-0 items-center justify-end pt-gutter-xs transition-opacity duration-100",
                                isSelected
                                  ? "opacity-70 group-hover:opacity-100"
                                  : "opacity-0 group-hover:opacity-100"
                              )}
                            >
                              <button
                                type="button"
                                aria-label={`Drag ${block.type} block`}
                                className="inline-flex h-6 w-6 cursor-grab items-center justify-center rounded-sm text-light-on-surface-variant hover:bg-light-surface-container-low active:cursor-grabbing"
                              >
                                <GripVertical
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>

                            {/* Block Body */}
                            <div className="relative min-w-0 flex-1">
                              {block.type === "title" && (
                                <EditableBlockContent
                                  id={block.id}
                                  tag="h1"
                                  html={block.content}
                                  plainTextOnly
                                  onChange={(val) =>
                                    handleUpdateBlock(block.id, {
                                      content: val,
                                    })
                                  }
                                  onFocus={() => setSelectedBlockId(block.id)}
                                  className={cn(
                                    "font-display text-display-lg-mobile text-balance text-light-on-surface sm:text-display-lg",
                                    alignClass
                                  )}
                                />
                              )}

                              {block.type === "subtitle" && (
                                <EditableBlockContent
                                  id={block.id}
                                  tag="p"
                                  html={block.content}
                                  plainTextOnly
                                  onChange={(val) =>
                                    handleUpdateBlock(block.id, {
                                      content: val,
                                    })
                                  }
                                  onFocus={() => setSelectedBlockId(block.id)}
                                  className={cn(
                                    "font-headline text-headline-md text-pretty text-light-on-surface-variant",
                                    alignClass
                                  )}
                                />
                              )}

                              {block.type === "image" && (
                                <figure className="flex flex-col gap-gutter-xs py-gutter-xs">
                                  <div className="group/img relative overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-low">
                                    <EditorialImage
                                      src={
                                        block.imageSrc ??
                                        "/images/kyoto-desk-study.jpg"
                                      }
                                      alt={
                                        block.imageAlt ?? "Editorial photograph"
                                      }
                                      aspectClassName="aspect-video"
                                      priority={index <= 3}
                                      sizes="(max-width: 768px) 100vw, 720px"
                                    />
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setSelectedBlockId(block.id)
                                        setMediaModalState({
                                          open: true,
                                          mode: "replace",
                                          targetBlockId: block.id,
                                          initialSrc: block.imageSrc,
                                        })
                                      }}
                                      className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest/95 px-3 py-1.5 font-label text-label-sm text-light-on-surface opacity-0 shadow-sm transition-opacity duration-150 group-hover/img:opacity-100 hover:bg-light-surface-container-lowest focus-visible:opacity-100"
                                    >
                                      <ImageIcon
                                        className="h-3.5 w-3.5 text-light-primary"
                                        aria-hidden="true"
                                      />
                                      <span>Replace image</span>
                                    </button>
                                  </div>
                                  <EditableBlockContent
                                    id={`${block.id}-caption`}
                                    tag="figcaption"
                                    html={block.imageCaption ?? ""}
                                    plainTextOnly
                                    placeholder="Add a caption…"
                                    onChange={(val) =>
                                      handleUpdateBlock(block.id, {
                                        imageCaption: val,
                                      })
                                    }
                                    onFocus={() => setSelectedBlockId(block.id)}
                                    className={cn(
                                      "pt-gutter-xs font-label text-label-sm text-light-on-surface-variant",
                                      alignClass
                                    )}
                                  />
                                </figure>
                              )}

                              {block.type === "paragraph" && (
                                <div
                                  style={measureStyle}
                                  className={cn(
                                    surfaceClass,
                                    block.alignment === "center" && "mx-auto"
                                  )}
                                >
                                  <EditableBlockContent
                                    id={block.id}
                                    tag="p"
                                    html={block.content}
                                    onChange={(val) =>
                                      handleUpdateBlock(block.id, {
                                        content: val,
                                      })
                                    }
                                    onFocus={() => {
                                      setSelectedBlockId(block.id)
                                    }}
                                    className={cn(
                                      "font-body text-body-lg text-pretty text-light-on-surface",
                                      alignClass
                                    )}
                                  />
                                </div>
                              )}

                              {block.type === "heading" && (
                                <div className={surfaceClass}>
                                  <EditableBlockContent
                                    id={block.id}
                                    tag="h2"
                                    html={block.content}
                                    onChange={(val) =>
                                      handleUpdateBlock(block.id, {
                                        content: val,
                                      })
                                    }
                                    onFocus={() => {
                                      setSelectedBlockId(block.id)
                                    }}
                                    className={cn(
                                      "font-headline text-headline-lg text-balance text-light-on-surface",
                                      alignClass
                                    )}
                                  />
                                </div>
                              )}

                              {block.type === "quote" && (
                                <blockquote
                                  className={cn(
                                    "flex flex-col gap-gutter-xs",
                                    block.accentRule !== false
                                      ? "border-l-2 border-light-primary pl-gutter-lg"
                                      : "pl-2",
                                    surfaceClass,
                                    alignClass
                                  )}
                                >
                                  <EditableBlockContent
                                    id={block.id}
                                    tag="p"
                                    html={block.content}
                                    onChange={(val) =>
                                      handleUpdateBlock(block.id, {
                                        content: val,
                                      })
                                    }
                                    onFocus={() => {
                                      setSelectedBlockId(block.id)
                                    }}
                                    className="font-headline text-headline-md text-pretty text-light-on-surface italic"
                                  />
                                  <EditableBlockContent
                                    id={`${block.id}-attr`}
                                    tag="footer"
                                    html={block.attribution ?? ""}
                                    plainTextOnly
                                    placeholder="— Attribution"
                                    onChange={(val) =>
                                      handleUpdateBlock(block.id, {
                                        attribution: val,
                                      })
                                    }
                                    onFocus={() => setSelectedBlockId(block.id)}
                                    className="font-label text-label-md text-light-on-surface-variant"
                                  />
                                </blockquote>
                              )}

                              {block.type === "callout" && (
                                <div
                                  role="note"
                                  className={cn(
                                    "flex w-full items-start gap-gutter-md rounded border border-light-outline-variant p-gutter-md text-light-on-surface",
                                    block.surface === "blush"
                                      ? "bg-light-surface-variant/70"
                                      : block.surface === "paper"
                                        ? "bg-light-surface"
                                        : "bg-light-surface-container-low",
                                    alignClass
                                  )}
                                >
                                  <Info
                                    className="mt-0.5 h-5 w-5 shrink-0 text-light-secondary"
                                    aria-hidden="true"
                                  />
                                  <EditableBlockContent
                                    id={block.id}
                                    tag="span"
                                    html={block.content}
                                    onChange={(val) =>
                                      handleUpdateBlock(block.id, {
                                        content: val,
                                      })
                                    }
                                    onFocus={() => {
                                      setSelectedBlockId(block.id)
                                    }}
                                    className="flex-1 font-body text-body-md text-light-on-surface"
                                  />
                                  <button
                                    type="button"
                                    aria-label="Dismiss callout"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDeleteBlock(block.id)
                                    }}
                                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface"
                                  >
                                    <X className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </div>
                              )}

                              {block.type === "list" && (
                                <ul
                                  className={cn(
                                    "flex list-disc flex-col gap-gutter-sm pl-gutter-md marker:text-light-primary",
                                    surfaceClass,
                                    alignClass
                                  )}
                                >
                                  {(block.items ?? []).map((item, itemIdx) => (
                                    <li key={`${block.id}-li-${itemIdx}`}>
                                      <EditableBlockContent
                                        id={`${block.id}-li-${itemIdx}`}
                                        tag="span"
                                        html={item}
                                        onChange={(val) => {
                                          const nextItems = [
                                            ...(block.items ?? []),
                                          ]
                                          nextItems[itemIdx] = val
                                          handleUpdateBlock(block.id, {
                                            items: nextItems,
                                          })
                                        }}
                                        onFocus={() =>
                                          setSelectedBlockId(block.id)
                                        }
                                        onKeyDown={(e) => {
                                          if (
                                            e.key === "Enter" &&
                                            !e.shiftKey
                                          ) {
                                            e.preventDefault()
                                            const nextItems = [
                                              ...(block.items ?? []),
                                            ]
                                            nextItems.splice(itemIdx + 1, 0, "")
                                            handleUpdateBlock(block.id, {
                                              items: nextItems,
                                            })
                                          } else if (
                                            e.key === "Backspace" &&
                                            stripHtml(item) === "" &&
                                            (block.items?.length ?? 0) > 1
                                          ) {
                                            e.preventDefault()
                                            const nextItems = (
                                              block.items ?? []
                                            ).filter((_, i) => i !== itemIdx)
                                            handleUpdateBlock(block.id, {
                                              items: nextItems,
                                            })
                                          }
                                        }}
                                        className="font-body text-body-lg text-light-on-surface"
                                      />
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {block.type === "code" && (
                                <pre className="overflow-x-auto rounded border border-light-outline-variant bg-light-surface-container p-gutter-md">
                                  <EditableBlockContent
                                    id={block.id}
                                    tag="code"
                                    html={block.content}
                                    plainTextOnly
                                    onChange={(val) =>
                                      handleUpdateBlock(block.id, {
                                        content: val,
                                      })
                                    }
                                    onFocus={() => setSelectedBlockId(block.id)}
                                    className="block font-code text-code-md whitespace-pre text-light-on-surface"
                                  />
                                </pre>
                              )}

                              {block.type === "divider" && (
                                <div className="py-gutter-sm">
                                  <hr className="border-t border-light-outline-variant" />
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}

                      {/* Active Block with Slash Command Trigger & Open Block Picker Popover */}
                      <div
                        id="active-slash-block"
                        className="relative flex items-start gap-gutter-sm pt-gutter-xs"
                      >
                        <div className="flex w-8 shrink-0 items-center justify-end pt-1">
                          <button
                            type="button"
                            aria-label="Insert block"
                            aria-haspopup="true"
                            aria-expanded={slashMenuOpen}
                            aria-controls="slash-command-menu"
                            onClick={() => {
                              setSlashMenuOpen((prev) => !prev)
                              if (!slashMenuOpen) {
                                window.setTimeout(
                                  () => slashInputRef.current?.focus(),
                                  20
                                )
                              }
                            }}
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary transition-colors duration-100 hover:bg-light-surface-container-low focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:outline-none"
                          >
                            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="relative min-w-0 flex-1">
                          {/* Active Slash Input Line */}
                          <div className="flex items-center gap-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs focus-within:border-light-primary">
                            <span className="font-code text-code-md text-light-primary select-none">
                              /
                            </span>
                            <input
                              ref={slashInputRef}
                              type="text"
                              value={slashFilter}
                              onFocus={() => setSlashMenuOpen(true)}
                              onChange={(e) => {
                                setSlashFilter(e.target.value)
                                setHighlightedSlashIndex(0)
                                setSlashMenuOpen(true)
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "ArrowDown") {
                                  e.preventDefault()
                                  setHighlightedSlashIndex((prev) =>
                                    Math.min(slashEntries.length - 1, prev + 1)
                                  )
                                } else if (e.key === "ArrowUp") {
                                  e.preventDefault()
                                  setHighlightedSlashIndex((prev) =>
                                    Math.max(0, prev - 1)
                                  )
                                } else if (
                                  e.key === "Enter" &&
                                  slashEntries[highlightedSlashIndex]
                                ) {
                                  e.preventDefault()
                                  handleInsertBlock(
                                    slashEntries[highlightedSlashIndex].type
                                  )
                                } else if (e.key === "Escape") {
                                  setSlashMenuOpen(false)
                                }
                              }}
                              placeholder="Type to filter blocks, or choose below…"
                              aria-label="Filter slash command blocks"
                              className="w-full border-0 bg-transparent p-0 font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setBlockModalOpen(true)}
                              title="Open full block picker (⌘/)"
                              className="inline-flex shrink-0 items-center gap-1 rounded-sm px-2 py-0.5 font-label text-label-sm whitespace-nowrap text-light-on-surface-variant transition-colors hover:bg-light-surface-container hover:text-light-on-surface"
                            >
                              <LayoutGrid
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span className="hidden sm:inline">
                                All blocks
                              </span>
                            </button>
                          </div>

                          {/* Open Slash-Command Menu */}
                          <AnimatePresence>
                            {slashMenuOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{
                                  duration: 0.14,
                                  ease: [0.2, 0, 0, 1],
                                }}
                                className="relative mt-gutter-sm"
                              >
                                <ul
                                  role="menu"
                                  id="slash-command-menu"
                                  aria-label="Insert block type"
                                  className="flex w-full flex-col gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xs shadow-md sm:w-80"
                                >
                                  <li
                                    role="presentation"
                                    className="flex items-center justify-between px-gutter-sm pt-gutter-xs"
                                  >
                                    <span className="font-label text-label-sm text-light-on-surface-variant">
                                      Insert block
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSlashMenuOpen(false)
                                        setBlockModalOpen(true)
                                      }}
                                      className="font-code text-[11px] text-light-secondary transition-colors hover:text-light-primary"
                                    >
                                      Browse ⌘/
                                    </button>
                                  </li>

                                  {slashEntries.length === 0 ? (
                                    <li className="px-gutter-sm py-3 font-label text-label-sm text-light-on-surface-variant">
                                      No blocks match &ldquo;{slashFilter}
                                      &rdquo;
                                    </li>
                                  ) : (
                                    slashEntries.map((entry, idx) => {
                                      const Icon = getSlashIcon(entry.type)
                                      const isHighlighted =
                                        idx === highlightedSlashIndex
                                      return (
                                        <li key={entry.type} role="none">
                                          {entry.type === "divider" &&
                                            idx > 0 && (
                                              <div
                                                role="separator"
                                                className="my-gutter-xs border-t border-light-outline-variant"
                                              />
                                            )}
                                          <button
                                            type="button"
                                            role="menuitem"
                                            onMouseEnter={() =>
                                              setHighlightedSlashIndex(idx)
                                            }
                                            onClick={() =>
                                              handleInsertBlock(entry.type)
                                            }
                                            className={cn(
                                              "flex w-full items-center justify-between rounded-sm px-gutter-sm py-gutter-xs text-left transition-colors duration-100",
                                              isHighlighted
                                                ? "bg-light-surface-container-low text-light-on-surface"
                                                : "text-light-on-surface hover:bg-light-surface-container-low"
                                            )}
                                          >
                                            <div className="flex min-w-0 items-center gap-gutter-sm">
                                              <Icon
                                                className={cn(
                                                  "h-4.5 w-4.5 shrink-0",
                                                  entry.type === "heading" &&
                                                    isHighlighted
                                                    ? "text-light-primary"
                                                    : entry.type === "callout"
                                                      ? "text-light-secondary"
                                                      : "text-light-on-surface-variant"
                                                )}
                                                aria-hidden="true"
                                              />
                                              <div className="flex min-w-0 flex-col">
                                                <span className="truncate font-label text-label-md text-light-on-surface">
                                                  {entry.name}
                                                </span>
                                                <span className="truncate font-label text-label-sm text-light-on-surface-variant">
                                                  {entry.description}
                                                </span>
                                              </div>
                                            </div>
                                            <span className="ml-2 shrink-0 font-code text-code-md text-light-on-surface-variant">
                                              {entry.shortcut}
                                            </span>
                                          </button>
                                        </li>
                                      )
                                    })
                                  )}
                                </ul>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </article>
                  </div>
                </div>
              </SidebarInset>

              {/* shadcn/ui Block Settings Sidebar (docked right on desktop, Sheet drawer on mobile) */}
              <BlockSettingsSidebar
                block={selectedBlock}
                onUpdateBlock={handleUpdateBlock}
                onConvertType={handleConvertBlockType}
                onDuplicateBlock={handleDuplicateBlock}
                onDeleteBlock={handleDeleteBlock}
                onReplaceImage={(blockId) => {
                  const imgBlk = activeArticle.blocks.find(
                    (b) => b.id === blockId
                  )
                  setMediaModalState({
                    open: true,
                    mode: "replace",
                    targetBlockId: blockId,
                    initialSrc: imgBlk?.imageSrc,
                  })
                }}
              />
            </SidebarProvider>
          </motion.div>
        )}
      </AnimatePresence>

      {/* shadcn/ui Dialog Modals */}
      <BlockInsertionModal
        open={blockModalOpen}
        onClose={() => setBlockModalOpen(false)}
        onInsert={(type) => handleInsertBlock(type)}
      />

      <MediaLibraryModal
        open={mediaModalState.open}
        assets={mediaAssets}
        mode={mediaModalState.mode}
        initialSelectedSrc={mediaModalState.initialSrc}
        onClose={() => setMediaModalState({ open: false, mode: "insert" })}
        onAddAsset={handleAddMediaAsset}
        onUpdateAssetMeta={handleUpdateAssetMeta}
        onSelectAsset={handleSelectMediaAsset}
      />

      <ArticlesModal
        open={articlesModalOpen}
        articles={articles}
        activeArticleId={activeArticleId}
        now={now}
        onClose={() => setArticlesModalOpen(false)}
        onSelectArticle={(id) => {
          setActiveArticleId(id)
          const next = articles.find((a) => a.id === id)
          const firstQuote = next?.blocks.find((b) => b.type === "quote")
          const firstPara = next?.blocks.find((b) => b.type === "paragraph")
          setSelectedBlockId(
            firstQuote?.id ?? firstPara?.id ?? next?.blocks[0]?.id ?? ""
          )
          setSelectionToolbar(null)
          setArticlesModalOpen(false)
          setViewMode("editor")
        }}
        onCreateArticle={handleCreateArticle}
        onDuplicateArticle={handleDuplicateArticle}
        onDeleteArticle={handleDeleteArticle}
      />
      {/* Selection-Driven Floating Inline Text Formatting Toolbar (zero layout shift) */}
      <AnimatePresence>
        {viewMode === "editor" && selectionToolbar && (
          <div
            ref={toolbarHostRef}
            style={{
              position: "fixed",
              top: selectionToolbar.top,
              left: selectionToolbar.left,
              transform:
                selectionToolbar.placement === "above"
                  ? "translate(-50%, -100%)"
                  : "translate(-50%, 0)",
              zIndex: 45,
            }}
          >
            <motion.div
              key="selection-inline-toolbar"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.12, ease: [0.2, 0, 0, 1] }}
            >
              <InlineToolbar
                activeBlockType={selectionToolbar.blockType}
                activeFormats={activeFormats}
                onFormat={handleInlineFormat}
                onConvertType={(nextType) => {
                  handleConvertBlockType(selectionToolbar.blockId, nextType)
                  setSelectionToolbar((prev) =>
                    prev ? { ...prev, blockType: nextType } : null
                  )
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
