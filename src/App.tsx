import { useSyncExternalStore } from 'react'
import { Button } from './design-system'
import { resetOrders, useOrders } from './orders'
import { OrderPage } from './pages/OrderPage'
import { PaymentPage } from './pages/PaymentPage'
import { StaffPage } from './pages/StaffPage'
import './pages/pages.css'

const links = [
  { page: 'order', label: 'Order' },
  { page: 'staff', label: 'Staff' },
  { page: 'payment', label: 'Payment' },
]

function subscribeToAddress(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export function App() {
  const address = useSyncExternalStore(subscribeToAddress, () => window.location.hash)
  const { resets } = useOrders()
  const [, name, id] = address.split('/')
  const page = links.some((link) => link.page === name) ? name : 'order'

  return (
    <>
      <header className="top-bar">
        <div>
          <strong>Cafe Demo</strong>
          <nav className="tabs">
            {links.map((link) => (
              <a
                key={link.page}
                href={`#/${link.page}`}
                aria-current={link.page === page ? 'page' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <Button kind="secondary" onClick={resetOrders}>
            Reset
          </Button>
        </div>
      </header>
      {/* The key changes on reset, so half-filled forms are cleared too. */}
      <main className="page" key={resets}>
        {page === 'order' && <OrderPage />}
        {page === 'staff' && <StaffPage />}
        {page === 'payment' && <PaymentPage orderId={id ? Number(id) : undefined} />}
      </main>
    </>
  )
}
