
import React, { useState } from "react";

export default function App() {
  const [calories, setCalories] = useState(0);
  const [goal] = useState(2000);
  const [weight] = useState(92);

  const progress = Math.min((calories / goal) * 100, 100);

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
        <button onClick={() => setCalories(c => c + 100)}>
          + Добавить 100 ккал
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
