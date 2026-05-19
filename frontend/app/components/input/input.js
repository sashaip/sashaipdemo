"use client";
import React from "react";
import s from "./input.module.css";

export const Input = ({
  placeholder,
  type,
  value,
  onChange,
  required,
  onInput,
  pattern,
}) => {
  return (
    <input
      pattern={pattern}
      onInput={onInput}
      className={s.input}
      placeholder={placeholder}
      type={type}
      value={value || ""}
      onChange={onChange}
      required={required}
    />
  );
};
