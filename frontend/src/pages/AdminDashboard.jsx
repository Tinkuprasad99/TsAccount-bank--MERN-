import { CustomerList, TransactionPanel } from '../components/BankPanels.jsx'
import ManagerManagement from './ManagerManagement.jsx'

function formatCurrency(paise = 0) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(paise / 100)
}

function AdminDashboard({
  activeView,
  customers,
  transactions,
  totalBalance,
  onCreate,
  onEdit,
  onDetails,
  onTransact,
  onClose,
  onReopen,
  onSetApproval,
  managers = [],
  onSetManagerApproval,
  onEditManager,
  onSetManagerActive,
  isManager = false,
  busy,
}) {
  if (activeView === 'managers') {
    return (
      <ManagerManagement
        managers={managers}
        customers={customers}
        busy={busy}
        onSetApproval={onSetManagerApproval}
        onEdit={onEditManager}
        onSetActive={onSetManagerActive}
      />
    )
  }

  if (activeView === 'customers') {
    return (
      <CustomerList
        customers={customers}
        onCreate={onCreate}
        onEdit={onEdit}
        onDetails={onDetails}
        onTransact={onTransact}
        onClose={onClose}
        onReopen={onReopen}
        onSetApproval={onSetApproval}
        showManager={!isManager}
        busy={busy}
      />
    )
  }

  if (activeView === 'transactions') {
    return <TransactionPanel transactions={transactions} admin />
  }

  return (
    <>
      <section className={`summary-grid${isManager ? '' : ' admin-summary-grid'}`}>
        <article className="summary-card"><span>Customer accounts</span><strong>{customers.length}</strong><small>Registered in this Banking services</small><i className="summary-icon violet">♙</i></article>
        <article className="summary-card"><span>Active accounts</span><strong>{customers.filter((customer) => customer.active && (customer.approvalStatus || 'approved') === 'approved').length}</strong><small>Approved and currently open</small><i className="summary-icon green">✓</i></article>
        <article className="summary-card"><span>Total deposits held</span><strong>{formatCurrency(totalBalance)}</strong><small>Across active and closed accounts</small><i className="summary-icon gold">₹</i></article>
        {!isManager && <article className="summary-card"><span>Manager accounts</span><strong>{managers.length}</strong><small>Signup requests included</small><i className="summary-icon violet">♙</i></article>}
      </section>
      <CustomerList
        customers={customers.slice(0, 5)}
        onCreate={onCreate}
        onEdit={onEdit}
        onDetails={onDetails}
        onTransact={onTransact}
        onClose={onClose}
        onReopen={onReopen}
        onSetApproval={onSetApproval}
        busy={busy}
        compact
        showManager={!isManager}
      />
      <TransactionPanel transactions={transactions.slice(0, 5)} admin />
    </>
  )
}

export default AdminDashboard
