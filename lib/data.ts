import type { Article, MediaAsset } from "@/lib/types"

export const INITIAL_MEDIA_ASSETS: MediaAsset[] = [
  {
    id: "media-kyoto-desk",
    category: "desk",
    src: "/kyoto_desk_study.jpg",
    filename: "kyoto_desk_study.jpg",
    dimensions: "1920 × 1080",
    fileSize: "1.4 MB",
    alt: "Open linen-bound book, brass fountain pen, and espresso cup on a warm oak desk in soft morning light",
    caption:
      "Morning desk study — linen-bound proofs and natural daylight, photographed in Kyoto.",
  },
  {
    id: "media-typewriter-proofs",
    category: "desk",
    src: "/typewriter_proofs.jpg",
    filename: "typewriter_proofs.jpg",
    dimensions: "1920 × 1080",
    fileSize: "1.1 MB",
    alt: "Vintage mechanical typewriter with cream paper sheet on a warm linen desk",
    caption:
      "First-draft notes on heavy cotton stock beside a manual typewriter.",
  },
  {
    id: "media-movable-type",
    category: "press",
    src: "/movable_type_tray.jpg",
    filename: "movable_type_tray.jpg",
    dimensions: "1920 × 1080",
    fileSize: "1.6 MB",
    alt: "Metal movable type blocks and brass composing stick on an oak workbench",
    caption:
      "Lead movable type blocks arranged in a composing stick before proofing.",
  },
  {
    id: "media-reading-room",
    category: "press",
    src: "/reading_room_table.jpg",
    filename: "reading_room_table.jpg",
    dimensions: "1920 × 1080",
    fileSize: "980 KB",
    alt: "Sunlit reading room table with stacked cloth-bound monographs and ceramic mug",
    caption:
      "Afternoon light across stacked cloth-bound monographs in the archive.",
  },
]

export function createInitialArticles(now = Date.now()): Article[] {
  return [
    {
      id: "article-quiet-architecture",
      issueLabel: "Issue 14 · Craft & Typography",
      status: "draft",
      updatedAt: now - 2 * 60 * 1000,
      blocks: [
        {
          id: "blk-title-1",
          type: "title",
          content: "The Quiet Architecture of Reading",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-subtitle-1",
          type: "subtitle",
          content:
            "Why the best digital essays borrow their pacing from printed monographs rather than feeds.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-image-1",
          type: "image",
          content: "",
          imageSrc: "/kyoto_desk_study.jpg",
          imageAlt:
            "Open linen-bound book, brass fountain pen, and espresso cup on a warm oak desk in soft morning light",
          imageCaption:
            "Morning desk study — linen-bound proofs and natural daylight, photographed in Kyoto.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-p-1",
          type: "paragraph",
          content:
            "When a reader opens a long-form article, the first impression is not a headline or a photograph—it is <mark>the cadence of space around the words</mark>. Printed books solved this centuries ago through generous margins, predictable line measures, and quiet paper tones that never compete with ink.",
          alignment: "left",
          spacing: "24px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-h2-1",
          type: "heading",
          content: "Designing for the unhurried eye",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-p-2",
          type: "paragraph",
          content:
            'On the web, we often mistake density for authority. Yet studies from <a href="#typography-notes">classic editorial grids</a> show that keeping <code>max-width: 65ch</code> paired with open leading reduces eye fatigue across multi-thousand-word essays.',
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-quote-1",
          type: "quote",
          content:
            "“A page is not a container to be filled; it is a room where an idea can sit comfortably without being interrupted.”",
          attribution: "— Elena Vance, Typographic Notes (2024)",
          alignment: "left",
          spacing: "16px",
          accentRule: true,
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-callout-1",
          type: "callout",
          content:
            "Editorial note: Set body measure between 60 and 72 characters for comfortable long-form reading.",
          alignment: "left",
          spacing: "16px",
          surface: "stone",
          measure: "65ch",
        },
        {
          id: "blk-list-1",
          type: "list",
          content: "",
          items: [
            "Anchor headings in a high-contrast serif so section breaks register at a glance.",
            "Keep floating controls outside the reading column until the writer calls for them.",
            "Use tonal shifts instead of heavy borders to separate quotes, code, and notes.",
          ],
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
      ],
      publishSettings: {
        slug: "quiet-architecture-of-reading",
        releaseMode: "now",
        scheduledDate: "2026-12-28",
        scheduledTime: "09:00",
        sendEmailDispatch: true,
        enableReaderHighlights: true,
      },
    },
    {
      id: "article-lead-and-linen",
      issueLabel: "Issue 13 · Materiality & Print",
      status: "published",
      updatedAt: now - 3 * 24 * 60 * 60 * 1000,
      publishedAt: now - 3 * 24 * 60 * 60 * 1000,
      blocks: [
        {
          id: "blk-2-title",
          type: "title",
          content: "Lead, Linen, and the Weight of Permanence",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-2-subtitle",
          type: "subtitle",
          content:
            "What visiting three small letterpress workshops taught us about restraint in interface typography.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-2-image",
          type: "image",
          content: "",
          imageSrc: "/movable-type-tray.jpg",
          imageAlt:
            "Metal movable type blocks and brass composing stick on an oak workbench",
          imageCaption:
            "Lead movable type blocks arranged in a composing stick before proofing.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-2-p1",
          type: "paragraph",
          content:
            "In a composing room, every millimeter of leading costs a physical strip of metal. When space carries weight, editors learn to cut ornament before they ever touch ink.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
      ],
      publishSettings: {
        slug: "lead-linen-and-permanence",
        releaseMode: "now",
        scheduledDate: "2026-12-20",
        scheduledTime: "09:00",
        sendEmailDispatch: true,
        enableReaderHighlights: true,
      },
    },
    {
      id: "article-first-draft-rituals",
      issueLabel: "Issue 14 · Craft & Typography",
      status: "draft",
      updatedAt: now - 5 * 60 * 60 * 1000,
      blocks: [
        {
          id: "blk-3-title",
          type: "title",
          content: "Notes on the Unedited First Draft",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-3-subtitle",
          type: "subtitle",
          content:
            "Separating the rhythm of discovery from the discipline of layout.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-3-image",
          type: "image",
          content: "",
          imageSrc: "/typewriter_proofs.jpg",
          imageAlt:
            "Vintage mechanical typewriter with cream paper sheet on a warm linen desk",
          imageCaption:
            "First-draft notes on heavy cotton stock beside a manual typewriter.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
        {
          id: "blk-3-p1",
          type: "paragraph",
          content:
            "Writers who polish margins while drafting often silence their sharpest observations. Leave the heavy structural editing until every raw thought sits on the sheet.",
          alignment: "left",
          spacing: "16px",
          surface: "paper",
          measure: "65ch",
        },
      ],
      publishSettings: {
        slug: "notes-on-unedited-first-draft",
        releaseMode: "now",
        scheduledDate: "2026-12-30",
        scheduledTime: "09:00",
        sendEmailDispatch: true,
        enableReaderHighlights: true,
      },
    },
  ]
}
