"use client";
import {Form} from '../../components/form/form'
import {Title} from '../../components/title/title'
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import s from './loginPage.module.css';

export const LoginPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    login: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    console.log("Вход:", formData);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        alert("Вход выполнен");
        
        // ТУТ ГЛАВНОЕ ИЗМЕНЕНИЕ - проверяем роль
        if (data.user?.role === "admin" || formData.login === "Admin26") {
          router.push("/admin");  // Админ → в админку
        } else {
          router.push("/lk");      // Пользователь → в ЛК
        }
      } else {
        setError(data.error || "Ошибка входа");
      }
    } catch (err) {
      setError("Сервер не запущен");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.login}>
      <Form
        type={'auth'}
        onSubmit={handleSubmit}
        formData={formData}
        onChange={handleChange}
        error={error}
        loading={loading}
      >
        <Title>Авторизация</Title>
      </Form>
    </div>
  );
};