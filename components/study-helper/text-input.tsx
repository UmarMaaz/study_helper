"use client"

import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { FileUpload } from "./file-upload"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, Type } from "lucide-react"

interface TextInputProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function TextInput({ value, onChange, disabled }: TextInputProps) {
  const handleFileTextExtracted = (text: string) => {
    onChange(text)
  }

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium text-muted-foreground">Study Material</Label>

      <Tabs defaultValue="paste" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-3">
          <TabsTrigger value="paste" className="gap-2">
            <Type className="h-4 w-4" />
            Paste Text
          </TabsTrigger>
          <TabsTrigger value="upload" className="gap-2">
            <FileText className="h-4 w-4" />
            Upload File
          </TabsTrigger>
        </TabsList>

        <TabsContent value="paste" className="mt-0">
          <Textarea
            id="study-input"
            placeholder="Paste your study material here... (lecture notes, textbook content, articles, etc.)"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="min-h-[200px] resize-y text-base leading-relaxed"
          />
        </TabsContent>

        <TabsContent value="upload" className="mt-0">
          <FileUpload onTextExtracted={handleFileTextExtracted} disabled={disabled} />
        </TabsContent>
      </Tabs>

      <p className="text-xs text-muted-foreground">
        {value.length > 0 ? `${value.length.toLocaleString()} characters` : "No content yet"}
      </p>
    </div>
  )
}
