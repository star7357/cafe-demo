import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: 'primary' | 'secondary'
  // A small square button that holds only an icon. Give it an aria-label.
  icon?: boolean
}

export function Button({ kind = 'primary', icon = false, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`button button-${kind}${icon ? ' button-icon' : ''}`}
      {...rest}
    />
  )
}
