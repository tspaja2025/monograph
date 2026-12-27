"use client"

import { sanitizeEditorialHtml } from "@/lib/editor-utils"
import { EditableBlockContentProps } from "@/lib/types"
import { useEffect, useRef } from "react"

export function EditableBlockContent({
  id,
  tag = "p",
  html,
  className,
  placeholder,
  plainTextOnly = false,
  onChange,
  onFocus,
  onKeyDown,
}: EditableBlockContentProps) {
  const ref = useRef<HTMLElement | null>(null)
  const lastIdRef = useRef<string>(id)
  const isFocusedRef = useRef<boolean>(false)

  // Sync innerHTML on mount, block identity change, or external update when not actively typing
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const isNewId = lastIdRef.current !== id
    if (isNewId || !isFocusedRef.current) {
      const next = plainTextOnly ? html : sanitizeEditorialHtml(html)
      if (plainTextOnly) {
        if (el.textContent !== html) {
          el.textContent = html
        }
      } else if (el.innerHTML !== next) {
        el.innerHTML = next
      }
      lastIdRef.current = id
    }
  }, [id, html, plainTextOnly])

  const handleInput = () => {
    const el = ref.current
    if (!el) return
    if (plainTextOnly) {
      onChange(el.textContent ?? "")
    } else {
      onChange(el.innerHTML)
    }
  }

  const handleFocus = () => {
    isFocusedRef.current = true
    onFocus?.()
  }

  const handleBlur = () => {
    isFocusedRef.current = false
    handleInput()
  }

  const Tag = tag as React.ElementType

  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      spellCheck={!plainTextOnly}
      onInput={handleInput}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={onKeyDown}
      className={className}
    />
  )
}
