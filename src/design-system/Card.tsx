import type { ReactNode } from 'react'

type CardProps = {
  children: ReactNode
  // A photo across the top of the card.
  image?: string
}

export function Card({ children, image }: CardProps) {
  return (
    <div className="card">
      {image && <img className="card-image" src={image} alt="" />}
      <div className="card-content">{children}</div>
    </div>
  )
}
