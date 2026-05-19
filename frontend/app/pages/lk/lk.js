"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import styles from "./lk.module.css"
export const Profile = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  // Изображения для слайдера
  const slides = [
    {
      id: 1,
      image: "/images/зал1.jpg",
      title: "Банкетный зал",
      description: "Просторный зал для больших торжеств до 200 гостей"
    },
    {
      id: 2,
      image: "/images/зал2.jpg",
      title: "Ресторан",
      description: "Уютный ресторан с изысканной кухней"
    },
    {
      id: 3,
      image: "/images/зал3.jpg",
      title: "Летняя веранда",
      description: "Прекрасное место для летних мероприятий"
    },
    {
      id: 4,
      image: "/images/зал4.jpg",
      title: "Закрытая веранда",
      description: "Теплая веранда для праздников в любое время года"
    }
  ];

  const hasReviewForOrder = (orderId) => {
    return reviews.some(review => review.orderId === orderId);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetch("http://localhost:5000/api/auth/me", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        console.log("router:",router)
        if (data.role == "admin"){
            router.push("/admin");

        }
        if (data.error) {
          localStorage.removeItem("token");
          router.push("/login");
        } else {
          setUser(data);
        }
      })
      .catch(err => console.error("Ошибка:", err));

    fetch("http://localhost:5000/api/orders", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(err => console.error("Ошибка загрузки заявок:", err));

    fetch("http://localhost:5000/api/reviews", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setReviews(data))
      .catch(err => console.error("Ошибка загрузки отзывов:", err))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    
    try {
      const response = await fetch("http://localhost:5000/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          text: reviewText,
          rating: reviewRating,
          orderId: showReviewModal.orderId
        })
      });
      
      const data = await response.json();
      if (response.ok) {
        setReviews([data.review, ...reviews]);
        setReviewText("");
        setReviewRating(5);
        setShowReviewModal(null);
        alert("Отзыв оставлен!");
      } else {
        alert(data.error || "Ошибка");
      }
    } catch (err) {
      alert("Ошибка отправки отзыва");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const getStatusText = (status) => {
    switch(status) {
      case "new": return "Новая";
      case "assigned": return "Банкет назначен";
      case "completed": return "Банкет завершен";
      default: return status;
    }
  };

  const getStatusClass = (status) => {
    switch(status) {
      case "new": return styles.statusNew;
      case "assigned": return styles.statusAssigned;
      case "completed": return styles.statusCompleted;
      default: return styles.statusDefault;
    }
  };

  if (loading) return <div className={styles.loading}>Загрузка...</div>;
  if (!user) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Личный кабинет</h1>
        <div>
          <Link href="/new-order" className={styles.newOrderLink}>
            + Новая заявка
          </Link>
          <button onClick={handleLogout} className={styles.logoutButton}>
            Выйти
          </button>
        </div>
      </div>

      {/* Слайдер Swiper */}
      <div className={styles.sliderContainer}>
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          spaceBetween={0}
          slidesPerView={1}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          loop={true}
          className={styles.swiper}
        >
          {slides.map((slide) => (
            <SwiperSlide key={slide.id}>
              <div className={styles.slideWrapper}>
                <img
                  src={slide.image}
                  alt={slide.title}
                  className={styles.slideImage}
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/1200x400?text=Банкет";
                  }}
                />
                <div className={styles.slideOverlay}>
                  <h2 className={styles.slideTitle}>{slide.title}</h2>
                  <p className={styles.slideDescription}>{slide.description}</p>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div className={styles.infoBlock}>
        <h2>Информация о клиенте</h2>
        <p><strong>Логин:</strong> {user.login}</p>
        <p><strong>ФИО:</strong> {user.fio}</p>
        <p><strong>Телефон:</strong> {user.phone}</p>
        <p><strong>Email:</strong> {user.email}</p>
      </div>

      <div className={styles.infoBlock}>
        <h2>История заявок</h2>
        {orders.length === 0 ? (
          <p>У вас пока нет заявок</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.tableHeader}>Помещение</th>
                <th className={styles.tableHeader}>Дата</th>
                <th className={styles.tableHeader}>Способ оплаты</th>
                <th className={styles.tableHeader}>Статус</th>
                <th className={styles.tableHeader}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const hasReview = hasReviewForOrder(order.id);
                const isCompleted = order.status === "completed";
                return (
                  <tr key={order.id}>
                    <td className={styles.tableCell}>{order.room}</td>
                    <td className={styles.tableCell}>{order.date}</td>
                    <td className={styles.tableCell}>{order.payment}</td>
                    <td className={styles.tableCell}>
                      <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </td>
                    <td className={styles.tableCell}>
                      {isCompleted && !hasReview && (
                        <button
                          onClick={() => setShowReviewModal({ orderId: order.id, orderRoom: order.room })}
                          className={styles.reviewButton}
                        >
                          📝 Оставить отзыв
                        </button>
                      )}
                      {isCompleted && hasReview && (
                        <span className={styles.reviewDone}>✓ Отзыв оставлен</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {showReviewModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Отзыв на банкет</h3>
            <p className={styles.modalSubtext}>
              Заявка: {showReviewModal.orderRoom}
            </p>
            
            <form onSubmit={handleSubmitReview}>
              <div className={styles.ratingBlock}>
                <label>Оценка: </label>
                <select 
                  value={reviewRating} 
                  onChange={(e) => setReviewRating(Number(e.target.value))} 
                  className={styles.ratingSelect}
                >
                  {[5,4,3,2,1].map(r => (
                    <option key={r} value={r}>{r} звезд{r === 1 ? "а" : "ы"}</option>
                  ))}
                </select>
              </div>
              
              <textarea
                placeholder="Расскажите о вашем опыте..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                required
                rows={4}
                className={styles.reviewTextarea}
              />
              
              <div className={styles.modalButtons}>
                <button type="submit" className={styles.submitButton}>
                  Отправить
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReviewModal(null);
                    setReviewText("");
                    setReviewRating(5);
                  }}
                  className={styles.cancelButton}
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className={styles.reviewsBlock}>
        <h2>Мои отзывы</h2>
        {reviews.length === 0 ? (
          <p>У вас пока нет отзывов</p>
        ) : (
          reviews.map(review => {
            const order = orders.find(o => o.id === review.orderId);
            return (
              <div key={review.id} className={styles.reviewCard}>
                <div className={styles.reviewRating}>
                  <strong>Оценка:</strong> {"⭐".repeat(review.rating)} ({review.rating})
                </div>
                <p><strong>Заявка:</strong> {order?.room || "Неизвестно"} ({order?.date || ""})</p>
                <p>{review.text}</p>
                <small className={styles.reviewDate}>{new Date(review.createdAt).toLocaleDateString()}</small>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};