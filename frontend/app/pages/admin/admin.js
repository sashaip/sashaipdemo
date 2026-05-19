"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./admin.module.css";

export const AdminPanel = () => {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Проверяем, что это админ, и загружаем заявки
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Проверяем роль пользователя
    fetch("http://localhost:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.role !== "admin") {
          alert("У вас нет доступа к админ-панели");
          router.push("/lk");
        }
      });

    loadOrders();
  }, [router]);

  const loadOrders = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error("Ошибка:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      if (response.ok) {
        alert("Статус обновлен!");
        loadOrders();
      } else {
        alert("Ошибка обновления");
      }
    } catch (err) {
      alert("Ошибка сервера");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  // Фильтрация
  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  // Пагинация
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const getStatusText = (status) => {
    switch (status) {
      case "new":
        return "Новая";
      case "assigned":
        return "Банкет назначен";
      case "completed":
        return "Банкет завершен";
      default:
        return status;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "new":
        return styles.statusNew;
      case "assigned":
        return styles.statusAssigned;
      case "completed":
        return styles.statusCompleted;
      default:
        return styles.statusDefault;
    }
  };

  const getStatusRu = (status) => {
    switch (status) {
      case "new":
        return "Новая";
      case "assigned":
        return "Назначен";
      case "completed":
        return "Завершен";
      default:
        return status;
    }
  };

  if (loading) return <div className={styles.loading}>Загрузка...</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Панель администратора</h1>
        <div>
          <button onClick={handleLogout} className={styles.logoutButton}>
            Выйти
          </button>
        </div>
      </div>

      {/* Статистика */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <h3>Всего заявок</h3>
          <p className={styles.statNumber}>{orders.length}</p>
        </div>
        <div className={`${styles.statCard} ${styles.statCardYellow}`}>
          <h3>Новые</h3>
          <p className={styles.statNumber}>
            {orders.filter((o) => o.status === "new").length}
          </p>
        </div>
        <div className={`${styles.statCard} ${styles.statCardGreen}`}>
          <h3>Назначенные</h3>
          <p className={styles.statNumber}>
            {orders.filter((o) => o.status === "assigned").length}
          </p>
        </div>
        <div className={`${styles.statCard} ${styles.statCardGray}`}>
          <h3>Завершенные</h3>
          <p className={styles.statNumber}>
            {orders.filter((o) => o.status === "completed").length}
          </p>
        </div>
      </div>

      {/* Фильтры */}
      <div className={styles.filters}>
        <button
          onClick={() => {
            setFilter("all");
            setCurrentPage(1);
          }}
          className={`${styles.filterButton} ${filter === "all" ? styles.filterButtonActive : ""}`}
        >
          Все ({orders.length})
        </button>
        <button
          onClick={() => {
            setFilter("new");
            setCurrentPage(1);
          }}
          className={`${styles.filterButton} ${filter === "new" ? styles.filterButtonActive : ""}`}
        >
          Новые ({orders.filter((o) => o.status === "new").length})
        </button>
        <button
          onClick={() => {
            setFilter("assigned");
            setCurrentPage(1);
          }}
          className={`${styles.filterButton} ${filter === "assigned" ? styles.filterButtonActive : ""}`}
        >
          Назначенные ({orders.filter((o) => o.status === "assigned").length})
        </button>
        <button
          onClick={() => {
            setFilter("completed");
            setCurrentPage(1);
          }}
          className={`${styles.filterButton} ${filter === "completed" ? styles.filterButtonActive : ""}`}
        >
          Завершенные ({orders.filter((o) => o.status === "completed").length})
        </button>
      </div>

      {/* Таблица заявок */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr className={styles.tableHeader}>
              <th className={styles.tableCell}>ID</th>
              <th className={styles.tableCell}>Пользователь</th>
              <th className={styles.tableCell}>Помещение</th>
              <th className={styles.tableCell}>Дата</th>
              <th className={styles.tableCell}>Оплата</th>
              <th className={styles.tableCell}>Статус</th>
              <th className={styles.tableCell}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.map((order) => (
              <tr key={order.id} className={styles.tableRow}>
                <td className={styles.tableCell}>#{order.id.slice(-6)}</td>
                <td className={styles.tableCell}>
                  <strong>
                    {order.userLogin || order.userFio || "Пользователь"}
                  </strong>
                  <br />
                  <small>{order.userFio || ""}</small>
                </td>
                <td className={styles.tableCell}>{order.room}</td>
                <td className={styles.tableCell}>{order.date}</td>
                <td className={styles.tableCell}>{order.payment}</td>
                <td className={styles.tableCell}>
                  <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </td>
                <td className={styles.tableCell}>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className={styles.statusSelect}
                  >
                    <option value="new">Новая</option>
                    <option value="assigned">Банкет назначен</option>
                    <option value="completed">Банкет завершен</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Пагинация */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={styles.paginationButton}
          >
            ← Назад
          </button>
          <span className={styles.paginationInfo}>
            Страница {currentPage} из {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className={styles.paginationButton}
          >
            Вперед →
          </button>
        </div>
      )}
    </div>
  );
};