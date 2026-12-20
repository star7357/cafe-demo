// All order data goes through this file. It is saved in the browser,
// so every window of the same browser sees the same orders.
import { useSyncExternalStore } from 'react'

export type Status = 'New' | 'Preparing' | 'Ready' | 'Paid'
export type OrderItem = { name: string; price: number; quantity: number }
export type Order = {
  id: number
  customer: string
  items: OrderItem[]
  status: Status
  placedAt: number
}

type State = { orders: Order[]; nextId: number; resets: number }

const KEY = 'cafe-demo-orders'
const EMPTY: State = { orders: [], nextId: 1, resets: 0 }

let lastText: string | null = null
let lastState = EMPTY
const listeners = new Set<() => void>()

function read(): State {
  const text = localStorage.getItem(KEY)
  if (text !== lastText) {
    lastText = text
    try {
      lastState = text ? (JSON.parse(text) as State) : EMPTY
    } catch {
      lastState = EMPTY
    }
  }
  return lastState
}

function write(state: State) {
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // The browser sends "storage" when another window changes the data.
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export function useOrders() {
  return useSyncExternalStore(subscribe, read)
}

export function placeOrder(customer: string, items: OrderItem[]): number {
  const state = read()
  const id = state.nextId
  const order: Order = { id, customer, items, status: 'New', placedAt: Date.now() }
  write({ ...state, orders: [...state.orders, order], nextId: id + 1 })
  return id
}

// "from" stops an order skipping a step when two windows click at once.
function move(id: number, from: Status, to: Status) {
  const state = read()
  const orders = state.orders.map((order) =>
    order.id === id && order.status === from ? { ...order, status: to } : order,
  )
  write({ ...state, orders })
}

export const startPreparing = (id: number) => move(id, 'New', 'Preparing')
export const markAsReady = (id: number) => move(id, 'Preparing', 'Ready')
export const payOrder = (id: number) => move(id, 'Ready', 'Paid')

export function resetOrders() {
  write({ ...EMPTY, resets: read().resets + 1 })
}

export function totalOf(items: OrderItem[]) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

export function formatPrice(amount: number) {
  return `$${amount.toFixed(2)}`
}

export function formatTime(time: number) {
  return new Date(time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
