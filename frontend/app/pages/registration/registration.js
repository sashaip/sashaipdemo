"use client";
import React, { useState } from "react";
import {Form} from '../../components/form/form'
import {Title} from '../../components/title/title'
import { useRouter } from "next/navigation";

export default function Registration() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    login: "",
    password: "",
    fio: "",
    phone: "",
    email: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        alert("Регистрация успешна!");
        router.push("/lk");  // <-- ПЕРЕНАПРАВЛЯЕМ В ЛИЧНЫЙ КАБИНЕТ
      } else {
        setError(data.error || "Ошибка регистрации");
      }
    } catch (err) {
      setError("Сервер не запущен");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      width: "100%"
    }}>
      <Form 
        type="register"
        onSubmit={handleSubmit}
        formData={formData}
        setFormData={setFormData}
        onChange={handleChange}
        error={error}
        loading={loading}
      >
        <Title>Регистрация</Title>
      </Form>
    </div>
  );
}