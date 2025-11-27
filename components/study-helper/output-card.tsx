"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Copy, Check, Download, X } from "lucide-react"
import type { JSX } from "react"

interface OutputCardProps {
  title: string
  content: string
  onClose?: () => void
}

export function OutputCard({ title, content, onClose }: OutputCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${title.toLowerCase().replace(/\s+/g, "-")}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const renderContent = (text: string) => {
    return text.split("\n").map((line, i) => {
      // Handle headings with ##
      if (line.startsWith("## ")) {
        return (
          <h2 key={i} className="text-xl font-bold mt-6 mb-3 text-foreground">
            {cleanText(line.slice(3))}
          </h2>
        )
      }
      if (line.startsWith("### ")) {
        return (
          <h3 key={i} className="text-lg font-semibold mt-4 mb-2 text-foreground">
            {cleanText(line.slice(4))}
          </h3>
        )
      }
      // Handle headings with ** on whole line
      if (/^\*\*[^*]+\*\*$/.test(line.trim())) {
        return (
          <h3 key={i} className="text-lg font-semibold mt-4 mb-2 text-foreground">
            {line.trim().slice(2, -2)}
          </h3>
        )
      }
      // Handle bullet points with * or - or •
      if (/^[*\-•]\s/.test(line.trim())) {
        return (
          <li key={i} className="ml-4 my-1 list-disc">
            {renderInlineFormatting(line.trim().slice(2))}
          </li>
        )
      }
      // Handle numbered lists
      if (/^\d+[.)]\s/.test(line.trim())) {
        const match = line.trim().match(/^\d+[.)]\s(.+)/)
        return (
          <li key={i} className="ml-4 my-1 list-decimal">
            {renderInlineFormatting(match ? match[1] : line)}
          </li>
        )
      }
      if (line.startsWith("---")) {
        return <hr key={i} className="my-4 border-border" />
      }
      if (line.trim() === "") {
        return <br key={i} />
      }
      return (
        <p key={i} className="my-1">
          {renderInlineFormatting(line)}
        </p>
      )
    })
  }

  const cleanText = (text: string) => {
    return text.replace(/^\*+|\*+$/g, "").trim()
  }

  const renderInlineFormatting = (text: string): JSX.Element | string => {
    // First handle bold (**text**)
    const parts: (string | JSX.Element)[] = []
    const remaining = text
    let key = 0

    // Match bold text
    const boldRegex = /\*\*([^*]+)\*\*/g
    let lastIndex = 0
    let match

    while ((match = boldRegex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push(cleanStrayAsterisks(text.slice(lastIndex, match.index)))
      }
      // Add the bold text
      parts.push(
        <strong key={key++} className="font-semibold text-primary">
          {match[1]}
        </strong>,
      )
      lastIndex = match.index + match[0].length
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(cleanStrayAsterisks(text.slice(lastIndex)))
    }

    return parts.length > 0 ? <span>{parts}</span> : cleanStrayAsterisks(text)
  }

  const cleanStrayAsterisks = (text: string) => {
    // Remove single asterisks that aren't part of **bold** pairs
    return text.replace(/(?<!\*)\*(?!\*)/g, "")
  }

  return (
    <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={handleDownload} className="h-8 w-8">
            <Download className="h-4 w-4" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="prose prose-sm max-w-none text-foreground">
        <div className="rounded-lg bg-muted/50 p-4 text-sm leading-relaxed">{renderContent(content)}</div>
      </CardContent>
    </Card>
  )
}
