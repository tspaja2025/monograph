"use client"

import {
  countArticleWords,
  estimateReadTime,
  formatRelativeTime,
  stripHtml,
} from "@/lib/editor-utils"
import { ArticlesModalProps } from "@/lib/types"
import { cn } from "@/lib/utils"
import { BookOpen, Copy, Plus, Trash2, X } from "lucide-react"
import { motion } from "motion/react"
import { useEffect } from "react"

export function ArticlesModal({
  articles,
  activeArticleId,
  now,
  onClose,
  onSelectArticle,
  onCreateArticle,
  onDuplicateArticle,
  onDeleteArticle,
}: ArticlesModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <div
      className="p-gutter-md sm:p-page-margin fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="articles-modal-title"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.14 }}
        onClick={onClose}
        className="bg-light-on-surface/35 fixed inset-0 backdrop-blur-[1px]"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
        className="bg-light-surface-container-lowest border-light-outline-variant relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border shadow-xl"
      >
        <header className="px-gutter-lg py-gutter-md border-light-outline-variant gap-gutter-md flex shrink-0 items-center justify-between border-b">
          <div className="gap-gutter-sm flex items-center">
            <span className="bg-light-surface-variant text-light-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded">
              <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <h2
                id="articles-modal-title"
                className="font-title text-title-lg text-light-on-surface"
              >
                Monograph Index
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Switch between essays or start a fresh draft
              </span>
            </div>
          </div>

          <div className="gap-gutter-sm flex items-center">
            <button
              type="button"
              onClick={onCreateArticle}
              className="px-gutter-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container inline-flex items-center gap-1.5 rounded-full py-1.5 whitespace-nowrap transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Draft</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close articles index"
              className="text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface inline-flex h-8 w-8 items-center justify-center rounded transition-colors"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="p-gutter-lg gap-gutter-sm flex flex-col overflow-y-auto">
          {articles.map((article) => {
            const titleBlock = article.blocks.find((b) => b.type === "title")
            const title =
              stripHtml(titleBlock?.content ?? "") || "Untitled Essay"
            const words = countArticleWords(article)
            const readTime = estimateReadTime(words)
            const isActive = article.id === activeArticleId
            const statusText =
              article.status === "published"
                ? "Published"
                : article.status === "scheduled"
                  ? "Scheduled"
                  : "Draft"

            return (
              <div
                key={article.id}
                className={cn(
                  "group p-gutter-md gap-gutter-md flex items-center justify-between rounded-md border transition-colors",
                  isActive
                    ? "border-light-primary bg-light-surface-container-low"
                    : "border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low"
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectArticle(article.id)}
                  className="flex min-w-0 flex-1 flex-col gap-1 text-left"
                >
                  <span className="font-headline text-title-lg text-light-on-surface truncate font-bold">
                    {title}
                  </span>
                  <div className="font-label text-label-sm text-light-on-surface-variant flex flex-wrap items-center gap-2 tabular-nums">
                    <span
                      className={cn(
                        article.status === "published"
                          ? "text-light-secondary font-bold"
                          : article.status === "scheduled"
                            ? "text-light-primary font-bold"
                            : "text-light-on-surface-variant"
                      )}
                    >
                      {statusText}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.issueLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {words} words · {readTime} min read
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Saved {formatRelativeTime(article.updatedAt, now)}
                    </span>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Duplicate ${title}`}
                    onClick={() => onDuplicateArticle(article.id)}
                    className="text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface inline-flex h-8 w-8 items-center justify-center rounded transition-colors"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {articles.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Delete ${title}`}
                      onClick={() => onDeleteArticle(article.id)}
                      className="text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error inline-flex h-8 w-8 items-center justify-center rounded transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
