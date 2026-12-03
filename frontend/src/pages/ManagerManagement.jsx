function ManagerManagement({ managers, customers, busy, onSetApproval, onEdit, onSetActive }) {
  return (
    <section className="bank-panel customer-panel">
      <div className="panel-heading">
        <div><h2>Manager accounts</h2><p>Review manager signup requests and account status.</p></div>
        <span className="record-count">{managers.length} managers</span>
      </div>
      {!managers.length ? (
        <div className="bank-empty">No manager signups yet.</div>
      ) : (
        <div className="bank-table-wrap">
          <table className="bank-table customer-table">
            <thead>
              <tr><th>Manager</th><th>Manager ID</th><th>Customers</th><th>Signup date</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {managers.map((manager) => {
                const approvalStatus = manager.approvalStatus || 'approved'
                const status = manager.active === false ? 'closed' : approvalStatus
                return (
                  <tr key={manager._id}>
                    <td>
                      <span className="customer-name-cell">
                        <i>{manager.name.charAt(0).toUpperCase()}</i>
                        <span><strong>{manager.name}</strong><small>{manager.email}{manager.phone ? ` · ${manager.phone}` : ''}</small></span>
                      </span>
                    </td>
                    <td className="table-secondary">{manager._id}</td>
                    <td className="table-primary">{customers.filter((customer) => (customer.managerId?._id || customer.managerId) === manager._id).length}</td>
                    <td className="table-secondary">{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(manager.createdAt))}</td>
                    <td><span className={`account-status ${status}`}><i />{status === 'closed' ? 'Inactive' : status.charAt(0).toUpperCase() + status.slice(1)}</span></td>
                    <td>
                      <div className="row-actions">
                        {approvalStatus !== 'approved' && (
                          <button type="button" title="Approve manager" aria-label={`Approve ${manager.name}`} disabled={busy} onClick={() => onSetApproval(manager, 'approved')}>✓</button>
                        )}
                        {approvalStatus === 'pending' && (
                          <button type="button" title="Reject manager" aria-label={`Reject ${manager.name}`} disabled={busy} onClick={() => onSetApproval(manager, 'rejected')}>×</button>
                        )}
                        {approvalStatus === 'approved' && (
                          <>
                            <button type="button" title="Edit manager details" aria-label={`Edit ${manager.name}`} disabled={busy} onClick={() => onEdit(manager)}>✎</button>
                            <button type="button" title={manager.active === false ? 'Reactivate manager' : 'Deactivate manager'} aria-label={`${manager.active === false ? 'Reactivate' : 'Deactivate'} ${manager.name}`} disabled={busy} onClick={() => onSetActive(manager, manager.active === false)}>{manager.active === false ? '↻' : '×'}</button>
                          </>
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

export default ManagerManagement
