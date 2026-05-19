"use client";
import React from "react";
import s from "./form.module.css";
import { Input } from "../input/input";
import Link from "next/link";

export const Form = ({ type, children, onSubmit, formData, setFormData, onChange, error, loading }) => {

 
  return (
    <form onSubmit={onSubmit} className={s.form}>
      {children}
      <div className={s.form_inputs}>
        {/* Для регистрации показываем все поля, для авторизации - только логин и пароль */}
        {type === 'register' && (
          <>
            <Input 
              placeholder="Логин" 
              type="text"
              name="login"
              value={formData?.login || ""}
              onChange={(e) => onChange && onChange("login", e.target.value)}
              required 
            />
            <Input 
              placeholder="Пароль" 
              type="password"
              name="password"
              value={formData?.password || ""}
              onChange={(e) => onChange && onChange("password", e.target.value)}
              required
            />
            <Input 
              placeholder="ФИО" 
              type="text"
              name="fio"
              value={formData?.fio || ""}
              onChange={(e) => onChange && onChange("fio", e.target.value)}
              required
            />
            <Input 
              placeholder="Номер телефона" 
              type="number" 
              name="phone"
              value={formData?.phone || ""}
              onChange={(e) => onChange && onChange("phone", e.target.value)}
              required
            />
            <Input 
              placeholder="E-mail" 
              type="email"
              name="email"
              value={formData?.email || ""}
              onChange={(e) => onChange && onChange("email", e.target.value)}
              required
            />
          </>
        )}
        
        {/* Для авторизации только логин и пароль */}
        {type === 'auth' && (
          <>
            <Input 
              placeholder="Логин" 
              type="text"
              name="login"
              value={formData?.login || ""}
              onChange={(e) => onChange && onChange("login", e.target.value)}
              required
            />
            <Input 
              placeholder="Пароль" 
              type="password"
              name="password"
              value={formData?.password || ""}
              onChange={(e) => onChange && onChange("password", e.target.value)}
              required
            />
          </>
        )}
      </div>
      {type === 'auth' && <Link href={'/registration'} className={s.register_link}>Нет аккаунта? Зарегистрируйтесь</Link>}
      {type === 'register' && <Link href={'/login'} className={s.register_link}>Уже есть аккаунт? Войти</Link>}
      
      {error && <div style={{color: "red", marginBottom: "10px", textAlign: "center"}}>{error}</div>}
      
      <button type="submit" className={s.button} disabled={loading}>
        {loading ? "Загрузка..." : (type === 'auth' ? "Войти" : "Зарегистрироваться")}
      </button>
    </form>
  );
};