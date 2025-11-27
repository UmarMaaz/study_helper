// Gemini API configuration and helper functions
const API_KEY = "AIzaSyAWUDIBIFMvxSWm8Nlp01m1NdeDJb3hZwY"
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`
const FILE_UPLOAD_URL = `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${API_KEY}`

export interface GeminiResponse {
  candidates?: Array<{
    content: {
      parts: Array<{
        text: string
      }>
    }
  }>
  error?: {
    message: string
  }
}

export async function generateContent(prompt: string): Promise<string> {
  if (!prompt.trim()) {
    throw new Error("Please provide some text to process.")
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 8192,
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  const data: GeminiResponse = await response.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
    throw new Error("No response generated. Please try again.")
  }

  return data.candidates[0].content.parts[0].text
}

export async function uploadFileToGemini(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)

  const uploadResponse = await fetch(FILE_UPLOAD_URL, {
    method: "POST",
    body: formData,
  })

  if (!uploadResponse.ok) {
    throw new Error(`File upload failed: ${uploadResponse.status}`)
  }

  const uploadData = await uploadResponse.json()
  const fileUri = uploadData.file?.uri

  if (!fileUri) {
    throw new Error("Failed to get file URI from upload")
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              fileData: {
                mimeType: file.type,
                fileUri: fileUri,
              },
            },
            {
              text: "Extract and return all the text content from this document. Return only the extracted text, nothing else.",
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 8192,
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`Text extraction failed: ${response.status}`)
  }

  const data: GeminiResponse = await response.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
    throw new Error("No text could be extracted from the file.")
  }

  return data.candidates[0].content.parts[0].text
}

export async function extractTextFromFile(file: File): Promise<string> {
  const base64 = await fileToBase64(file)

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: file.type,
                data: base64,
              },
            },
            {
              text: "Extract and return all the text content from this document exactly as it appears. Return only the extracted text without any additional commentary or formatting.",
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 8192,
      },
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error?.message || `Text extraction failed: ${response.status}`)
  }

  const data: GeminiResponse = await response.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
    throw new Error("No text could be extracted from the file.")
  }

  return data.candidates[0].content.parts[0].text
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => {
      const result = reader.result as string
      const base64 = result.split(",")[1]
      resolve(base64)
    }
    reader.onerror = (error) => reject(error)
  })
}

// Prompt templates for different features
export const prompts = {
  structuredNotes: (text: string) => `
You are an expert academic note-taker. Convert the following text into well-structured study notes with:
- Clear main headings (use ## for main topics)
- Sub-headings where appropriate (use ### for subtopics)
- Bullet points for key information
- **Key terms** in bold with definitions
- Important formulas highlighted (if applicable)
- Examples to illustrate concepts (if applicable)

Text to convert:
${text}

Provide comprehensive, well-organized notes that are easy to study from.`,

  summary: (text: string, length: "short" | "medium" | "detailed") => {
    const lengthInstructions = {
      short: "Provide a concise 2-3 sentence summary capturing the main idea.",
      medium: "Provide a moderate summary of about 1-2 paragraphs covering key points.",
      detailed:
        "Provide a comprehensive structured summary with main topics, key details, and important takeaways organized with headings and bullet points.",
    }
    return `
Summarize the following text in an academic, clear format.
${lengthInstructions[length]}

Text to summarize:
${text}`
  },

  quiz: (text: string, numQuestions: number, difficulty: "easy" | "medium" | "hard") => `
Based on the following text, generate exactly ${numQuestions} multiple-choice quiz questions.
Difficulty level: ${difficulty}

For each question:
1. Write a clear question
2. Provide exactly 4 options labeled A, B, C, D
3. Indicate the correct answer
4. Brief explanation of why it's correct

Format your response as:
**Question 1:** [Question text]
A) [Option]
B) [Option]
C) [Option]
D) [Option]
**Correct Answer:** [Letter]
**Explanation:** [Brief explanation]

---

Text for quiz generation:
${text}`,

  improveNotes: (text: string, improvement: string) => {
    const improvementPrompts: Record<string, string> = {
      examples: "Add relevant real-world examples and practical applications to illustrate each concept.",
      clarity: "Improve clarity by simplifying language, adding transitions, and ensuring logical flow.",
      concise: "Make these notes more concise while retaining all essential information. Remove redundancy.",
      detailed: "Expand these notes with more detail, additional context, and deeper explanations.",
      exam: "Convert these notes into exam-preparation format with potential exam questions, key points to memorize, and common pitfalls to avoid.",
      flashcards:
        "Convert these notes into flashcard format. Each flashcard should have a FRONT (question/term) and BACK (answer/definition). Format as:\n\n**Card 1**\nFRONT: [question or term]\nBACK: [answer or definition]\n\n---",
    }

    return `
${improvementPrompts[improvement] || "Improve these study notes."}

Original notes:
${text}

Provide the improved version with clear formatting.`
  },
}
