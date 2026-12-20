import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
}

export function Input({ label, ...rest }: InputProps) {
  return (
    <label className="input">
      {label}
      <input type="text" {...rest} />
    </label>
  )
}
