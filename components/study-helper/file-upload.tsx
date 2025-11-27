"use client"

import type React from "react"

import { useCallback, useState } from "react"
import { Upload, FileText, File, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { extractTextFromFile } from "@/lib/gemini"

interface FileUploadProps {
  onTextExtracted: (text: string) => void
  disabled?: boolean
}

export function FileUpload({ onTextExtracted, disabled }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const processFile = async (file: File) => {
    setIsProcessing(true)
    setError(null)
    setFileName(file.name)

    try {
      const text = await extractTextFromFile(file)
      if (text.trim().length === 0) {
        throw new Error("No text could be extracted from this file.")
      }
      onTextExtracted(text)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process file")
      setFileName(null)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)

      if (disabled || isProcessing) return

      const file = e.dataTransfer.files[0]
      if (file) {
        processFile(file)
      }
    },
    [disabled, isProcessing],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
    e.target.value = ""
  }

  const clearFile = () => {
    setFileName(null)
    setError(null)
  }

  return (
    <div className="space-y-2">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-6 transition-colors",
          isDragging && !disabled
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        <input
          type="file"
          accept=".pdf,.txt,.doc,.docx,.html,.css,.js,.ts,.py,.md,.csv,.xml,.rtf,application/pdf,text/plain,text/html,text/css,text/javascript,text/markdown,text/csv,application/xml,application/rtf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileSelect}
          disabled={disabled || isProcessing}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />

        <div className="flex flex-col items-center gap-3 text-center">
          {isProcessing ? (
            <>
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <div>
                <p className="text-sm font-medium text-foreground">Processing {fileName}...</p>
                <p className="text-xs text-muted-foreground">Gemini is extracting text content</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-3 rounded-full bg-muted">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Drop your document here or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">Supports PDF, TXT, DOC, DOCX, and more</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Success state */}
      {fileName && !isProcessing && !error && (
        <div className="flex items-center gap-2 p-2 rounded-md bg-primary/10 text-primary">
          <FileText className="h-4 w-4 shrink-0" />
          <span className="text-sm truncate flex-1">{fileName}</span>
          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={clearFile}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex items-center gap-2 p-2 rounded-md bg-destructive/10 text-destructive">
          <File className="h-4 w-4 shrink-0" />
          <span className="text-sm flex-1">{error}</span>
          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={clearFile}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  )
}
