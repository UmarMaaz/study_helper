"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Copy, Check, Download, X, RotateCcw, Send } from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

interface QuizCardProps {
  content: string
  onClose?: () => void
}

interface ParsedQuestion {
  question: string
  options: { letter: string; text: string }[]
  correctAnswer: string
  explanation: string
}

export function QuizCard({ content, onClose }: QuizCardProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [copied, setCopied] = useState(false)

  const parseQuiz = (text: string): ParsedQuestion[] => {
    const questions: ParsedQuestion[] = []

    // Split by question patterns (handles **Question X:** or Question X: or just numbered)
    const questionBlocks = text.split(/(?:\*\*)?Question\s*\d+:?\*?\*?/i).filter((b) => b.trim())

    for (const block of questionBlocks) {
      const lines = block.split("\n").filter((l) => l.trim())
      if (lines.length === 0) continue

      // Clean the question text - remove leading/trailing asterisks
      const question = lines[0]
        .trim()
        .replace(/^\*+|\*+$/g, "")
        .trim()
      const options: { letter: string; text: string }[] = []
      let correctAnswer = ""
      let explanation = ""

      for (const line of lines.slice(1)) {
        // Match options like A) or A. or **A)** etc
        const optionMatch = line.match(/^\*?\*?([A-D])\)?\.?\*?\*?\s*(.+)/i)
        if (optionMatch) {
          options.push({
            letter: optionMatch[1].toUpperCase(),
            text: optionMatch[2].trim().replace(/^\*+|\*+$/g, ""),
          })
        }
        // Match correct answer
        const correctMatch = line.match(/(?:\*\*)?Correct\s*Answer:?\*?\*?\s*([A-D])/i)
        if (correctMatch) {
          correctAnswer = correctMatch[1].toUpperCase()
        }
        // Match explanation
        const explanationMatch = line.match(/(?:\*\*)?Explanation:?\*?\*?\s*(.+)/i)
        if (explanationMatch) {
          explanation = explanationMatch[1].trim().replace(/^\*+|\*+$/g, "")
        }
      }

      if (question && options.length > 0) {
        questions.push({ question, options, correctAnswer, explanation })
      }
    }

    return questions
  }

  const questions = parseQuiz(content)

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
    a.download = "quiz.txt"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getScore = () => {
    let correct = 0
    questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.correctAnswer) correct++
    })
    return correct
  }

  const answeredCount = Object.keys(selectedAnswers).length
  const allAnswered = answeredCount === questions.length

  const handleSubmit = () => {
    if (allAnswered) {
      setIsSubmitted(true)
    }
  }

  const handleReset = () => {
    setSelectedAnswers({})
    setIsSubmitted(false)
  }

  const scorePercentage = questions.length > 0 ? (getScore() / questions.length) * 100 : 0

  return (
    <Card className="animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle className="text-lg font-semibold">Quiz</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {questions.length} questions
            {!isSubmitted && ` • ${answeredCount}/${questions.length} answered`}
          </p>
        </div>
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
      <CardContent className="space-y-6">
        {isSubmitted && (
          <div
            className={cn(
              "rounded-lg p-4 space-y-3",
              scorePercentage >= 70
                ? "bg-green-500/10 border border-green-500/20"
                : scorePercentage >= 50
                  ? "bg-yellow-500/10 border border-yellow-500/20"
                  : "bg-red-500/10 border border-red-500/20",
            )}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3
                  className={cn(
                    "text-lg font-bold",
                    scorePercentage >= 70
                      ? "text-green-600"
                      : scorePercentage >= 50
                        ? "text-yellow-600"
                        : "text-red-600",
                  )}
                >
                  {scorePercentage >= 70 ? "Great job!" : scorePercentage >= 50 ? "Good effort!" : "Keep practicing!"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  You scored {getScore()} out of {questions.length} ({Math.round(scorePercentage)}%)
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </div>
            <Progress value={scorePercentage} className="h-2" />
          </div>
        )}

        {questions.map((q, qIndex) => {
          const userAnswer = selectedAnswers[qIndex]
          const isCorrect = userAnswer === q.correctAnswer

          return (
            <div
              key={qIndex}
              className={cn(
                "rounded-lg border p-4 space-y-3 transition-colors",
                isSubmitted && isCorrect && "border-green-500/50 bg-green-500/5",
                isSubmitted && !isCorrect && userAnswer && "border-red-500/50 bg-red-500/5",
              )}
            >
              <p className="font-medium">
                <span className="text-primary mr-2">{qIndex + 1}.</span>
                {q.question}
              </p>
              <RadioGroup
                value={selectedAnswers[qIndex] || ""}
                onValueChange={(value) => {
                  if (!isSubmitted) {
                    setSelectedAnswers((prev) => ({ ...prev, [qIndex]: value }))
                  }
                }}
                disabled={isSubmitted}
              >
                {q.options.map((option) => {
                  const isSelected = selectedAnswers[qIndex] === option.letter
                  const isCorrectOption = option.letter === q.correctAnswer

                  return (
                    <div
                      key={option.letter}
                      className={cn(
                        "flex items-center space-x-2 p-2 rounded-md transition-colors",
                        !isSubmitted && isSelected && "bg-primary/10",
                        isSubmitted && isCorrectOption && "bg-green-500/10",
                        isSubmitted && isSelected && !isCorrectOption && "bg-red-500/10",
                      )}
                    >
                      <RadioGroupItem value={option.letter} id={`q${qIndex}-${option.letter}`} disabled={isSubmitted} />
                      <Label
                        htmlFor={`q${qIndex}-${option.letter}`}
                        className={cn(
                          "cursor-pointer flex-1",
                          isSubmitted && isCorrectOption && "text-green-600 font-medium",
                          isSubmitted && isSelected && !isCorrectOption && "text-red-600 line-through",
                        )}
                      >
                        <span className="font-medium mr-2">{option.letter})</span>
                        {option.text}
                        {isSubmitted && isCorrectOption && (
                          <Check className="inline-block ml-2 h-4 w-4 text-green-600" />
                        )}
                      </Label>
                    </div>
                  )
                })}
              </RadioGroup>
              {isSubmitted && q.explanation && (
                <div className="mt-3 p-3 bg-muted rounded-md text-sm">
                  <span className="font-medium">Explanation:</span> {q.explanation}
                </div>
              )}
            </div>
          )
        })}

        {!isSubmitted && questions.length > 0 && (
          <div className="flex justify-center pt-4">
            <Button size="lg" onClick={handleSubmit} disabled={!allAnswered} className="min-w-[200px]">
              <Send className="h-4 w-4 mr-2" />
              {allAnswered ? "Submit Quiz" : `Answer all questions (${answeredCount}/${questions.length})`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
