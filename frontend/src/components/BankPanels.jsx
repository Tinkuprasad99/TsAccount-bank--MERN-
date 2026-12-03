function formatCurrency(paise = 0) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(paise / 100)
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function TransactionRows({ transactions, admin = false }) {
  if (!transactions.length) {
    return <div className="bank-empty">No transactions yet. Your account activity will appear here.</div>
  }

  return (
    <div className="bank-table-wrap">
      <table className="bank-table">
        <thead>
          <tr>
            <th>Transaction</th>
            {admin && <th>Customer</th>}
            <th>Date</th>
            <th>Amount</th>
            <th>Balance after</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction._id}>
              <td>
                <span className={`transaction-type ${transaction.type}`}>
                  {transaction.type === 'deposit' ? '↓' : '↑'}
                </span>
                <span className="transaction-title">
                  <strong>{transaction.type === 'deposit' ? 'Money added' : 'Debit'}</strong>
                  <small>{transaction.description || 'Account transaction'}</small>
                </span>
              </td>
              {admin && (
                <td>
                  <span className="table-primary">{transaction.userId?.name || 'Closed account'}</span>
                  <span className="table-secondary">{transaction.userId?.accountNumber || '—'}</span>
                </td>
              )}
              <td className="table-secondary">{formatDate(transaction.createdAt)}</td>
              <td className={`amount-cell ${transaction.type}`}>
                {transaction.type === 'deposit' ? '+' : '−'}{formatCurrency(transaction.amountPaise)}
              </td>
              <td className="table-primary">{formatCurrency(transaction.balanceAfterPaise)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function TransactionPanel({ transactions, admin = false }) {
  return (
    <section className="bank-panel transactions-panel">
      <div className="panel-heading">
        <div><h2>{admin ? 'Recent transactions' : 'Account activity'}</h2><p>{admin ? 'Latest recorded activity across customer accounts.' : 'A record of deposits and debits on your account.'}</p></div>
        {admin && <span className="record-count">Latest {Math.min(transactions.length, 50)} records</span>}
      </div>
      <TransactionRows transactions={transactions} admin={admin} />
    </section>
  )
}

export function CustomerList({
  customers,
  onCreate,
  onEdit,
  onDetails,
  onTransact,
  onClose,
  onReopen,
  onSetApproval,
  busy,
  compact = false,
  showManager = false,
}) {
  return (
    <section className="bank-panel customer-panel">
      <div className="panel-heading">
        <div><h2>Customer accounts</h2><p>{compact ? 'A quick view of your latest customer accounts.' : 'Create and manage customer banking accounts.'}</p></div>
        <button className="button-primary" type="button" onClick={onCreate}>＋ <span>New account</span></button>
      </div>
      {!customers.length ? (
        <div className="bank-empty">No customer accounts yet. Create the first account to get started.</div>
      ) : (
        <div className="bank-table-wrap">
          <table className="bank-table customer-table">
            <thead><tr><th>Customer</th>{showManager && <th>Manager ID</th>}<th>Account number</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {customers.map((customer) => {
                const approvalStatus = customer.approvalStatus || 'approved'
                const status = approvalStatus === 'approved'
                  ? customer.active ? 'open' : 'closed'
                  : approvalStatus
                const statusText = approvalStatus === 'approved'
                  ? customer.active ? 'Active' : 'Closed'
                  : approvalStatus.charAt(0).toUpperCase() + approvalStatus.slice(1)

                return (
                  <tr key={customer._id}>
                    <td><span className="customer-name-cell"><i>{customer.name.charAt(0).toUpperCase()}</i><span><strong>{customer.name}</strong><small>{customer.email}{customer.phone ? ` · ${customer.phone}` : ''}</small></span></span></td>
                    {showManager && (
                      <td>
                        <span className="table-primary">{customer.managerId?.name || 'Unassigned'}</span>
                        <span className="table-secondary">{customer.managerId?._id || customer.managerId || '—'}</span>
                      </td>
                    )}
                    <td className="table-secondary">{customer.accountNumber}</td>
                    <td className="table-primary">{formatCurrency(customer.balancePaise)}</td>
                    <td><span className={`account-status ${status}`}><i />{statusText}</span></td>
                    <td>
                      <div className="row-actions">
                        <button type="button" title="View account details and history" aria-label={`View details for ${customer.name}`} disabled={busy} onClick={() => onDetails(customer)}>ⓘ</button>
                        <button type="button" title="Edit customer profile" aria-label={`Edit ${customer.name}`} disabled={busy} onClick={() => onEdit(customer)}>✎</button>
                        {onSetApproval && approvalStatus !== 'approved' && (
                          <button type="button" title="Approve account" aria-label={`Approve ${customer.name}`} disabled={busy} onClick={() => onSetApproval(customer, 'approved')}>✓</button>
                        )}
                        {onSetApproval && approvalStatus === 'pending' && (
                          <button type="button" title="Reject account" aria-label={`Reject ${customer.name}`} disabled={busy} onClick={() => onSetApproval(customer, 'rejected')}>×</button>
                        )}
                        {approvalStatus === 'approved' && customer.active && (
                          <>
                            <button type="button" title="Add money" aria-label={`Add money to ${customer.name}`} disabled={busy} onClick={() => onTransact(customer, 'deposit')}>Deposit</button>
                            <button type="button" title="Debit account" aria-label={`Debit ${customer.name}`} disabled={busy} onClick={() => onTransact(customer, 'withdrawal')}>Withdraw</button>
                            <button type="button" title="Remove account and retain its history" aria-label={`Remove ${customer.name}'s account`} disabled={busy} onClick={() => onClose(customer)}>X</button>
                          </>
                        )}
                        {approvalStatus === 'approved' && !customer.active && (
                          <button type="button" title="Reopen account" aria-label={`Reopen ${customer.name}'s account`} disabled={busy} onClick={() => onReopen(customer)}>↻</button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
