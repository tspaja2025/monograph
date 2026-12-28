"use client"

import {
  countArticleWords,
  estimateReadTime,
  formatRelativeTime,
  stripHtml,
} from "@/lib/editor-utils"
import { ArticlesModalProps } from "@/lib/types"
import { cn } from "cn"
import { BookOpen, Copy, Plus, Trash2, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

export function ArticlesModal({
  open,
  articles,
  activeArticleId,
  now,
  onClose,
  onSelectArticle,
  onCreateArticle,
  onDuplicateArticle,
  onDeleteArticle,
}: ArticlesModalProps) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[85vh] w-full max-w-2xl flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card p-0 shadow-xl ring-0 sm:max-w-2xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-gutter-md border-b border-border px-gutter-lg py-gutter-md">
          <div className="flex min-w-0 items-center gap-gutter-sm">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded bg-accent text-primary">
              <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col">
              <DialogTitle className="font-title text-title-lg font-bold text-foreground">
                Monograph Index
              </DialogTitle>
              <DialogDescription className="truncate font-label text-label-sm text-muted-foreground">
                Switch between essays or start a fresh draft
              </DialogDescription>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-gutter-sm">
            <Button
              type="button"
              onClick={onCreateArticle}
              className="h-8 rounded-full bg-primary px-gutter-md font-label text-label-md whitespace-nowrap text-primary-foreground hover:bg-light-primary-container"
            >
              <Plus
                className="h-4 w-4"
                aria-hidden="true"
                data-icon="inline-start"
              />
              <span>New Draft</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close articles index"
              className="text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </Button>
          </div>
        </header>

        <ScrollArea className="max-h-[62vh]">
          <div className="flex flex-col gap-gutter-sm p-gutter-lg">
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
                    "group flex items-center justify-between gap-gutter-md rounded-md border p-gutter-md transition-colors",
                    isActive
                      ? "border-primary bg-muted"
                      : "border-border bg-card hover:bg-muted"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article.id)}
                    className="flex min-w-0 flex-1 flex-col gap-1 text-left"
                  >
                    <span className="truncate font-headline text-title-lg font-bold text-foreground">
                      {title}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 font-label text-label-sm text-muted-foreground tabular-nums">
                      <span
                        className={cn(
                          article.status === "published"
                            ? "font-bold text-light-secondary"
                            : article.status === "scheduled"
                              ? "font-bold text-primary"
                              : "text-muted-foreground"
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
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Duplicate ${title}`}
                      onClick={() => onDuplicateArticle(article.id)}
                      className="text-muted-foreground hover:bg-secondary hover:text-foreground"
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    {articles.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${title}`}
                        onClick={() => onDeleteArticle(article.id)}
                        className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
