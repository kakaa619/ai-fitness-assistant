
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";

export default function App() {
  const [calories, setCalories] = useState(0);
  const [goal] = useState(2000);
  const [weight, setWeight] = useState(92);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState("");
  const [food, setFood] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    initialize();
  }, []);

  async function initialize() {
    try {
      let { data: { session }, error } =
        await supabase.auth.getSession();

      if (error) throw error;

      if (!session) {
        const result = await supabase.auth.signInAnonymously();
        if (result.error) throw result.error;
        session = result.data.session;
      }

      if (!session?.user) {
        throw new Error("Не удалось создать пользователя");
      }

      const today = new Date();
      const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

      const { data: foods, error: foodError } = await supabase
        .from("food_entries")
        .select("calories")
        .eq("user_id", session.user.id)
        .gte("eaten_at", start.toISOString())
        .lt("eaten_at", tomorrow.toISOString());

      if (foodError) throw foodError;

      setCalories(
        (foods || []).reduce(
          (sum, item) => sum + Number(item.calories || 0), 0
        )
      );

      const { data: weights, error: weightError } = await supabase
        .from("weight_logs")
        .select("weight_kg")
        .eq("user_id", session.user.id)
        .order("recorded_at", { ascending: false })
        .limit(1);

      if (weightError) throw weightError;
      if (weights?.length) setWeight(Number(weights[0].weight_kg));

    } catch (err) {
      console.error(err);
      setError(err.message || "Ошибка подключения");
    } finally {
      setLoading(false);
    }
  }

  async function handleImage(event) {
    const file = event.target.files?.[0];

    setError("");
    setFood(null);
    setImage("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Выбери фотографию");
      return;
    }

    try {
      const source = URL.createObjectURL(file);

      const compressedImage = await new Promise((resolve, reject) => {
        const img = new Image();

        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxSize = 1400;

          let width = img.width;
          let height = img.height;

          if (width > maxSize || height > maxSize) {
            const scale = Math.min(maxSize / width, maxSize / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");

          if (!ctx) {
            URL.revokeObjectURL(source);
            reject(new Error("Не удалось обработать фото"));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.75));
          URL.revokeObjectURL(source);
        };

        img.onerror = () => {
          URL.revokeObjectURL(source);
          reject(new Error("Не удалось прочитать фотографию"));
        };

        img.src = source;
      });

      setImage(compressedImage);

    } catch (err) {
      setError(err.message || "Ошибка обработки фото");
    }
  }

  async function analyzeFood() {
    if (!image) {
      setError("Сначала выбери фотографию еды");
      return;
    }

    setAnalyzing(true);
    setError("");
    setFood(null);

    try {
      const response = await fetch("/api/analyze-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Ошибка AI");
      }

      if (
        !result.food_name ||
        !Number.isFinite(Number(result.calories)) ||
        !Number.isFinite(Number(result.amount_grams))
      ) {
        throw new Error("AI вернул неправильные данные");
      }

      setFood(result);

    } catch (err) {
      console.error(err);
      setError(err.message || "Не удалось проанализировать фото");
    } finally {
      setAnalyzing(false);
    }
  }

  async function saveFood() {
    if (!food) return;

    setSaving(true);
    setError("");

    try {
      const { data: { session }, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;
      if (!session?.user) throw new Error("Пользователь не авторизован");

      const caloriesValue = Number(food.calories);
      const gramsValue = Number(food.amount_grams);

      const proteinValue = Number(food.protein) || 0;
      const carbsValue = Number(food.carbs) || 0;
      const fatValue = Number(food.fat) || 0;

      if (
        !Number.isFinite(caloriesValue) ||
        caloriesValue < 0 ||
        !Number.isFinite(gramsValue) ||
        gramsValue <= 0
      ) {
        throw new Error("Проверь калории и вес порции");
      }

      const { error: insertError } = await supabase
        .from("food_entries")
        .insert({
          user_id: session.user.id,
          food_name: food.food_name,
          amount_grams: gramsValue,
          calories: caloriesValue,
          protein: proteinValue,
          carbs: carbsValue,
          fat: fatValue
        });

      if (insertError) throw insertError;

      setCalories(current => current + caloriesValue);
      setFood(null);
      setImage("");
      alert("Продукт успешно сохранён!");

    } catch (err) {
      console.error(err);
      setError(err.message || "Не удалось сохранить продукт");
    } finally {
      setSaving(false);
    }
  }

  const progress = Math.min((calories / goal) * 100, 100);

  if (loading) {
    return <main className="app">Подключаем AI Fitness...</main>;
  }

  return (
    <main className="app">
      <header className="header">
        <div className="logo">AI FITNESS</div>
        <div className="avatar">💪</div>
      </header>

      <section className="welcome">
        <p className="subtitle">YOUR PERSONAL AI COACH</p>
        <h1>Привет! 👋</h1>
        <p>Сегодня отличный день для новых результатов.</p>
      </section>

      {error && (
        <section className="card">
          <p>⚠️ {error}</p>
        </section>
      )}

      <section className="card calories">
        <p>🔥 КАЛОРИИ СЕГОДНЯ</p>
        <h2>{calories} <span>/ {goal} ккал</span></h2>
        <div className="progress">
          <div style={{ width: `${progress}%` }} />
        </div>
        <p>Осталось: {Math.max(goal - calories, 0)} ккал</p>
      </section>

      <section className="stats">
        <div className="card">
          <span>⚖️ Вес</span>
          <h2>{weight} кг</h2>
        </div>
        <div className="card">
          <span>🎯 Цель</span>
          <h2>70 кг</h2>
        </div>
      </section>

      <section className="card food">
        <h2>📸 AI-анализ еды</h2>
        <p>Сфотографируй блюдо, и AI оценит его питательность.</p>

        <input
          type="file"
          accept="image/*"
          onChange={handleImage}
        />

        {image && (
          <img
            src={image}
            alt="Выбранная еда"
            style={{
              width: "100%",
              maxHeight: "280px",
              objectFit: "cover",
              borderRadius: "14px",
              marginTop: "12px"
            }}
          />
        )}

        <button onClick={analyzeFood} disabled={!image || analyzing}>
          {analyzing ? "🤖 AI анализирует..." : "Анализировать фото"}
        </button>

        {food && (
          <div style={{ marginTop: "20px" }}>
            <h3>Результат анализа</h3>

            <label>Название блюда</label>
            <input
              value={food.food_name}
              onChange={e => setFood({ ...food, food_name: e.target.value })}
            />

            <label>Вес порции (г)</label>
            <input
              type="number"
              value={food.amount_grams}
              onChange={e => setFood({ ...food, amount_grams: e.target.value })}
            />

            <label>Калории (ккал)</label>
            <input
              type="number"
              value={food.calories}
              onChange={e => setFood({ ...food, calories: e.target.value })}
            />

            <label>Белки (г)</label>
            <input
              type="number"
              value={food.protein}
              onChange={e => setFood({ ...food, protein: e.target.value })}
            />

            <label>Углеводы (г)</label>
            <input
              type="number"
              value={food.carbs}
              onChange={e => setFood({ ...food, carbs: e.target.value })}
            />

            <label>Жиры (г)</label>
            <input
              type="number"
              value={food.fat}
              onChange={e => setFood({ ...food, fat: e.target.value })}
            />

            <button onClick={saveFood} disabled={saving}>
              {saving ? "Сохраняем..." : "Сохранить в дневник"}
            </button>
          </div>
        )}
      </section>

      <section className="card ai">
        <h2>🤖 AI Fitness Coach</h2>
        <p>Твой персональный помощник по питанию и тренировкам.</p>
        <button onClick={() => alert("AI Coach скоро появится!")}>
          Открыть AI Coach
        </button>
      </section>

      <footer>AI FITNESS ASSISTANT · 2026</footer>
    </main>
  );
}
