"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewOrderPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    room: "",
    date: "",
    payment: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Варианты помещений
  const rooms = [
    { id: "hall", name: "Банкетный зал", price: "от 50 000 ₽" },
    { id: "restaurant", name: "Ресторан", price: "от 30 000 ₽" },
    { id: "summer", name: "Летняя веранда", price: "от 20 000 ₽" },
    { id: "closed", name: "Закрытая веранда", price: "от 25 000 ₽" }
  ];

  // Варианты оплаты
  const payments = [
    { id: "cash", name: "Наличные" },
    { id: "card", name: "Банковская карта" },
    { id: "online", name: "Онлайн перевод" }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Заявка успешно создана!");
        router.push("/lk");
      } else {
        setError(data.error || "Ошибка создания заявки");
      }
    } catch (err) {
      setError("Сервер не запущен");
    } finally {
      setLoading(false);
    }
  };

  // Минимальная дата - сегодня
  const minDate = new Date().toISOString().split("T")[0];

  return (
    <div style={{ maxWidth: 600, margin: "50px auto", padding: 20 }}>
      <Link href="/lk" style={{ color: "#0EA5E9", textDecoration: "none" }}>
        ← Назад в личный кабинет
      </Link>
      
      <h1 style={{ marginTop: 20, marginBottom: 30 }}>Новая заявка на банкет</h1>
      
      <form onSubmit={handleSubmit} style={{ background: "#1f2937", padding: 30, borderRadius: 12 }}>
        {/* Выбор помещения */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", marginBottom: 10, fontWeight: "bold" }}>
            Выберите помещение:
          </label>
          <select
            name="room"
            value={formData.room}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: 12, borderRadius: 8, background: "#111827", color: "white", border: "1px solid #374151" }}
          >
            <option value="">-- Выберите помещение --</option>
            {rooms.map(room => (
              <option key={room.id} value={room.name}>
                {room.name} ({room.price})
              </option>
            ))}
          </select>
        </div>

        {/* Выбор даты */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", marginBottom: 10, fontWeight: "bold" }}>
            Дата начала банкета:
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            min={minDate}
            required
            style={{ width: "100%", padding: 12, borderRadius: 8, background: "#111827", color: "white", border: "1px solid #374151" }}
          />
        </div>

        {/* Выбор способа оплаты */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", marginBottom: 10, fontWeight: "bold" }}>
            Способ оплаты:
          </label>
          <select
            name="payment"
            value={formData.payment}
            onChange={handleChange}
            required
            style={{ width: "100%", padding: 12, borderRadius: 8, background: "#111827", color: "white", border: "1px solid #374151" }}
          >
            <option value="">-- Выберите способ оплаты --</option>
            {payments.map(payment => (
              <option key={payment.id} value={payment.name}>
                {payment.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div style={{ color: "red", marginBottom: 20, padding: 10, background: "#450a0a", borderRadius: 8 }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            background: "#0EA5E9",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 16,
            cursor: "pointer"
          }}
        >
          {loading ? "Отправка..." : "Отправить заявку"}
        </button>
      </form>

      <div style={{ marginTop: 20, padding: 15, background: "#1f2937", borderRadius: 8 }}>
        <h3 style={{ marginBottom: 10 }}>Информация:</h3>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>После отправки заявки, администратор рассмотрит её</li>
          <li>Статус заявки можно отслеживать в личном кабинете</li>
          <li>При возникновении вопросов свяжитесь с администратором</li>
        </ul>
      </div>
    </div>
  );
}