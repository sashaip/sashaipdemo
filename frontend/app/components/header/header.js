import React from "react";
import s from "./header.module.css";
import { Container } from "../container/container";
import Link from "next/link";

export const Header = () => {
  return (
    <header className={s.header}>
      <Container>
        <div className={s.content}>
          <div className={s.logo}>Банкетам.Нет</div>
          
        </div>
      </Container>
    </header>
  );
};
