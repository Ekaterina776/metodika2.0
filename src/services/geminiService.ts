import { GoogleGenerativeAI } from "@google/generative-ai";

// Временно оставляем ключ здесь (потом вернём в .env)
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(apiKey);

export type TaskType = "test" | "flashcards" | "matching";

export interface GeneratedTask {
  title: string;
  type: TaskType;
  content: any;
}

export async function generateTask(prompt: string, type: TaskType): Promise<GeneratedTask> {
  if (!apiKey) {
    throw new Error("API ключ не настроен.");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-3-flash-preview"   // ← лучшая стабильная модель
  });

  const fullPrompt = `
Ты — профессиональный учитель-методист русского языка и литературы.

Создай задание типа "${type}" по теме: ${prompt}.

Ответь **только чистым JSON** без markdown, без \`\`\`, без объяснений.

Структура в зависимости от типа:

**test:**
{
  "title": "Название",
  "questions": [
    {
      "question": "Текст вопроса",
      "options": ["Вариант1", "Вариант2", "Вариант3", "Вариант4"],
      "correctIndex": 0,
      "explanation": "Почему это правильно"
    }
  ]
}

**flashcards:**
{
  "title": "Название",
  "cards": [
    { "front": "Вопрос", "back": "Ответ" }
  ]
}

**matching:**
{
  "title": "Название",
  "pairs": [
    { "left": "Левая часть", "right": "Правая часть" }
  ]
}
`;

  try {
    const result = await model.generateContent(fullPrompt);
    let text = result.response.text().trim();
    text = text.replace(/```json|```/g, '').trim();
    
    const parsed = JSON.parse(text);
    
    return {
      title: parsed.title || "Сгенерированное задание",
      type,
      content: parsed
    };
  } catch (err: any) {
    console.error("Gemini error:", err);
    throw new Error("Ошибка генерации. Попробуй ещё раз.");
  }
}