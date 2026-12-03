import { TransactionPanel } from '../components/BankPanels.jsx'

function formatCurrency(paise = 0) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(paise / 100)
}

function CustomerDashboard({ account, transactions }) {
  return (
    <>
      <section className="customer-balance-card">
        <div>
          <span className="balance-label">AVAILABLE BALANCE</span>
          <strong>{formatCurrency(account.balancePaise)}</strong>
          <span className="balance-account">Account number <b>{account.accountNumber}</b></span>
        </div>
        <div className="balance-mark" aria-hidden="true">₹</div>
        <div className="balance-footer"><span><i /> Account active</span><span>INR · Indian Rupee</span></div>
      </section>
      <section className="customer-meta-grid">
        <article><span>ACCOUNT HOLDER</span><strong>{account.name}</strong></article>
        <article><span>REGISTERED EMAIL</span><strong>{account.email}</strong></article>
        <article><span>ACCOUNT STATUS</span><strong className="status-active"><i /> Active</strong></article>
      </section>
      <TransactionPanel transactions={transactions} />
    </>
  )
}

export default CustomerDashboard
