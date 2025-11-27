"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { FileText, ListChecks, HelpCircle, Sparkles, ChevronDown, Save } from "lucide-react"

interface ActionButtonsProps {
  onGenerateNotes: () => void
  onGenerateSummary: (length: "short" | "medium" | "detailed") => void
  onGenerateQuiz: (numQuestions: number, difficulty: "easy" | "medium" | "hard") => void
  onImproveNotes: (improvement: string) => void
  onSaveToLocal: () => void
  disabled: boolean
  hasContent: boolean
}

export function ActionButtons({
  onGenerateNotes,
  onGenerateSummary,
  onGenerateQuiz,
  onImproveNotes,
  onSaveToLocal,
  disabled,
  hasContent,
}: ActionButtonsProps) {
  const isDisabled = disabled || !hasContent

  return (
    <div className="flex flex-wrap gap-3">
      {/* Generate Notes */}
      <Button onClick={onGenerateNotes} disabled={isDisabled} className="gap-2">
        <ListChecks className="h-4 w-4" />
        Generate Notes
      </Button>

      {/* Summary Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" disabled={isDisabled} className="gap-2 bg-transparent">
            <FileText className="h-4 w-4" />
            Summary
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => onGenerateSummary("short")}>Short Summary</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateSummary("medium")}>Medium Summary</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateSummary("detailed")}>Detailed Summary</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Quiz Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" disabled={isDisabled} className="gap-2 bg-transparent">
            <HelpCircle className="h-4 w-4" />
            Generate Quiz
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48">
          <DropdownMenuItem onClick={() => onGenerateQuiz(5, "easy")}>5 Questions (Easy)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateQuiz(5, "medium")}>5 Questions (Medium)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateQuiz(5, "hard")}>5 Questions (Hard)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateQuiz(10, "easy")}>10 Questions (Easy)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateQuiz(10, "medium")}>10 Questions (Medium)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateQuiz(10, "hard")}>10 Questions (Hard)</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onGenerateQuiz(20, "medium")}>20 Questions (Medium)</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Improve Notes Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" disabled={isDisabled} className="gap-2 bg-transparent">
            <Sparkles className="h-4 w-4" />
            Improve Notes
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => onImproveNotes("examples")}>Add Examples</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onImproveNotes("clarity")}>Improve Clarity</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onImproveNotes("concise")}>Make Concise</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onImproveNotes("detailed")}>Make More Detailed</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onImproveNotes("exam")}>Exam-Style Notes</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onImproveNotes("flashcards")}>Convert to Flashcards</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Save to Local */}
      <Button variant="secondary" onClick={onSaveToLocal} disabled={!hasContent} className="gap-2">
        <Save className="h-4 w-4" />
        Save Draft
      </Button>
    </div>
  )
}
