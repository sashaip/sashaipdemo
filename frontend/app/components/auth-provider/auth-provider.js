"use client";
import { useRouter } from "next/navigation";
import React from "react";
import { useEffect } from "react";
export const AuthProvider = ({ children }) => {
  const router = useRouter();
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    }

    if (token) {
      fetch("http://localhost:5000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.role !== "admin") {
            alert("У вас нет доступа к админ-панели");
            router.push("/lk");
          } else {
            router.push("/admin");
          }
        });
    }
  }, [router]);

  return <div>{children}</div>;
};
