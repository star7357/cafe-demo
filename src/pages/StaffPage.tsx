import { Badge, Button, Card } from '../design-system'
import { formatTime, markAsReady, startPreparing, useOrders, type Order } from '../orders'

const columns = ['New', 'Preparing', 'Ready'] as const

export function StaffPage() {
  const { orders } = useOrders()
  const paid = orders.filter((order) => order.status === 'Paid')

  return (
    <>
      <div>
        <h1>Orders</h1>
        <p className="muted">New orders show up here right away.</p>
      </div>
      <div className="board">
        {columns.map((status) => {
          const list = orders.filter((order) => order.status === status)
          return (
            <section key={status} className="column">
              <div className="row">
                <Badge status={status} />
                <span className="muted">{list.length}</span>
              </div>
              {list.length === 0 && <p className="empty">No orders</p>}
              {list.map((order) => (
                <Ticket key={order.id} order={order} />
              ))}
            </section>
          )
        })}
      </div>

      {paid.length > 0 && (
        <Card>
          <h2>Finished today</h2>
          <ul className="items">
            {paid.map((order) => (
              <li key={order.id} className="row">
                <span className="strong">
                  #{order.id} {order.customer}
                </span>
                <span className="muted grow">
                  {order.items.map((item) => `${item.quantity} ${item.name}`).join(', ')}
                </span>
                <Badge status="Paid" />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}

function Ticket({ order }: { order: Order }) {
  return (
    <Card>
      <div className="row">
        <h3>
          #{order.id} {order.customer}
        </h3>
        <span className="muted">{formatTime(order.placedAt)}</span>
      </div>
      <ul className="items">
        {order.items.map((item) => (
          <li key={item.name}>
            <span className="strong">{item.quantity} ×</span> {item.name}
          </li>
        ))}
      </ul>
      {order.status === 'New' && (
        <Button onClick={() => startPreparing(order.id)}>Start preparing</Button>
      )}
      {order.status === 'Preparing' && (
        <Button onClick={() => markAsReady(order.id)}>Mark as ready</Button>
      )}
      {order.status === 'Ready' && <p className="muted">Waiting for payment</p>}
    </Card>
  )
}
