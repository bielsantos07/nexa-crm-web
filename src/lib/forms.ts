import type { FormEvent } from 'react'

export function submitForm<T>(callback: (data: FormData) => T) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    return callback(new FormData(event.currentTarget))
  }
}

export function textValue(data: FormData, key: string) {
  return String(data.get(key) ?? '')
}
