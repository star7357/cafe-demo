// All order data goes through this file.
// With Supabase settings (see .env.example), orders are saved in the Supabase
// database, so every phone and computer sees the same orders.
// Without them, orders are saved in this browser only, as before.
import { createClient } from '@supabase/supabase-js'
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

const EMPTY: State = { orders: [], nextId: 1, resets: 0 }
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
const supabase = url && key ? createClient(url, key) : null

export const savedOnline = supabase !== null

// ---------- Saved in the browser (no Supabase settings) ----------

const KEY = 'cafe-demo-orders'
let lastText: string | null = null
let lastState = EMPTY

function readLocal(): State {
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

function writeLocal(state: State) {
  localStorage.setItem(KEY, JSON.stringify(state))
  notify()
}

// ---------- Saved in Supabase ----------

type Row = { id: number; customer: string; items: OrderItem[]; status: Status; placed_at: string }

let online: State = EMPTY

async function load() {
  if (!supabase) return
  const [orders, demo] = await Promise.all([
    supabase.from('orders').select('*').order('id'),
    supabase.from('demo_state').select('resets').eq('id', 1).maybeSingle(),
  ])
  if (orders.error) console.error('Could not load orders', orders.error)
  if (demo.error) console.error('Could not load demo state', demo.error)
  const rows = (orders.data ?? []) as Row[]
  online = {
    orders: rows.map((row) => ({
      id: row.id,
      customer: row.customer,
      items: row.items,
      status: row.status,
      placedAt: Date.parse(row.placed_at),
    })),
    nextId: 0,
    resets: (demo.data?.resets as number | undefined) ?? 0,
  }
  notify()
}

// Load again whenever anyone, on any device, changes an order.
function reload() {
  return load()
}

if (supabase) {
  reload()
  supabase
    .channel('cafe-demo')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, reload)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'demo_state' }, reload)
    .subscribe()
}

// ---------- Used by the pages ----------

function read(): State {
  return supabase ? online : readLocal()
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

export async function placeOrder(customer: string, items: OrderItem[]): Promise<number> {
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .insert({ customer, items })
      .select('id')
      .single()
    if (error) throw error
    await reload()
    return data.id as number
  }
  const state = readLocal()
  const id = state.nextId
  const order: Order = { id, customer, items, status: 'New', placedAt: Date.now() }
  writeLocal({ ...state, orders: [...state.orders, order], nextId: id + 1 })
  return id
}

// "from" stops an order skipping a step when two windows click at once.
async function move(id: number, from: Status, to: Status) {
  if (supabase) {
    const { error } = await supabase.from('orders').update({ status: to }).eq('id', id).eq('status', from)
    if (error) console.error('Could not change the order', error)
    await reload()
    return
  }
  const state = readLocal()
  const orders = state.orders.map((order) =>
    order.id === id && order.status === from ? { ...order, status: to } : order,
  )
  writeLocal({ ...state, orders })
}

export const startPreparing = (id: number) => move(id, 'New', 'Preparing')
export const markAsReady = (id: number) => move(id, 'Preparing', 'Ready')
export const payOrder = (id: number) => move(id, 'Ready', 'Paid')

export async function resetOrders() {
  if (supabase) {
    const { error } = await supabase.rpc('reset_orders')
    if (error) console.error('Could not reset', error)
    await reload()
    return
  }
  writeLocal({ ...EMPTY, resets: readLocal().resets + 1 })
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
