"use client"

import {
  countArticleWords,
  estimateReadTime,
  extractIssueSlug,
  formatDisplayDate,
  formatDisplayTime,
  sanitizeEditorialHtml,
  stripHtml,
} from "@/lib/editor-utils"
import { ArticleBlock, PreviewPublishProps, PreviewSize } from "@/lib/types"
import { cn } from "cn"
import { EditorialImage } from "./editorial-image"
import {
  ArrowLeft,
  Check,
  Info,
  Laptop,
  LinkIcon,
  Lock,
  Send,
  Smartphone,
  Tablet,
} from "lucide-react"
import { useState } from "react"
import { motion } from "motion/react"

function getAlignmentClass(alignment?: ArticleBlock["alignment"]): string {
  if (alignment === "center") return "text-center"
  if (alignment === "justify") return "text-justify"
  return "text-left"
}

function getSurfaceClass(surface?: ArticleBlock["surface"]): string {
  if (surface === "stone") return "bg-light-surface-container rounded px-4 py-3"
  if (surface === "blush")
    return "bg-light-surface-variant/70 rounded px-4 py-3"
  return ""
}

function getMeasureStyle(measure?: ArticleBlock["measure"]): string {
  if (measure === "58ch") return "58ch"
  if (measure === "72ch") return "72ch"
  return "65ch"
}

function renderPreviewBlock(block: ArticleBlock) {
  const alignClass = getAlignmentClass(block.alignment)
  const surfaceClass = getSurfaceClass(block.surface)
  const safeHtml = sanitizeEditorialHtml(block.content)

  switch (block.type) {
    case "title":
      return (
        <h1
          key={block.id}
          className={cn(
            "font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance",
            alignClass
          )}
        >
          {stripHtml(block.content) || "Untitled Essay"}
        </h1>
      )

    case "subtitle":
      return (
        <p
          key={block.id}
          className={cn(
            "font-headline text-headline-md text-light-on-surface-variant text-pretty",
            alignClass
          )}
        >
          {stripHtml(block.content)}
        </p>
      )

    case "image":
      return (
        <figure
          key={block.id}
          className={cn(
            "py-gutter-sm gap-gutter-xs flex flex-col",
            surfaceClass
          )}
        >
          <div className="border-light-outline-variant bg-light-surface-container-low overflow-hidden rounded border">
            <EditorialImage
              src={block.imageSrc ?? "/kyoto_desk_study.jpg"}
              alt={block.imageAlt ?? "Editorial photograph"}
              aspectClassName="aspect-video"
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </div>
          {block.imageCaption && (
            <figcaption
              className={cn(
                "font-label text-label-sm text-light-on-surface-variant",
                alignClass
              )}
            >
              {stripHtml(block.imageCaption)}
            </figcaption>
          )}
        </figure>
      )

    case "heading":
      return (
        <h2
          key={block.id}
          className={cn(
            "font-headline text-headline-lg text-light-on-surface pt-gutter-sm monograph-prose text-balance",
            alignClass,
            surfaceClass
          )}
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      )

    case "quote": {
      const showRule = block.accentRule !== false
      return (
        <blockquote
          key={block.id}
          className={cn(
            "gap-gutter-xs my-gutter-xs monograph-prose flex flex-col",
            showRule ? "pl-gutter-lg border-light-primary border-l-2" : "pl-2",
            alignClass,
            surfaceClass
          )}
        >
          <p
            className="font-headline text-headline-md text-light-on-surface text-pretty italic"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {block.attribution && (
            <footer className="font-label text-label-md text-light-on-surface-variant">
              {stripHtml(block.attribution)}
            </footer>
          )}
        </blockquote>
      )
    }

    case "callout":
      return (
        <div
          key={block.id}
          role="note"
          className={cn(
            "gap-gutter-md p-gutter-md border-light-outline-variant text-light-on-surface monograph-prose flex w-full items-start rounded border",
            block.surface === "blush"
              ? "bg-light-surface-variant/70"
              : block.surface === "paper"
                ? "bg-light-surface"
                : "bg-light-surface-container-low",
            alignClass
          )}
        >
          <Info
            className="text-light-secondary mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <span
            className="font-body text-body-md text-light-on-surface flex-1"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      )

    case "list":
      return (
        <ul
          key={block.id}
          className={cn(
            "gap-gutter-sm pl-gutter-md marker:text-light-primary monograph-prose flex list-disc flex-col",
            alignClass,
            surfaceClass
          )}
        >
          {(block.items ?? []).map((item, idx) => (
            <li
              key={`${block.id}-item-${idx}`}
              className="font-body text-body-lg text-light-on-surface"
              dangerouslySetInnerHTML={{ __html: sanitizeEditorialHtml(item) }}
            />
          ))}
        </ul>
      )

    case "code":
      return (
        <pre
          key={block.id}
          className="p-gutter-md bg-light-surface-container border-light-outline-variant overflow-x-auto rounded border"
        >
          <code className="font-code text-code-md text-light-on-surface whitespace-pre">
            {block.content}
          </code>
        </pre>
      )

    case "divider":
      return (
        <hr
          key={block.id}
          className="my-gutter-md border-light-outline-variant border-t"
        />
      )

    case "paragraph":
    default:
      return (
        <p
          key={block.id}
          style={{
            maxWidth:
              block.alignment === "center"
                ? undefined
                : getMeasureStyle(block.measure),
          }}
          className={cn(
            "font-body text-body-lg text-light-on-surface monograph-prose text-pretty",
            block.alignment === "center" && "mx-auto",
            alignClass,
            surfaceClass
          )}
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      )
  }
}

export function PagePreviewPublish({
  article,
  onBackToEditor,
  onUpdatePublishSettings,
  onPublish,
  onSaveAsDraft,
}: PreviewPublishProps) {
  const [previewSize, setPreviewSize] = useState<PreviewSize>("desktop")
  const [copied, setCopied] = useState(false)

  const wordCount = countArticleWords(article)
  const readTime = estimateReadTime(wordCount)
  const issueSlug = extractIssueSlug(article.issueLabel)
  const settings = article.publishSettings
  const fullDisplayUrl = `monograph.press/${issueSlug}/${settings.slug || "untitled-essay"}`

  const titleBlock = article.blocks.find((b) => b.type === "title")
  const subtitleBlock = article.blocks.find((b) => b.type === "subtitle")
  const leadImageBlock = article.blocks.find((b) => b.type === "image")

  const previewTitle = stripHtml(titleBlock?.content ?? "") || "Untitled Essay"
  const previewSubtitle =
    stripHtml(subtitleBlock?.content ?? "") ||
    "Add a subtitle deck to summarize this essay for readers."
  const previewImageSrc = leadImageBlock?.imageSrc ?? "/kyoto_desk_study.jpg"
  const previewImageAlt =
    leadImageBlock?.imageAlt ?? "Article social preview thumbnail"

  const statusLabel =
    article.status === "published"
      ? "Published"
      : article.status === "scheduled"
        ? "Scheduled"
        : "Ready"

  const primaryActionLabel =
    article.status === "published" && settings.releaseMode === "now"
      ? "Published"
      : settings.releaseMode === "later"
        ? article.status === "scheduled"
          ? "Scheduled"
          : "Schedule Article"
        : "Publish Article"

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${fullDisplayUrl}`)
    } catch {
      // Clipboard API may be blocked in restricted iframes; still acknowledge action cleanly
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2400)
  }

  const frameWidthClass =
    previewSize === "mobile"
      ? "max-w-sm"
      : previewSize === "tablet"
        ? "max-w-xl"
        : "max-w-3xl"

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
      className="bg-light-surface text-light-on-surface flex min-h-screen flex-col"
    >
      {/* Contextual Preview & Publish Header */}
      <header className="px-gutter-md lg:px-page-margin py-gutter-md bg-light-surface-container-lowest border-light-outline-variant gap-gutter-md sticky top-0 z-30 flex w-full flex-wrap items-center justify-between border-b">
        {/* Left: Back to Editor */}
        <div className="gap-gutter-md flex min-w-0 items-center">
          <button
            type="button"
            onClick={onBackToEditor}
            className="gap-gutter-xs px-gutter-md bg-light-surface-container-low text-light-on-surface border-light-outline-variant font-label text-label-md hover:bg-light-surface-container focus-visible:ring-light-primary inline-flex h-9 shrink-0 items-center rounded-full border whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
          >
            <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Back to Editor</span>
          </button>

          <div className="gap-gutter-sm hidden items-center whitespace-nowrap sm:flex">
            <span className="font-label text-label-md text-light-on-surface">
              Final Preview
            </span>
            <span className="text-light-outline-variant" aria-hidden="true">
              ·
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {wordCount.toLocaleString()} words · {readTime} min read
            </span>
          </div>
        </div>

        {/* Center: Viewport Switcher */}
        <div
          className="gap-gutter-xs p-gutter-xs bg-light-surface-container border-light-outline-variant inline-flex items-center rounded-full border"
          role="tablist"
          aria-label="Preview viewport"
        >
          {(
            [
              { id: "desktop", label: "Desktop", Icon: Laptop },
              { id: "tablet", label: "Tablet", Icon: Tablet },
              { id: "mobile", label: "Mobile", Icon: Smartphone },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isSelected = previewSize === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setPreviewSize(id)}
                className={cn(
                  "gap-gutter-xs px-gutter-md py-gutter-xs font-label text-label-md inline-flex items-center rounded-full whitespace-nowrap transition-colors duration-100",
                  isSelected
                    ? "bg-light-surface-container-lowest text-light-on-surface shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    isSelected ? "text-light-primary" : "text-current"
                  )}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        {/* Right: Share Link + Publish */}
        <div className="gap-gutter-sm flex shrink-0 items-center">
          <button
            type="button"
            onClick={handleCopyLink}
            className="gap-gutter-xs px-gutter-md bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low focus-visible:ring-light-primary inline-flex h-9 items-center rounded-full border whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
          >
            {copied ? (
              <Check
                className="text-light-secondary h-4.5 w-4.5"
                aria-hidden="true"
              />
            ) : (
              <LinkIcon className="h-4.5 w-4.5" aria-hidden="true" />
            )}
            <span>{copied ? "Link Copied" : "Copy Draft Link"}</span>
          </button>

          <button
            type="button"
            onClick={onPublish}
            className="gap-gutter-xs px-gutter-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container focus-visible:ring-light-primary inline-flex h-9 items-center rounded-full whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {settings.releaseMode === "later"
                ? "Schedule Now"
                : "Publish Now"}
            </span>
          </button>
        </div>
      </header>

      {/* Main Split: Live Reader Preview + Publish Settings Panel */}
      <div className="flex flex-1 flex-col items-stretch lg:flex-row">
        {/* Left: Clean Reader Preview */}
        <main className="bg-light-surface-container p-gutter-md sm:p-page-margin flex min-w-0 flex-1 items-start justify-center">
          <motion.div
            layout
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className={cn(
              "bg-light-surface border-light-outline-variant flex w-full flex-col overflow-hidden rounded-lg border shadow-sm",
              frameWidthClass
            )}
          >
            {/* Simulated Publication Address Bar */}
            <div className="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-light-outline-variant gap-gutter-md flex items-center justify-between border-b">
              <div className="gap-gutter-xs flex min-w-0 items-center">
                <Lock
                  className="text-light-secondary h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-code text-code-md text-light-on-surface-variant truncate">
                  {fullDisplayUrl}
                </span>
              </div>
              <span className="font-label text-label-sm text-light-secondary shrink-0 whitespace-nowrap">
                Reader View
              </span>
            </div>

            {/* Clean Published Article Body */}
            <article className="p-gutter-lg sm:p-gutter-xl gap-gutter-md flex flex-col">
              <div className="gap-gutter-sm flex flex-wrap items-center">
                <span className="font-label text-label-md text-light-secondary">
                  {article.issueLabel}
                </span>
                <span className="text-light-outline-variant" aria-hidden="true">
                  ·
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  Dec 27, 2026 · {readTime} min read
                </span>
              </div>

              {article.blocks.map((block) => renderPreviewBlock(block))}
            </article>
          </motion.div>
        </main>

        {/* Right: Publish Settings & Distribution Panel */}
        <aside
          aria-label="Publish settings"
          className="border-light-outline-variant bg-light-surface-container-low p-gutter-lg gap-gutter-lg flex w-full shrink-0 flex-col border-t lg:w-96 lg:border-t-0 lg:border-l"
        >
          <div className="pb-gutter-md border-light-outline-variant gap-gutter-sm flex items-center justify-between border-b">
            <div className="flex flex-col">
              <h2 className="font-title text-title-lg text-light-on-surface">
                Publish Settings
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Configure URL, metadata, and delivery
              </span>
            </div>
            <span
              className={cn(
                "px-gutter-sm font-label text-label-sm shrink-0 rounded-full py-0.5",
                article.status === "published"
                  ? "bg-light-secondary-container/40 text-light-on-secondary-container font-bold"
                  : "bg-light-surface-variant text-light-primary"
              )}
            >
              {statusLabel}
            </span>
          </div>

          {/* Timing / Schedule */}
          <section className="gap-gutter-sm flex flex-col">
            <span className="font-label text-label-md text-light-on-surface">
              Release timing
            </span>
            <div className="gap-gutter-xs p-gutter-xs bg-light-surface-container border-light-outline-variant grid grid-cols-2 rounded border">
              <button
                type="button"
                aria-pressed={settings.releaseMode === "now"}
                onClick={() => onUpdatePublishSettings({ releaseMode: "now" })}
                className={cn(
                  "py-gutter-xs font-label text-label-md rounded-sm transition-colors duration-100",
                  settings.releaseMode === "now"
                    ? "bg-light-surface-container-lowest text-light-on-surface shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                )}
              >
                Publish Now
              </button>
              <button
                type="button"
                aria-pressed={settings.releaseMode === "later"}
                onClick={() =>
                  onUpdatePublishSettings({ releaseMode: "later" })
                }
                className={cn(
                  "py-gutter-xs font-label text-label-md rounded-sm transition-colors duration-100",
                  settings.releaseMode === "later"
                    ? "bg-light-surface-container-lowest text-light-on-surface shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                )}
              >
                Schedule
              </button>
            </div>

            {settings.releaseMode === "later" && (
              <div className="p-gutter-sm bg-light-surface-container-lowest border-light-outline-variant flex flex-col gap-2 rounded border">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-body-md text-light-on-surface">
                    {formatDisplayDate(settings.scheduledDate)}
                  </span>
                  <span className="font-code text-code-md text-light-primary tabular-nums">
                    {formatDisplayTime(settings.scheduledTime)}
                  </span>
                </div>
                <div className="border-light-outline-variant/60 grid grid-cols-2 gap-2 border-t pt-1">
                  <input
                    type="date"
                    aria-label="Scheduled date"
                    value={settings.scheduledDate}
                    onChange={(e) =>
                      onUpdatePublishSettings({ scheduledDate: e.target.value })
                    }
                    className="border-light-outline-variant bg-light-surface font-code text-code-md text-light-on-surface focus:border-light-primary rounded-sm border px-2 py-1 focus:outline-none"
                  />
                  <input
                    type="time"
                    aria-label="Scheduled time"
                    value={settings.scheduledTime}
                    onChange={(e) =>
                      onUpdatePublishSettings({ scheduledTime: e.target.value })
                    }
                    className="border-light-outline-variant bg-light-surface font-code text-code-md text-light-on-surface focus:border-light-primary rounded-sm border px-2 py-1 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </section>

          {/* URL Slug */}
          <label className="gap-gutter-xs flex flex-col">
            <span className="font-label text-label-md text-light-on-surface">
              Article URL slug
            </span>
            <div className="bg-light-surface-container-lowest border-light-outline-variant focus-within:border-light-primary focus-within:ring-light-primary flex items-center overflow-hidden rounded border focus-within:ring-1">
              <span className="font-code text-code-md text-light-on-surface-variant bg-light-surface-container px-gutter-sm py-gutter-xs border-light-outline-variant shrink-0 border-r">
                /{issueSlug}/
              </span>
              <input
                type="text"
                value={settings.slug}
                onChange={(e) =>
                  onUpdatePublishSettings({
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, "-"),
                  })
                }
                className="px-gutter-sm py-gutter-xs font-code text-code-md text-light-on-surface w-full border-0 bg-transparent focus:outline-none"
              />
            </div>
          </label>

          {/* SEO & Social Summary */}
          <section className="gap-gutter-sm flex flex-col">
            <span className="font-label text-label-md text-light-on-surface">
              Social &amp; search preview
            </span>

            <div className="border-light-outline-variant bg-light-surface-container-lowest overflow-hidden rounded border">
              <EditorialImage
                src={previewImageSrc}
                alt={previewImageAlt}
                aspectClassName="h-32"
                sizes="340px"
              />
              <div className="p-gutter-sm flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-secondary">
                  monograph.press
                </span>
                <span className="font-title text-title-md text-light-on-surface line-clamp-1">
                  {previewTitle}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant line-clamp-2">
                  {previewSubtitle}
                </span>
              </div>
            </div>
          </section>

          {/* Audience & Delivery */}
          <section className="gap-gutter-sm pt-gutter-sm border-light-outline-variant flex flex-col border-t">
            <span className="font-label text-label-md text-light-on-surface">
              Distribution
            </span>

            <label className="gap-gutter-sm flex cursor-pointer items-start">
              <input
                type="checkbox"
                checked={settings.sendEmailDispatch}
                onChange={(e) =>
                  onUpdatePublishSettings({
                    sendEmailDispatch: e.target.checked,
                  })
                }
                className="border-light-outline-variant accent-light-primary focus:ring-light-primary mt-1 h-4 w-4 rounded-sm"
              />
              <div className="flex flex-col">
                <span className="font-body text-body-md text-light-on-surface">
                  Send email dispatch
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  Deliver to 4,280 active subscribers
                </span>
              </div>
            </label>

            <label className="gap-gutter-sm flex cursor-pointer items-start">
              <input
                type="checkbox"
                checked={settings.enableReaderHighlights}
                onChange={(e) =>
                  onUpdatePublishSettings({
                    enableReaderHighlights: e.target.checked,
                  })
                }
                className="border-light-outline-variant accent-light-primary focus:ring-light-primary mt-1 h-4 w-4 rounded-sm"
              />
              <div className="flex flex-col">
                <span className="font-body text-body-md text-light-on-surface">
                  Enable reader highlights
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Allow subscribers to save quotes
                </span>
              </div>
            </label>
          </section>

          {/* Final Publish Action */}
          <div className="pt-gutter-md border-light-outline-variant gap-gutter-sm mt-auto flex flex-col border-t">
            <button
              type="button"
              onClick={onPublish}
              className="px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:ring-light-primary inline-flex w-full items-center justify-center rounded-full transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
            >
              {primaryActionLabel}
            </button>

            <button
              type="button"
              onClick={onSaveAsDraft}
              className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container focus-visible:ring-light-primary inline-flex w-full items-center justify-center rounded-full border transition-colors duration-100 focus-visible:ring-2 focus-visible:outline-none"
            >
              Save as Draft
            </button>
          </div>
        </aside>
      </div>
    </motion.div>
  )
}
