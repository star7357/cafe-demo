import { CreditCard } from 'lucide-react'
import { Badge, Button, Card } from '../design-system'
import { formatPrice, payOrder, totalOf, useOrders, type Status } from '../orders'

const steps: Status[] = ['New', 'Preparing', 'Ready', 'Paid']

const messages: Record<Status, { title: string; text: string }> = {
  New: { title: 'We got your order', text: 'We will start making it soon.' },
  Preparing: { title: 'We are making your order', text: 'You can pay when it is ready.' },
  Ready: { title: 'Your order is ready', text: 'Pay here, then pick it up at the counter.' },
  Paid: { title: 'Thank you', text: 'Enjoy your coffee.' },
}

export function PaymentPage({ orderId }: { orderId?: number }) {
  const { orders } = useOrders()
  // Without a number in the address, show the newest order that is not paid.
  const order = orderId
    ? orders.find(({ id }) => id === orderId)
    : (orders.findLast(({ status }) => status !== 'Paid') ?? orders.at(-1))

  if (!order) {
    return (
      <div className="checkout">
        <div>
          <h1>No order yet</h1>
          <p className="muted">Place an order first. Then you can pay here.</p>
        </div>
        <Button onClick={() => (window.location.hash = '/order')}>See the menu</Button>
      </div>
    )
  }

  function pay(id: number) {
    payOrder(id)
    // Keep showing this order after it is paid.
    window.location.hash = `/payment/${id}`
  }

  const total = formatPrice(totalOf(order.items))
  const current = steps.indexOf(order.status)

  return (
    <div className="checkout">
      <div>
        <h1>{messages[order.status].title}</h1>
        <p className="muted">{messages[order.status].text}</p>
      </div>
      <ol className="steps">
        {steps.map((step, index) => (
          <li
            key={step}
            className={index <= current ? 'done' : undefined}
            aria-current={index === current ? 'step' : undefined}
          >
            {step}
          </li>
        ))}
      </ol>
      <Card>
        <div className="row">
          <h2>
            #{order.id} {order.customer}
          </h2>
          <Badge status={order.status} />
        </div>
        <ul className="items">
          {order.items.map((item) => (
            <li key={item.name} className="row">
              <span>
                {item.quantity} × {item.name}
              </span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="row total">
          <span>Total</span>
          <span>{total}</span>
        </div>
        {order.status === 'Paid' ? (
          <Button kind="secondary" onClick={() => (window.location.hash = '/order')}>
            Order again
          </Button>
        ) : (
          <>
            <div className="pay-with">
              <CreditCard />
              <div>
                <p className="strong">Demo card •••• 0000</p>
                <p className="muted">No real payment</p>
              </div>
            </div>
            <Button onClick={() => pay(order.id)} disabled={order.status !== 'Ready'}>
              Pay {total}
            </Button>
          </>
        )}
      </Card>
    </div>
  )
}
