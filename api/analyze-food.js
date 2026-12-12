
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Разрешён только POST"
    });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("Не найден OPENAI_API_KEY в Vercel");
    }

    const { image } = req.body || {};

    if (
      typeof image !== "string" ||
      !/^data:image\/(jpeg|png|webp);base64,/.test(image)
    ) {
      return res.status(400).json({
        error: "Необходимо отправить фото в формате JPEG, PNG или WEBP"
      });
    }

    if (image.length > 5_000_000) {
      return res.status(413).json({
        error: "Фото слишком большое. Уменьши размер изображения."
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          input: [
            {
              role: "user",
              content: [
                {
                  type: "input_text",
                  text: `Проанализируй фотографию еды.
Оцени блюдо и примерную порцию.
Верни только JSON без Markdown:

{
  "food_name": "Название блюда",
  "amount_grams": 250,
  "calories": 350,
  "protein": 25,
  "carbs": 40,
  "fat": 10
}

Все значения питательных веществ укажи в граммах.
Калории укажи в ккал.
Если точный состав неизвестен, используй разумную оценку.`
                },
                {
                  type: "input_image",
                  image_url: image,
                  detail: "high"
                }
              ]
            }
          ]
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("OpenAI error:", result);
      throw new Error(
        result.error?.message || "Ошибка OpenAI API"
      );
    }

    const output = result.output
      ?.flatMap(item => item.content || [])
      .find(item => item.type === "output_text")?.text;

    if (!output) {
      throw new Error("AI не вернул результат");
    }

    const cleaned = output
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const food = JSON.parse(cleaned);

    return res.status(200).json(food);

  } catch (error) {
    console.error("Food analysis error:", error);

    return res.status(500).json({
      error: error.message || "Ошибка анализа фотографии"
    });
  }
}
