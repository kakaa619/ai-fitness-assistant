
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";

export default function App() {
  const [calories, setCalories] = useState(0);
  const [goal] = useState(2000);
  const [weight, setWeight] = useState(92);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    initialize();
  }, []);

  async function initialize() {
    try {
      let { data: { session }, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        const { data, error } =
          await supabase.auth.signInAnonymously();

        if (error) throw error;
        session = data.session;
      }

      if (!session?.user) {
        throw new Error("Не удалось создать пользователя");
      }

      const userId = session.user.id;

      const today = new Date();
      const start = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );
      const tomorrow = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1
      );

      const { data: foods, error: foodError } = await supabase
        .from("food_entries")
        .select("calories")
        .eq("user_id", userId)
        .gte("eaten_at", start.toISOString())
        .lt("eaten_at", tomorrow.toISOString());

      if (foodError) throw foodError;

      const total = (foods || []).reduce(
        (sum, item) => sum + Number(item.calories || 0),
        0
      );

      setCalories(total);

      const { data: weights, error: weightError } = await supabase
        .from("weight_logs")
        .select("weight_kg")
        .eq("user_id", userId)
        .order("recorded_at", { ascending: false })
        .limit(1);

      if (weightError) throw weightError;

      if (weights?.length) {
        setWeight(Number(weights[0].weight_kg));
      }

    } catch (err) {
      console.error("Initialization error:", err);
      setError(err.message || "Ошибка подключения");
    } finally {
      setLoading(false);
    }
  }

  async function addCalories() {
    setSaving(true);
    setError("");

    try {
      let { data: { session }, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        const { data, error } =
          await supabase.auth.signInAnonymously();

        if (error) throw error;
        session = data.session;
      }

      if (!session?.user) {
        throw new Error("Пользователь не авторизован");
      }

      const { data, error } = await supabase
        .from("food_entries")
        .insert({
          user_id: session.user.id,
          food_name: "Тестовое добавление",
          calories: 100,
          amount_grams: 100
        })
        .select("calories")
        .single();

      if (error) throw error;

      setCalories(current => current + Number(data.calories));

    } catch (err) {
      console.error("Save error:", err);
      setError(err.message || "Не удалось сохранить данные");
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
          <p>Ошибка: {error}</p>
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
        <h2>🍎 Дневник питания</h2>
        <p>Добавляй продукты и следи за калориями.</p>
        <button onClick={addCalories} disabled={saving}>
          {saving ? "Сохраняем..." : "+ Добавить 100 ккал"}
        </button>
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
