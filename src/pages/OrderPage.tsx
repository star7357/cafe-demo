import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Input } from '../design-system'
import { menu } from '../menu'
import { formatPrice, placeOrder, totalOf, type OrderItem } from '../orders'

export function OrderPage() {
  const [items, setItems] = useState<OrderItem[]>([])
  const [customer, setCustomer] = useState('')

  function change(name: string, price: number, by: number) {
    const found = items.some((item) => item.name === name)
    const next = found
      ? items.map((item) => (item.name === name ? { ...item, quantity: item.quantity + by } : item))
      : [...items, { name, price, quantity: by }]
    setItems(next.filter((item) => item.quantity > 0))
  }

  async function submit() {
    const id = await placeOrder(customer.trim(), items)
    window.location.hash = `/payment/${id}`
  }

  return (
    <>
      <div>
        <h1>Coffee</h1>
        <p className="muted">Order here. Pay when your drinks are ready.</p>
      </div>
      <div className="order-layout">
        <div className="menu">
          {menu.map(({ name, about, price, image }) => (
            <Card key={name} image={image}>
              <div>
                <h2>{name}</h2>
                <p className="muted">{about}</p>
              </div>
              <div className="row">
                <span className="strong">{formatPrice(price)}</span>
                <Button kind="secondary" onClick={() => change(name, price, 1)} aria-label={`Add ${name}`}>
                  <Plus /> Add
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="cart">
          <Card>
            <h2>Your order</h2>
            {items.length === 0 ? (
              <p className="empty">Add a drink to start.</p>
            ) : (
              <ul className="items">
                {items.map(({ name, price, quantity }) => (
                  <li key={name} className="row">
                    <div className="grow">
                      <p className="strong">{name}</p>
                      <p className="muted">{formatPrice(price * quantity)}</p>
                    </div>
                    <div className="quantity">
                      <Button kind="secondary" icon onClick={() => change(name, price, -1)} aria-label={`Remove one ${name}`}>
                        <Minus />
                      </Button>
                      <span>{quantity}</span>
                      <Button kind="secondary" icon onClick={() => change(name, price, 1)} aria-label={`Add one more ${name}`}>
                        <Plus />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Input
              label="Name for the order"
              placeholder="Mia"
              value={customer}
              onChange={(event) => setCustomer(event.target.value)}
            />
            <div className="row total">
              <span>Total</span>
              <span>{formatPrice(totalOf(items))}</span>
            </div>
            <Button onClick={submit} disabled={items.length === 0 || customer.trim() === ''}>
              Place order
            </Button>
          </Card>
        </div>
      </div>
    </>
  )
}
