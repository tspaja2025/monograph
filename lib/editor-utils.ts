import type {
  Article,
  ArticleBlock,
  BlockCatalogEntry,
  BlockType,
  InsertableBlockType,
} from "@/lib/types"

export const BLOCK_CATALOG: BlockCatalogEntry[] = [
  {
    type: "paragraph",
    name: "Paragraph",
    shortLabel: "Paragraph",
    category: "text",
    shortcut: "/p",
    description: "Plain body prose with inline formatting",
    modalDescription: "Plain body prose with inline formatting",
  },
  {
    type: "heading",
    name: "Section Heading",
    shortLabel: "Heading",
    category: "text",
    shortcut: "##",
    description: "Large editorial H2 break",
    modalDescription: "Large Gelasio H2 break for new sections",
  },
  {
    type: "quote",
    name: "Pull Quote",
    shortLabel: "Pull Quote",
    category: "text",
    shortcut: ">",
    description: "Emphasized serif blockquote",
    modalDescription: "Indented serif quote with attribution",
  },
  {
    type: "list",
    name: "Bulleted List",
    shortLabel: "List",
    category: "text",
    shortcut: "-",
    description: "Structured list for key principles",
    modalDescription: "Structured list for key principles",
  },
  {
    type: "callout",
    name: "Editorial Callout",
    shortLabel: "Callout",
    category: "callout",
    shortcut: "/note",
    description: "Highlighted note or takeaway",
    modalDescription: "Highlighted takeaway or reader note",
  },
  {
    type: "code",
    name: "Code Snippet",
    shortLabel: "Code",
    category: "callout",
    shortcut: "```",
    description: "Monospace block with syntax",
    modalDescription: "Monospace block with syntax styling",
  },
  {
    type: "image",
    name: "Image",
    shortLabel: "Image",
    category: "media",
    shortcut: "/img",
    description: "Full-column photo with caption",
    modalDescription: "Full-column photograph with caption",
  },
  {
    type: "divider",
    name: "Section Divider",
    shortLabel: "Divider",
    category: "media",
    shortcut: "---",
    description: "Subtle horizontal pause",
    modalDescription: "Subtle horizontal pause between ideas",
  },
]

export const SLASH_MENU_TYPES: InsertableBlockType[] = [
  "heading",
  "quote",
  "callout",
  "image",
  "code",
  "divider",
]

export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  title: "Article Title",
  subtitle: "Subtitle Deck",
  image: "Lead Image",
  paragraph: "Paragraph",
  heading: "Section Heading",
  quote: "Pull Quote",
  callout: "Editorial Callout",
  list: "Bulleted List",
  code: "Code Snippet",
  divider: "Section Divider",
}

export function createId(prefix = "blk"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim()
}

export function countArticleWords(article: Article): number {
  let words = 0
  for (const block of article.blocks) {
    if (block.type === "divider") continue
    const textParts: string[] = []
    if (block.content) textParts.push(stripHtml(block.content))
    if (block.attribution) textParts.push(stripHtml(block.attribution))
    if (block.imageCaption) textParts.push(stripHtml(block.imageCaption))
    if (block.items) {
      for (const item of block.items) {
        textParts.push(stripHtml(item))
      }
    }
    const combined = textParts.join(" ").trim()
    if (combined) {
      words += combined.split(/\s+/).filter(Boolean).length
    }
  }
  return words
}

export function estimateReadTime(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / 180))
}

export function formatRelativeTime(timestamp: number, now: number): string {
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000))
  if (diffSec < 45) return "just now"
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  return `${diffDay}d ago`
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatDisplayTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":")
  const h = Number.parseInt(hStr ?? "9", 10)
  const m = Number.parseInt(mStr ?? "0", 10)
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm
  const period = h >= 12 ? "PM" : "AM"
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period} PST`
}

export function slugify(text: string): string {
  return (
    stripHtml(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 64) || "untitled-essay"
  )
}

export function extractIssueSlug(issueLabel: string): string {
  const match = issueLabel.match(/issue\s*(\d+)/i)
  if (match) return `issue-${match[1]}`
  return "essays"
}

export function createBlock(
  type: InsertableBlockType,
  overrides?: Partial<ArticleBlock>
): ArticleBlock {
  const base: ArticleBlock = {
    id: createId("blk"),
    type,
    content: "",
    alignment: "left",
    spacing: "16px",
    accentRule: type === "quote",
    surface: "paper",
    measure: "65ch",
  }

  switch (type) {
    case "heading":
      base.content = "New section heading"
      break
    case "quote":
      base.content = "“Write a memorable pull quote here.”"
      base.attribution = "— Author Name, Source (2026)"
      break
    case "callout":
      base.content =
        "Editorial note: Add a key takeaway or reader annotation here."
      break
    case "list":
      base.items = [
        "First supporting principle or observation.",
        "Second point with concise editorial pacing.",
      ]
      break
    case "code":
      base.content = "article {\n  max-width: 65ch;\n  line-height: 1.65;\n}"
      break
    case "image":
      base.imageSrc = "/reading_room_table.jpg"
      base.imageAlt =
        "Sunlit reading room table with stacked cloth-bound monographs"
      base.imageCaption =
        "Afternoon light across stacked cloth-bound monographs in the archive."
      break
    case "divider":
      base.content = ""
      break
    case "paragraph":
    default:
      base.content = "Continue writing your article…"
      break
  }

  return { ...base, ...overrides }
}

export function sanitizeEditorialHtml(html: string): string {
  if (!html) return ""
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/href\s*=\s*("|\')\s*javascript:[^"']*("|\')/gi, 'href="#"')
}
