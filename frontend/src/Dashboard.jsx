import { useCallback, useEffect, useMemo, useState } from 'react'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminSignupPage from './pages/AdminSignupPage.jsx'
import { TransactionRows } from './components/BankPanels.jsx'
import { dashboardPathForView, viewForPath } from './routes.js'
import './Dashboard.css'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

async function request(path, token, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'The request could not be completed.')
  return data
}

function viewForUserPath(role, path) {
  const view = viewForPath(path)
  if (role === 'admin') return view
  if (role === 'manager' && ['customers', 'transactions'].includes(view)) return view
  return 'overview'
}

function CustomerForm({ mode, customer, busy, onCancel, onSubmit }) {
  const [name, setName] = useState(customer?.name || '')
  const [email, setEmail] = useState(customer?.email || '')
  const [phone, setPhone] = useState(customer?.phone || '')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const isTransaction = mode === 'deposit' || mode === 'withdrawal'

  function submit(event) {
    event.preventDefault()
    if (isTransaction) {
      onSubmit({ amount, description, type: mode })
    } else if (mode === 'create') {
      onSubmit({ name, email, phone })
    } else {
      onSubmit({ name, email, phone })
    }
  }

  const heading = {
    create: 'Create a new account',
    edit: 'Edit customer details',
    deposit: 'Add money',
    withdrawal: 'Debit account',
  }[mode]

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel()
    }}>
      <section className="bank-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="bank-kicker">ACCOUNT MANAGEMENT</span>
            <h2 id="modal-title">{heading}</h2>
            {customer && <p>{customer.name} · Account {customer.accountNumber}</p>}
          </div>
          <button className="icon-button" type="button" onClick={onCancel} aria-label="Close dialog">×</button>
        </div>
        <form className="bank-form" onSubmit={submit}>
          {isTransaction ? (
            <>
              <label className="bank-field">
                <span>Amount (INR)</span>
                <input
                  type="number"
                  min="0.01"
                  max="1000000000"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0.00"
                  required
                />
              </label>
              <label className="bank-field">
                <span>Note <small>(optional)</small></span>
                <input
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={160}
                  placeholder={mode === 'deposit' ? 'Cash deposit' : 'Cash withdrawal'}
                />
              </label>
              {mode === 'withdrawal' && (
                <p className="form-helper">A debit cannot exceed the available account balance.</p>
              )}
            </>
          ) : (
            <>
              <label className="bank-field">
                <span>Customer name</span>
                <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
              </label>
              <label className="bank-field">
                <span>Email address</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </label>
              <label className="bank-field">
                <span>Phone number <small>(optional; use international format for SMS)</small></span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+919876543210"
                />
              </label>
            </>
          )}
          <div className="modal-actions">
            <button type="button" className="button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
            <button type="submit" className="button-primary" disabled={busy}>
              {busy ? 'Saving…' : isTransaction ? 'Confirm transaction' : mode === 'create' ? 'Create account' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function ManagerForm({ manager, busy, onCancel, onSubmit }) {
  const [name, setName] = useState(manager.name)
  const [email, setEmail] = useState(manager.email)
  const [phone, setPhone] = useState(manager.phone || '')

  function submit(event) {
    event.preventDefault()
    onSubmit({ name, email, phone })
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel()
    }}>
      <section className="bank-modal" role="dialog" aria-modal="true" aria-labelledby="manager-modal-title">
        <div className="modal-heading">
          <div>
            <span className="bank-kicker">MANAGER MANAGEMENT</span>
            <h2 id="manager-modal-title">Edit manager details</h2>
            <p>Manager ID {manager._id}</p>
          </div>
          <button className="icon-button" type="button" onClick={onCancel} aria-label="Close dialog">×</button>
        </div>
        <form className="bank-form" onSubmit={submit}>
          <label className="bank-field">
            <span>Manager name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
          </label>
          <label className="bank-field">
            <span>Email address</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="bank-field">
            <span>Phone number <small>(optional; use international format for SMS)</small></span>
            <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+919876543210" />
          </label>
          <div className="modal-actions">
            <button type="button" className="button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
            <button type="submit" className="button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save manager'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

function CustomerDetailDialog({ customer, token, apiPrefix, onClose, onEdit }) {
  const [detail, setDetail] = useState(null)
  const [message, setMessage] = useState(`Hello ${customer.name},\n\nThis is a message from TsAccount.`)
  const [subject, setSubject] = useState('Message from TsAccount')
  const [loadingDetail, setLoadingDetail] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    request(`${apiPrefix}/customers/${customer._id}`, token)
      .then((data) => {
        if (active) setDetail(data)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message)
      })
      .finally(() => {
        if (active) setLoadingDetail(false)
      })

    return () => { active = false }
  }, [apiPrefix, customer._id, token])

  const account = detail?.customer || customer
  const transactions = detail?.transactions || []
  const messageBody = encodeURIComponent(message)
  const encodedEmail = account.email.split('@').map(encodeURIComponent).join('@')
  const emailDraft = `mailto:${encodedEmail}?subject=${encodeURIComponent(subject)}&body=${messageBody}`
  const status = account.approvalStatus || 'approved'
  const statusLabel = status === 'approved'
    ? account.active ? 'Active' : 'Closed'
    : status.charAt(0).toUpperCase() + status.slice(1)
  const statusClass = status === 'approved'
    ? account.active ? 'open' : 'closed'
    : status

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="bank-modal customer-details-modal" role="dialog" aria-modal="true" aria-labelledby="customer-detail-title">
        <div className="modal-heading">
          <div>
            <span className="bank-kicker">CUSTOMER ACCOUNT</span>
            <h2 id="customer-detail-title">{account.name}</h2>
            <p>Account {account.accountNumber}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close account details">×</button>
        </div>

        {error && <div className="bank-alert error-alert" role="alert">{error}</div>}
        <div className="customer-detail-summary">
          <div><span>Balance</span><strong>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(account.balancePaise / 100)}</strong></div>
          <div><span>Status</span><strong><span className={`account-status ${statusClass}`}>{statusLabel}</span></strong></div>
          <div><span>Email</span><strong>{account.email}</strong></div>
          <div><span>Phone</span><strong>{account.phone || 'Not provided'}</strong></div>
          {account.managerId && (
            <div><span>Manager</span><strong>{account.managerId.name || account.managerId}</strong></div>
          )}
        </div>
        {account.createdBy && (
          <p className="customer-created-by">Created by {account.createdBy.name} · {account.createdBy.email}</p>
        )}

        <section className="customer-message-panel" aria-label="Contact customer">
          <h3>Contact customer</h3>
          <label className="bank-field">
            <span>Email subject</span>
            <input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={120} />
          </label>
          <label className="bank-field">
            <span>Message</span>
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} rows={3} />
          </label>
          <div className="modal-actions">
            <a className="button-secondary draft-link" href={emailDraft}>Open email draft</a>
            {account.phone ? (
              <a className="button-secondary draft-link" href={`sms:${account.phone}?body=${messageBody}`}>Open SMS draft</a>
            ) : (
              <span className="form-helper">Add a phone number to enable SMS drafts.</span>
            )}
          </div>
          <p className="form-helper">Your device opens a draft; review and send it from your email or messaging app.</p>
        </section>

        <section className="customer-history-section">
          <div className="panel-heading">
            <div><h2>Account history</h2><p>Deposits and debits for this account.</p></div>
            <button type="button" className="button-secondary" onClick={() => onEdit(account)}>Edit profile</button>
          </div>
          {loadingDetail
            ? <div className="bank-loading">Loading account history…</div>
            : <TransactionRows transactions={transactions} />}
        </section>
      </section>
    </div>
  )
}

function Dashboard({ user, token, onSignOut }) {
  const [account, setAccount] = useState(user)
  const [customers, setCustomers] = useState([])
  const [adminTransactions, setAdminTransactions] = useState([])
  const [managers, setManagers] = useState([])
  const [activeView, setActiveView] = useState(() => viewForUserPath(user.role, window.location.pathname))
  const [modal, setModal] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isAdmin = account.role === 'admin'
  const isManager = account.role === 'manager'
  const accountApiPrefix = isManager ? '/api/manager' : '/api/admin'

  const refresh = useCallback(async () => {
    const data = await request('/api/me', token)
    setAccount(data.user)
    if (data.user.role === 'admin') {
      const [customerData, transactionData, managerData] = await Promise.all([
        request('/api/admin/customers', token),
        request('/api/admin/transactions', token),
        request('/api/admin/managers', token),
      ])
      setCustomers(customerData.customers)
      setAdminTransactions(transactionData.transactions)
      setManagers(managerData.managers)
    } else if (data.user.role === 'manager') {
      const [customerData, transactionData] = await Promise.all([
        request('/api/manager/customers', token),
        request('/api/manager/transactions', token),
      ])
      setCustomers(customerData.customers)
      setAdminTransactions(transactionData.transactions)
    }
  }, [token])

  useEffect(() => {
    let active = true
    // This fetch initializes server-owned state after the first render.
    // oxlint-disable-next-line react/set-state-in-effect
    refresh()
      .catch((loadError) => {
        if (active) setError(loadError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [refresh])

  useEffect(() => {
    function syncViewFromPath() {
      setActiveView(viewForUserPath(account.role, window.location.pathname))
    }

    window.addEventListener('popstate', syncViewFromPath)
    return () => window.removeEventListener('popstate', syncViewFromPath)
  }, [account.role])

  const totalBalance = useMemo(
    () => customers.reduce((total, customer) => total + customer.balancePaise, 0),
    [customers],
  )
  function navigateView(view) {
    setActiveView(view)
    window.history.pushState({}, '', dashboardPathForView(account.role, view))
  }

  async function submitModal(values) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (modal.mode === 'managerEdit') {
        await request(`/api/admin/managers/${modal.manager._id}`, token, {
          method: 'PATCH',
          body: JSON.stringify(values),
        })
        setNotice('Manager details updated.')
      } else if (modal.mode === 'create') {
        await request(isManager ? '/api/manager/customers' : '/api/admin/accounts', token, {
          method: 'POST',
          body: JSON.stringify(values),
        })
        setNotice('Customer account created successfully.')
      } else if (modal.mode === 'edit') {
        await request(`${accountApiPrefix}/customers/${modal.customer._id}`, token, {
          method: 'PATCH',
          body: JSON.stringify(values),
        })
        setNotice('Customer details updated.')
      } else {
        await request(`${accountApiPrefix}/customers/${modal.customer._id}/transactions`, token, {
          method: 'POST',
          body: JSON.stringify(values),
        })
        setNotice(values.type === 'deposit' ? 'Money added to the account.' : 'Debit recorded successfully.')
      }
      setModal(null)
      await refresh()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setBusy(false)
    }
  }

  async function closeCustomer(customer) {
    if (!window.confirm(`Remove ${customer.name}'s account? It will be deactivated and its transaction history retained.`)) return
    setBusy(true)
    setError('')
    try {
      await request(`${accountApiPrefix}/customers/${customer._id}`, token, { method: 'DELETE' })
      setNotice(`${customer.name}'s account has been deactivated. Its history is retained.`)
      await refresh()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setBusy(false)
    }
  }

  async function setCustomerApproval(customer, approvalStatus) {
    if (
      approvalStatus === 'rejected' &&
      !window.confirm(`Reject ${customer.name}'s account request?`)
    ) return

    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request(`/api/admin/customers/${customer._id}/approval`, token, {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      })
      setNotice(approvalStatus === 'approved'
        ? `${customer.name}'s account has been approved.`
        : `${customer.name}'s account request has been rejected.`)
      await refresh()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setBusy(false)
    }
  }

  async function reopenCustomer(customer) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request(`${accountApiPrefix}/customers/${customer._id}/reopen`, token, { method: 'PATCH' })
      setNotice(`${customer.name}'s account has been reopened.`)
      await refresh()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setBusy(false)
    }
  }

  async function setManagerApproval(manager, approvalStatus) {
    if (
      approvalStatus === 'rejected' &&
      !window.confirm(`Reject ${manager.name}'s manager signup?`)
    ) return

    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request(`/api/admin/managers/${manager._id}/approval`, token, {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      })
      setNotice(approvalStatus === 'approved'
        ? `${manager.name}'s manager account has been approved.`
        : `${manager.name}'s manager signup has been rejected.`)
      await refresh()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setBusy(false)
    }
  }

  async function setManagerActive(manager, active) {
    if (!active && !window.confirm(`Deactivate ${manager.name}'s manager account? They will lose access, but their customer records and history will remain.`)) return

    setBusy(true)
    setError('')
    setNotice('')
    try {
      await request(`/api/admin/managers/${manager._id}/status`, token, {
        method: 'PATCH',
        body: JSON.stringify({ active }),
      })
      setNotice(active
        ? `${manager.name}'s manager account has been reactivated.`
        : `${manager.name}'s manager account has been deactivated.`)
      await refresh()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="bank-app">
      <aside className="bank-sidebar">
        <a className="bank-brand" href="#overview" onClick={() => setActiveView('overview')}>
          <span className="bank-brand-mark">T</span>
          <span>TsAccount<small>My BANKING</small></span>
        </a>
        <span className="sidebar-label">WORKSPACE</span>
        <nav className="bank-nav" aria-label="Banking navigation">
          <button className={activeView === 'overview' ? 'selected' : ''} onClick={() => navigateView('overview')}>
            <span>⌂</span> Overview

          </button>
          {(isAdmin || isManager) && (
            <>
              <button className={activeView === 'customers' ? 'selected' : ''} onClick={() => navigateView('customers')}>
                <span>♙</span> Customers <b>{customers.length}</b>
              </button>
              <button className={activeView === 'transactions' ? 'selected' : ''} onClick={() => navigateView('transactions')}>
                <span>↕</span> Transactions
              </button>
            </>
          )}
          {isAdmin && (
            <>
              <button className={activeView === 'managers' ? 'selected' : ''} onClick={() => navigateView('managers')}>
                <span>♙</span> Managers <b>{managers.length}</b>
              </button>
              <button className={activeView === 'adminSignup' ? 'selected' : ''} onClick={() => navigateView('adminSignup')}>
                <span>＋</span> Invite administrator
              </button>
            </>
          )}
        </nav>
        <div className="sidebar-note">
          <span className="note-icon">i</span>
          <strong>Learning prototype</strong>
          <p>For demonstration only. Do not use for real funds or sensitive financial data.</p>
        </div>
      </aside>

      <section className="bank-main">
        <header className="bank-topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{activeView === 'overview' ? 'Overview' : activeView === 'customers' ? 'Customers' : activeView === 'managers' ? 'Managers' : activeView === 'adminSignup' ? 'Administrator invitations' : 'Transactions'}</strong></div>
          <div className="topbar-profile">
            <span className="profile-avatar">{account.name?.charAt(0).toUpperCase() || 'T'}</span>
            <span className="profile-copy"><strong>{account.name}</strong><small>{isAdmin ? 'Administrator' : isManager ? 'Manager' : 'Customer'}</small></span>
            <button type="button" className="sign-out-button" onClick={onSignOut}>Sign out</button>
          </div>
        </header>





        {/* Admin dashboard content */}

        <div className="bank-content">
          {error && <div className="bank-alert error-alert" role="alert">{error}</div>}
          {notice && <div className="bank-alert success-alert" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
          {loading ? (
            <div className="bank-loading">Loading your banking workspace…</div>
          ) : (
            <>
              {activeView === 'overview' && (
                <>
                  <section className="bank-welcome">
                    <div>
                      <span className="bank-kicker">{isAdmin ? 'ADMINISTRATION' : isManager ? 'MANAGER WORKSPACE' : 'YOUR BANKING OVERVIEW'}</span>
                      <h1>{isAdmin ? `Good day, ${account.name.split(' ')[0]}.` : `Welcome, ${account.name.split(' ')[0]}.`}</h1>
                      <p>{isAdmin ? 'Manage customers, manager accounts and banking activity.' : isManager ? 'Manage your assigned customer accounts and review their activity.' : 'Here is the latest snapshot of your account.'}</p>
                    </div>
                    <div className="welcome-stamp" aria-hidden="true"><small className="text-muted  text-[20px] text-amber-950" >TS GROUP  </small></div>
                  </section>
                  <AdminDashboard
                      activeView="overview"
                      customers={customers}
                      transactions={adminTransactions}
                      totalBalance={totalBalance}
                      managers={managers}
                      onSetManagerApproval={setManagerApproval}
                      onEditManager={(manager) => setModal({ mode: 'managerEdit', manager })}
                      onSetManagerActive={setManagerActive}
                      isManager={isManager}
                      onCreate={() => setModal({ mode: 'create' })}
                      onEdit={(customer) => setModal({ mode: 'edit', customer })}
                      onDetails={(customer) => setModal({ mode: 'details', customer })}
                      onTransact={(customer, mode) => setModal({ mode, customer })}
                      onClose={closeCustomer}
                      onReopen={reopenCustomer}
                      onSetApproval={isAdmin ? setCustomerApproval : undefined}
                      busy={busy}
                    />
                </>
              )}

              {activeView === 'adminSignup' && isAdmin && (
                <AdminSignupPage
                  busy={busy}
                  onCancel={() => navigateView('overview')}
                  onSubmit={async (values) => {
                    setBusy(true)
                    setError('')
                    setNotice('')
                    try {
                      await request('/api/admin/admin-invitations', token, {
                        method: 'POST',
                        body: JSON.stringify(values),
                      })
                      setNotice(`Administrator signup link sent to ${values.email}.`)
                      navigateView('overview')
                    } catch (actionError) {
                      setError(actionError.message)
                    } finally {
                      setBusy(false)
                    }
                  }}
                />
              )}

              {activeView !== 'overview' && activeView !== 'adminSignup' && (isAdmin || isManager) && (
                <AdminDashboard
                  activeView={activeView}
                  customers={customers}
                  transactions={adminTransactions}
                  totalBalance={totalBalance}
                  managers={managers}
                  onSetManagerApproval={isAdmin ? setManagerApproval : undefined}
                  onEditManager={isAdmin ? (manager) => setModal({ mode: 'managerEdit', manager }) : undefined}
                  onSetManagerActive={isAdmin ? setManagerActive : undefined}
                  isManager={isManager}
                  onCreate={() => setModal({ mode: 'create' })}
                  onEdit={(customer) => setModal({ mode: 'edit', customer })}
                  onDetails={(customer) => setModal({ mode: 'details', customer })}
                  onTransact={(customer, mode) => setModal({ mode, customer })}
                  onClose={closeCustomer}
                  onReopen={reopenCustomer}
                  onSetApproval={isAdmin ? setCustomerApproval : undefined}
                  busy={busy}
                />
              )}
            </>
          )}
          <footer className="bank-footer">TsAccount  <span>·</span>  My financial institution.</footer>
        </div>
      </section>
      {modal?.mode === 'details' ? (
        <CustomerDetailDialog
          customer={modal.customer}
          token={token}
          apiPrefix={accountApiPrefix}
          onClose={() => setModal(null)}
          onEdit={(customer) => setModal({ mode: 'edit', customer })}
        />
      ) : modal?.mode === 'managerEdit' ? (
        <ManagerForm
          key={modal.manager._id}
          manager={modal.manager}
          busy={busy}
          onCancel={() => setModal(null)}
          onSubmit={submitModal}
        />
      ) : modal && (
        <CustomerForm
          key={`${modal.mode}-${modal.customer?._id || 'new'}`}
          mode={modal.mode}
          customer={modal.customer}
          busy={busy}
          onCancel={() => setModal(null)}
          onSubmit={submitModal}
        />
      )}
    </main>
  )
}

export default Dashboard
