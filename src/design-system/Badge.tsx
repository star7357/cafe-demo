type BadgeProps = {
  status: 'New' | 'Preparing' | 'Ready' | 'Paid'
}

export function Badge({ status }: BadgeProps) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>
}
