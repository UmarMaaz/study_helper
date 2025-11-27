"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { TextInput } from "./text-input"
import { ActionButtons } from "./action-buttons"
import { OutputCard } from "./output-card"
import { QuizCard } from "./quiz-card"
import { LoadingSkeleton } from "./loading-skeleton"
import { generateContent, prompts } from "@/lib/gemini"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, BookOpen, History, FileText, ScrollText, HelpCircle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

interface OutputItem {
  id: string
  type: "notes" | "summary" | "quiz" | "improved"
  title: string
  content: string
}

const LOCAL_STORAGE_KEY = "study-helper-draft"

export function StudyHelper() {
  const [input, setInput] = useState("")
  const [notes, setNotes] = useState<OutputItem[]>([])
  const [summaries, setSummaries] = useState<OutputItem[]>([])
  const [quizzes, setQuizzes] = useState<OutputItem[]>([])
  const [improved, setImproved] = useState<OutputItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasSavedDraft, setHasSavedDraft] = useState(false)
  const [activeTab, setActiveTab] = useState("notes")

  useEffect(() => {
    const savedDraft = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (savedDraft) {
      setHasSavedDraft(true)
    }
  }, [])

  const loadDraft = () => {
    const savedDraft = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (savedDraft) {
      setInput(savedDraft)
      setHasSavedDraft(false)
    }
  }

  const saveDraft = () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, input)
    setHasSavedDraft(false)
  }

  const addOutput = (type: OutputItem["type"], title: string, content: string) => {
    const newOutput: OutputItem = {
      id: Date.now().toString(),
      type,
      title,
      content,
    }

    switch (type) {
      case "notes":
        setNotes((prev) => [newOutput, ...prev])
        setActiveTab("notes")
        break
      case "summary":
        setSummaries((prev) => [newOutput, ...prev])
        setActiveTab("summaries")
        break
      case "quiz":
        setQuizzes((prev) => [newOutput, ...prev])
        setActiveTab("quizzes")
        break
      case "improved":
        setImproved((prev) => [newOutput, ...prev])
        setActiveTab("improved")
        break
    }
  }

  const removeOutput = (type: OutputItem["type"], id: string) => {
    switch (type) {
      case "notes":
        setNotes((prev) => prev.filter((o) => o.id !== id))
        break
      case "summary":
        setSummaries((prev) => prev.filter((o) => o.id !== id))
        break
      case "quiz":
        setQuizzes((prev) => prev.filter((o) => o.id !== id))
        break
      case "improved":
        setImproved((prev) => prev.filter((o) => o.id !== id))
        break
    }
  }

  const handleGenerateNotes = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await generateContent(prompts.structuredNotes(input))
      addOutput("notes", "Structured Notes", result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate notes")
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateSummary = async (length: "short" | "medium" | "detailed") => {
    setLoading(true)
    setError(null)
    try {
      const result = await generateContent(prompts.summary(input, length))
      const titles = { short: "Short Summary", medium: "Medium Summary", detailed: "Detailed Summary" }
      addOutput("summary", titles[length], result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate summary")
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateQuiz = async (numQuestions: number, difficulty: "easy" | "medium" | "hard") => {
    setLoading(true)
    setError(null)
    try {
      const result = await generateContent(prompts.quiz(input, numQuestions, difficulty))
      addOutput("quiz", `Quiz (${numQuestions} ${difficulty} questions)`, result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate quiz")
    } finally {
      setLoading(false)
    }
  }

  const handleImproveNotes = async (improvement: string) => {
    setLoading(true)
    setError(null)
    try {
      const result = await generateContent(prompts.improveNotes(input, improvement))
      const titles: Record<string, string> = {
        examples: "Notes with Examples",
        clarity: "Clarified Notes",
        concise: "Concise Notes",
        detailed: "Detailed Notes",
        exam: "Exam-Style Notes",
        flashcards: "Flashcards",
      }
      addOutput("improved", titles[improvement] || "Improved Notes", result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to improve notes")
    } finally {
      setLoading(false)
    }
  }

  const totalOutputs = notes.length + summaries.length + quizzes.length + improved.length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Study Helper</h1>
              <p className="text-sm text-muted-foreground">AI-powered study assistant</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Saved Draft Notice */}
        {hasSavedDraft && (
          <Alert>
            <History className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>You have a saved draft.</span>
              <Button variant="link" size="sm" onClick={loadDraft} className="p-0 h-auto">
                Load Draft
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Input Section */}
        <section className="space-y-4">
          <TextInput value={input} onChange={setInput} disabled={loading} />
        </section>

        {/* Actions Section */}
        <section className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Actions</h2>
          <ActionButtons
            onGenerateNotes={handleGenerateNotes}
            onGenerateSummary={handleGenerateSummary}
            onGenerateQuiz={handleGenerateQuiz}
            onImproveNotes={handleImproveNotes}
            onSaveToLocal={saveDraft}
            disabled={loading}
            hasContent={input.trim().length > 0}
          />
        </section>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {loading && (
          <section>
            <LoadingSkeleton />
          </section>
        )}

        {totalOutputs > 0 && (
          <section className="space-y-4">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Generated Content</h2>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="notes" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Notes</span>
                  {notes.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {notes.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="summaries" className="flex items-center gap-2">
                  <ScrollText className="h-4 w-4" />
                  <span className="hidden sm:inline">Summary</span>
                  {summaries.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {summaries.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="quizzes" className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4" />
                  <span className="hidden sm:inline">Quiz</span>
                  {quizzes.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {quizzes.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="improved" className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  <span className="hidden sm:inline">Improved</span>
                  {improved.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {improved.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="notes" className="mt-4 space-y-4">
                {notes.length === 0 ? (
                  <EmptyTabState icon={FileText} message="No structured notes generated yet" />
                ) : (
                  notes.map((output) => (
                    <OutputCard
                      key={output.id}
                      title={output.title}
                      content={output.content}
                      onClose={() => removeOutput("notes", output.id)}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="summaries" className="mt-4 space-y-4">
                {summaries.length === 0 ? (
                  <EmptyTabState icon={ScrollText} message="No summaries generated yet" />
                ) : (
                  summaries.map((output) => (
                    <OutputCard
                      key={output.id}
                      title={output.title}
                      content={output.content}
                      onClose={() => removeOutput("summary", output.id)}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="quizzes" className="mt-4 space-y-4">
                {quizzes.length === 0 ? (
                  <EmptyTabState icon={HelpCircle} message="No quizzes generated yet" />
                ) : (
                  quizzes.map((output) => (
                    <QuizCard
                      key={output.id}
                      content={output.content}
                      onClose={() => removeOutput("quiz", output.id)}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="improved" className="mt-4 space-y-4">
                {improved.length === 0 ? (
                  <EmptyTabState icon={Sparkles} message="No improved notes generated yet" />
                ) : (
                  improved.map((output) => (
                    <OutputCard
                      key={output.id}
                      title={output.title}
                      content={output.content}
                      onClose={() => removeOutput("improved", output.id)}
                    />
                  ))
                )}
              </TabsContent>
            </Tabs>
          </section>
        )}

        {/* Empty State */}
        {!loading && totalOutputs === 0 && (
          <section className="text-center py-12">
            <div className="max-w-md mx-auto space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <BookOpen className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground">Ready to study smarter</h3>
              <p className="text-sm text-muted-foreground">
                Paste your study material above, then use the action buttons to generate notes, summaries, quizzes, and
                more.
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          Powered by Gemini AI
        </div>
      </footer>
    </div>
  )
}

function EmptyTabState({ icon: Icon, message }: { icon: React.ElementType; message: string }) {
  return (
    <div className="text-center py-12 rounded-lg border border-dashed">
      <div className="w-12 h-12 mx-auto rounded-full bg-muted flex items-center justify-center mb-3">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}
