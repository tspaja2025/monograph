export type BlockType =
  | "title"
  | "subtitle"
  | "heading"
  | "paragraph"
  | "quote"
  | "callout"
  | "list"
  | "image"
  | "code"
  | "divider"

export type InsertableBlockType =
  | "paragraph"
  | "heading"
  | "quote"
  | "list"
  | "callout"
  | "code"
  | "image"
  | "divider"

export type BlockAlignment = "left" | "center" | "justify"
export type BlockSpacing = "8px" | "16px" | "24px"
export type BlockSurface = "paper" | "stone" | "blush"
export type ColumnMeasure = "58ch" | "65ch" | "72ch"

export interface BlockModalProps {
  onClose: () => void
  onInsert: (type: InsertableBlockType) => void
}

export interface BlockSettingsSidebarProps {
  block: ArticleBlock | null
  onClose: () => void
  onUpdateBlock: (blockId: string, patch: Partial<ArticleBlock>) => void
  onConvertType: (
    blockId: string,
    nextType: "paragraph" | "heading" | "quote" | "callout"
  ) => void
  onDuplicateBlock: (blockId: string) => void
  onDeleteBlock: (blockId: string) => void
  onReplaceImage?: (blockId: string) => void
}

export interface EditableBlockContentProps {
  id: string
  tag?: "h1" | "h2" | "p" | "span" | "footer" | "code" | "figcaption"
  html: string
  className?: string
  placeholder?: string
  plainTextOnly?: boolean
  onChange: (nextHtml: string) => void
  onFocus?: () => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void
}

export type CategoryFilter = "all" | "text" | "callout" | "media"

export interface ArticlesModalProps {
  articles: Article[]
  activeArticleId: string
  now: number
  onClose: () => void
  onSelectArticle: (id: string) => void
  onCreateArticle: () => void
  onDuplicateArticle: (id: string) => void
  onDeleteArticle: (id: string) => void
}

export interface ArticleBlock {
  id: string
  type: BlockType
  content: string // HTML string for rich inline text, or code text for code blocks
  attribution?: string // Used by quote blocks
  items?: string[] // Used by list blocks (HTML strings)
  imageSrc?: string // Used by image blocks
  imageAlt?: string // Used by image blocks
  imageCaption?: string // Used by image blocks
  alignment?: BlockAlignment
  spacing?: BlockSpacing
  accentRule?: boolean
  surface?: BlockSurface
  measure?: ColumnMeasure
}

export type ArticleStatus = "draft" | "scheduled" | "published"

export interface PublishSettings {
  slug: string
  releaseMode: "now" | "later"
  scheduledDate: string // e.g. '2026-12-28'
  scheduledTime: string // e.g. '09:00'
  sendEmailDispatch: boolean
  enableReaderHighlights: boolean
}

export interface Article {
  id: string
  issueLabel: string
  status: ArticleStatus
  updatedAt: number
  publishedAt?: number
  blocks: ArticleBlock[]
  publishSettings: PublishSettings
}

export type MediaCategory = "desk" | "press" | "upload"

export interface MediaAsset {
  id: string
  category: MediaCategory
  src: string
  filename: string
  dimensions: string
  fileSize: string
  alt: string
  caption: string
}

export interface BlockCatalogEntry {
  type: InsertableBlockType
  name: string
  shortLabel: string
  category: "text" | "callout" | "media"
  shortcut: string
  description: string
  modalDescription: string
}

export interface EditorialImageProps {
  src: string
  alt: string
  className?: string
  aspectClassName?: string
  priority?: boolean
  sizes?: string
}

export interface InlineToolbarProps {
  activeBlockType: BlockType
  activeFormats: {
    bold: boolean
    italic: boolean
    underline: boolean
    strikethrough: boolean
    code: boolean
    link: boolean
    highlight: boolean
  }
  onFormat: (
    format:
      | "bold"
      | "italic"
      | "underline"
      | "strikethrough"
      | "code"
      | "link"
      | "highlight",
    value?: string
  ) => void
  onConvertType: (type: "paragraph" | "heading" | "quote" | "callout") => void
}

export interface MediaLibraryModalProps {
  assets: MediaAsset[]
  mode?: "insert" | "replace"
  initialSelectedSrc?: string
  onClose: () => void
  onAddAsset: (asset: MediaAsset) => void
  onUpdateAssetMeta: (
    assetId: string,
    patch: Partial<Pick<MediaAsset, "alt" | "caption">>
  ) => void
  onSelectAsset: (asset: { src: string; alt: string; caption: string }) => void
}

export type MediaFilter = "all" | "desk" | "press" | "upload"

export interface StoredState {
  articles: Article[]
  activeArticleId: string
  mediaAssets: MediaAsset[]
}

export interface ToastMessage {
  id: string
  text: string
  actionLabel?: string
  onAction?: () => void
}

export interface PreviewPublishProps {
  article: Article
  onBackToEditor: () => void
  onUpdatePublishSettings: (patch: Partial<PublishSettings>) => void
  onPublish: () => void
  onSaveAsDraft: () => void
}

export type PreviewSize = "desktop" | "tablet" | "mobile"
