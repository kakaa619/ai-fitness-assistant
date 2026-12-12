import React, { useState } from "react";

export default function App() {
const [weight, setWeight] = useState(92);
const [goalWeight] = useState(70);
const [foods, setFoods] = useState([]);
const [foodName, setFoodName] = useState("");
const [foodCalories, setFoodCalories] = useState("");

const calories = foods.reduce((sum, food) => sum + food.calories, 0);
const protein = foods.reduce((sum, food) => sum + food.protein, 0);
const carbs = foods.reduce((sum, food) => sum + food.carbs, 0);
const fat = foods.reduce((sum, food) => sum + food.fat, 0);

function addFood(e) {
e.preventDefault();
if (!foodName.trim()  !foodCalories  Number(foodCalories) <= 0) return;

setFoods([...foods, {
  name: foodName,
  calories: Number(foodCalories),
  protein: 0,
  carbs: 0,
  fat: 0
}]);

setFoodName("");
setFoodCalories("");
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
    <p>Твой путь к лучшей форме начинается здесь.</p>
  </section>

  <section className="card calories">
    <p>🔥 КАЛОРИИ СЕГОДНЯ</p>
    <h2>{calories} <span>/ 2000 ккал</span></h2>
    <div className="progress">
      <div style={{ width:oods, {
  name: foodName,
  calories: Number}} />
    </div>
    <p>Осталось: {Math.max(2000 - calories, 0)} ккал</p>
  </section>

  <section className="stats">
    <div className="card">
      <span>⚖️ Текущий вес</span>
      <h2>{weight} кг</h2>
      <button onClick={() => setWeight(w => Math.max(1, w - 0.5))}>
        − 0.5 кг
      </button>
    </div>
    <div className="card">
      <span>🎯 Цель</span>
      <h2>{goalWeight} кг</h2>
      <p>Осталось {Math.max(weight - goalWeight, 0)} кг</p>
    </div>
  </section>

  <section className="card food">
    <h2>🍎 Дневник питания</h2>
    <form onSubmit={addFood}>
      <input
        placeholder="Название продукта"
        value={foodName}
        onChange={e => setFoodName(e.target.value)}
      />
      <input
        type="number"
        placeholder="Калории"
        value={foodCalories}
        onChange={e => setFoodCalories(e.target.value)}
      />
      <button type="submit">+ Добавить еду</button>
    </form>

    {foods.map((food, index) => (
      <div className="food-item" key={index}>
        <span>{food.name}</span>
        <strong>{food.calories} ккал</strong>
      </div>
    ))}

    {foods.length === 0 && <p>Пока нет добавленных продуктов.</p>}
  </section>

  <section className="card">
    <h2>🥗 Питательные вещества</h2>
    <p>Белки: {protein} г</p>
    <p>Углеводы: {carbs} г</p>
    <p>Жиры: {fat} г</p>
  </section>

  <section className="card ai">
    <h2>🤖 AI Fitness Coach</h2>
    <p>Скоро здесь появится твой персональный ИИ-тренер.</p>
  </section>

  <footer>AI FITNESS ASSISTANT · 2026</footer>
</main>
);
}
