import React from 'react'
import s from "./title.module.css"

export const Title = ({children}) => {
  return (
    <h1 className={s.title}>{children}</h1>
  )
}
