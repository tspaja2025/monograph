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
import { EditorialImage } from "@/components/editorial-image"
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
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

function getAlignmentClass(alignment?: ArticleBlock["alignment"]): string {
  if (alignment === "center") return "text-center"
  if (alignment === "justify") return "text-justify"
  return "text-left"
}

function getSurfaceClass(surface?: ArticleBlock["surface"]): string {
  if (surface === "stone") return "bg-secondary rounded px-4 py-3"
  if (surface === "blush") return "bg-accent/70 rounded px-4 py-3"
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
            "font-display text-display-lg-mobile text-balance text-foreground sm:text-display-lg",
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
            "font-headline text-headline-md text-pretty text-muted-foreground",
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
            "flex flex-col gap-gutter-xs py-gutter-sm",
            surfaceClass
          )}
        >
          <div className="overflow-hidden rounded border border-border bg-muted">
            <EditorialImage
              src={block.imageSrc ?? "/images/kyoto-desk-study.jpg"}
              alt={block.imageAlt ?? "Editorial photograph"}
              aspectClassName="aspect-video"
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </div>
          {block.imageCaption && (
            <figcaption
              className={cn(
                "font-label text-label-sm text-muted-foreground",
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
            "monograph-prose pt-gutter-sm font-headline text-headline-lg text-balance text-foreground",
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
            "monograph-prose my-gutter-xs flex flex-col gap-gutter-xs",
            showRule ? "border-l-2 border-primary pl-gutter-lg" : "pl-2",
            alignClass,
            surfaceClass
          )}
        >
          <p
            className="font-headline text-headline-md text-pretty text-foreground italic"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {block.attribution && (
            <footer className="font-label text-label-md text-muted-foreground">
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
            "monograph-prose flex w-full items-start gap-gutter-md rounded border border-border p-gutter-md text-foreground",
            block.surface === "blush"
              ? "bg-accent/70"
              : block.surface === "paper"
                ? "bg-background"
                : "bg-muted",
            alignClass
          )}
        >
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-light-secondary"
            aria-hidden="true"
          />
          <span
            className="flex-1 font-body text-body-md text-foreground"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      )

    case "list":
      return (
        <ul
          key={block.id}
          className={cn(
            "monograph-prose flex list-disc flex-col gap-gutter-sm pl-gutter-md marker:text-primary",
            alignClass,
            surfaceClass
          )}
        >
          {(block.items ?? []).map((item, idx) => (
            <li
              key={`${block.id}-item-${idx}`}
              className="font-body text-body-lg text-foreground"
              dangerouslySetInnerHTML={{ __html: sanitizeEditorialHtml(item) }}
            />
          ))}
        </ul>
      )

    case "code":
      return (
        <pre
          key={block.id}
          className="overflow-x-auto rounded border border-border bg-secondary p-gutter-md"
        >
          <code className="font-code text-code-md whitespace-pre text-foreground">
            {block.content}
          </code>
        </pre>
      )

    case "divider":
      return <Separator key={block.id} className="my-gutter-md" />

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
            "monograph-prose font-body text-body-lg text-pretty text-foreground",
            block.alignment === "center" && "mx-auto",
            alignClass,
            surfaceClass
          )}
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      )
  }
}

export function PreviewPublish({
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
  const previewImageSrc =
    leadImageBlock?.imageSrc ?? "/images/kyoto-desk-study.jpg"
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
      className="flex min-h-screen flex-col bg-background text-foreground"
    >
      {/* Contextual Preview & Publish Header */}
      <header className="sticky top-0 z-30 flex w-full flex-wrap items-center justify-between gap-gutter-md border-b border-border bg-card px-gutter-md py-gutter-md lg:px-page-margin">
        {/* Left: Back to Editor */}
        <div className="flex min-w-0 items-center gap-gutter-md">
          <Button
            type="button"
            variant="outline"
            onClick={onBackToEditor}
            className="h-9 shrink-0 rounded-full border-border bg-muted px-gutter-md font-label text-label-md whitespace-nowrap hover:bg-secondary"
          >
            <ArrowLeft
              className="h-4.5 w-4.5"
              aria-hidden="true"
              data-icon="inline-start"
            />
            <span>Back to Editor</span>
          </Button>

          <div className="hidden items-center gap-gutter-sm whitespace-nowrap sm:flex">
            <span className="font-label text-label-md text-foreground">
              Final Preview
            </span>
            <span className="text-border" aria-hidden="true">
              ·
            </span>
            <span className="font-label text-label-sm text-muted-foreground tabular-nums">
              {wordCount.toLocaleString()} words · {readTime} min read
            </span>
          </div>
        </div>

        {/* Center: Viewport Switcher */}
        <Tabs
          value={previewSize}
          onValueChange={(val) => setPreviewSize(val as PreviewSize)}
        >
          <TabsList className="h-auto gap-gutter-xs rounded-full border border-border bg-secondary p-gutter-xs">
            {(
              [
                { id: "desktop", label: "Desktop", Icon: Laptop },
                { id: "tablet", label: "Tablet", Icon: Tablet },
                { id: "mobile", label: "Mobile", Icon: Smartphone },
              ] as const
            ).map(({ id, label, Icon }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="rounded-full px-gutter-md py-gutter-xs font-label text-label-md whitespace-nowrap text-muted-foreground after:hidden hover:text-foreground data-active:bg-card data-active:text-foreground data-active:shadow-sm"
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    previewSize === id ? "text-primary" : "text-current"
                  )}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Right: Share Link + Publish */}
        <div className="flex shrink-0 items-center gap-gutter-sm">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyLink}
            className="h-9 rounded-full border-border bg-card px-gutter-md font-label text-label-md whitespace-nowrap hover:bg-muted"
          >
            {copied ? (
              <Check
                className="h-4.5 w-4.5 text-light-secondary"
                aria-hidden="true"
                data-icon="inline-start"
              />
            ) : (
              <LinkIcon
                className="h-4.5 w-4.5"
                aria-hidden="true"
                data-icon="inline-start"
              />
            )}
            <span>{copied ? "Link Copied" : "Copy Draft Link"}</span>
          </Button>

          <Button
            type="button"
            onClick={onPublish}
            className="h-9 rounded-full bg-primary px-gutter-md font-label text-label-md whitespace-nowrap text-primary-foreground hover:bg-light-primary-container"
          >
            <Send
              className="h-[16px] w-[16px]"
              aria-hidden="true"
              data-icon="inline-start"
            />
            <span>
              {settings.releaseMode === "later"
                ? "Schedule Now"
                : "Publish Now"}
            </span>
          </Button>
        </div>
      </header>

      {/* Main Split: Live Reader Preview + Publish Settings Panel */}
      <div className="flex flex-1 flex-col items-stretch lg:flex-row">
        {/* Left: Clean Reader Preview */}
        <main className="flex min-w-0 flex-1 items-start justify-center bg-secondary p-gutter-md sm:p-page-margin">
          <motion.div
            layout
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className={cn(
              "flex w-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-sm",
              frameWidthClass
            )}
          >
            {/* Simulated Publication Address Bar */}
            <div className="flex items-center justify-between gap-gutter-md border-b border-border bg-muted px-gutter-lg py-gutter-sm">
              <div className="flex min-w-0 items-center gap-gutter-xs">
                <Lock
                  className="h-4 w-4 shrink-0 text-light-secondary"
                  aria-hidden="true"
                />
                <span className="truncate font-code text-code-md text-muted-foreground">
                  {fullDisplayUrl}
                </span>
              </div>
              <span className="shrink-0 font-label text-label-sm whitespace-nowrap text-light-secondary">
                Reader View
              </span>
            </div>

            {/* Clean Published Article Body */}
            <article className="flex flex-col gap-gutter-md p-gutter-lg sm:p-gutter-xl">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-label text-label-md text-light-secondary">
                  {article.issueLabel}
                </span>
                <span className="text-border" aria-hidden="true">
                  ·
                </span>
                <span className="font-label text-label-sm text-muted-foreground tabular-nums">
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
          className="flex w-full shrink-0 flex-col gap-gutter-lg border-t border-border bg-sidebar p-gutter-lg lg:w-96 lg:border-t-0 lg:border-l"
        >
          <div className="flex items-center justify-between gap-gutter-sm border-b border-border pb-gutter-md">
            <div className="flex flex-col">
              <h2 className="font-title text-title-lg text-foreground">
                Publish Settings
              </h2>
              <span className="font-label text-label-sm text-muted-foreground">
                Configure URL, metadata, and delivery
              </span>
            </div>
            <Badge
              variant={article.status === "published" ? "secondary" : "default"}
              className={cn(
                "h-6 shrink-0 rounded-full px-gutter-sm font-label text-label-sm",
                article.status === "published"
                  ? "bg-light-secondary-container/40 font-bold text-light-on-secondary-container"
                  : "bg-accent text-primary"
              )}
            >
              {statusLabel}
            </Badge>
          </div>

          {/* Timing / Schedule */}
          <section className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-foreground">
              Release timing
            </span>
            <Tabs
              value={settings.releaseMode}
              onValueChange={(val) =>
                onUpdatePublishSettings({
                  releaseMode: val as "now" | "later",
                })
              }
            >
              <TabsList className="grid h-auto w-full grid-cols-2 gap-gutter-xs rounded border border-border bg-secondary p-gutter-xs">
                <TabsTrigger
                  value="now"
                  className="rounded-sm py-gutter-xs font-label text-label-md text-muted-foreground after:hidden data-active:bg-card data-active:text-foreground data-active:shadow-sm"
                >
                  Publish Now
                </TabsTrigger>
                <TabsTrigger
                  value="later"
                  className="rounded-sm py-gutter-xs font-label text-label-md text-muted-foreground after:hidden data-active:bg-card data-active:text-foreground data-active:shadow-sm"
                >
                  Schedule
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {settings.releaseMode === "later" && (
              <div className="flex flex-col gap-2 rounded border border-border bg-card p-gutter-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-body-md text-foreground">
                    {formatDisplayDate(settings.scheduledDate)}
                  </span>
                  <span className="font-code text-code-md text-primary tabular-nums">
                    {formatDisplayTime(settings.scheduledTime)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-1">
                  <Input
                    type="date"
                    aria-label="Scheduled date"
                    value={settings.scheduledDate}
                    onChange={(e) =>
                      onUpdatePublishSettings({ scheduledDate: e.target.value })
                    }
                    className="h-8 rounded-sm border-border bg-background px-2 font-code text-code-md text-foreground md:text-code-md"
                  />
                  <Input
                    type="time"
                    aria-label="Scheduled time"
                    value={settings.scheduledTime}
                    onChange={(e) =>
                      onUpdatePublishSettings({ scheduledTime: e.target.value })
                    }
                    className="h-8 rounded-sm border-border bg-background px-2 font-code text-code-md text-foreground md:text-code-md"
                  />
                </div>
              </div>
            )}
          </section>

          {/* URL Slug */}
          <div className="flex flex-col gap-gutter-xs">
            <Label
              htmlFor="article-slug-input"
              className="font-label text-label-md text-foreground"
            >
              Article URL slug
            </Label>
            <div className="flex items-center overflow-hidden rounded border border-border bg-card focus-within:border-ring focus-within:ring-1 focus-within:ring-ring">
              <span className="shrink-0 border-r border-border bg-secondary px-gutter-sm py-gutter-xs font-code text-code-md text-muted-foreground">
                /{issueSlug}/
              </span>
              <Input
                id="article-slug-input"
                type="text"
                value={settings.slug}
                onChange={(e) =>
                  onUpdatePublishSettings({
                    slug: e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, "-"),
                  })
                }
                className="h-9 w-full border-0 bg-transparent px-gutter-sm font-code text-code-md text-foreground focus-visible:border-0 focus-visible:ring-0 md:text-code-md"
              />
            </div>
          </div>

          {/* SEO & Social Summary */}
          <section className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-foreground">
              Social &amp; search preview
            </span>

            <div className="overflow-hidden rounded border border-border bg-card">
              <EditorialImage
                src={previewImageSrc}
                alt={previewImageAlt}
                aspectClassName="h-32"
                sizes="340px"
              />
              <div className="flex flex-col gap-0.5 p-gutter-sm">
                <span className="font-label text-label-sm text-light-secondary">
                  monograph.press
                </span>
                <span className="line-clamp-1 font-title text-title-md text-foreground">
                  {previewTitle}
                </span>
                <span className="line-clamp-2 font-label text-label-sm text-muted-foreground">
                  {previewSubtitle}
                </span>
              </div>
            </div>
          </section>

          <Separator />

          {/* Audience & Delivery */}
          <section className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-foreground">
              Distribution
            </span>

            <div className="flex items-start gap-gutter-sm">
              <Checkbox
                id="send-email-dispatch"
                checked={settings.sendEmailDispatch}
                onCheckedChange={(checked) =>
                  onUpdatePublishSettings({
                    sendEmailDispatch: Boolean(checked),
                  })
                }
                className="mt-1"
              />
              <Label
                htmlFor="send-email-dispatch"
                className="flex cursor-pointer flex-col items-start gap-0 font-normal"
              >
                <span className="font-body text-body-md text-foreground">
                  Send email dispatch
                </span>
                <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                  Deliver to 4,280 active subscribers
                </span>
              </Label>
            </div>

            <div className="flex items-start gap-gutter-sm">
              <Checkbox
                id="enable-reader-highlights"
                checked={settings.enableReaderHighlights}
                onCheckedChange={(checked) =>
                  onUpdatePublishSettings({
                    enableReaderHighlights: Boolean(checked),
                  })
                }
                className="mt-1"
              />
              <Label
                htmlFor="enable-reader-highlights"
                className="flex cursor-pointer flex-col items-start gap-0 font-normal"
              >
                <span className="font-body text-body-md text-foreground">
                  Enable reader highlights
                </span>
                <span className="font-label text-label-sm text-muted-foreground">
                  Allow subscribers to save quotes
                </span>
              </Label>
            </div>
          </section>

          {/* Final Publish Action */}
          <div className="mt-auto flex flex-col gap-gutter-sm border-t border-border pt-gutter-md">
            <Button
              type="button"
              onClick={onPublish}
              className="h-10 w-full rounded-full bg-primary font-label text-label-lg text-primary-foreground hover:bg-light-primary-container"
            >
              {primaryActionLabel}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={onSaveAsDraft}
              className="h-10 w-full rounded-full border-border bg-card font-label text-label-lg hover:bg-secondary"
            >
              Save as Draft
            </Button>
          </div>
        </aside>
      </div>
    </motion.div>
  )
}
