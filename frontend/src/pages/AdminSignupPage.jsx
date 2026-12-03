import { useState } from 'react'

function AdminSignupPage({ busy, onSubmit, onCancel }) {
  const [email, setEmail] = useState('')

  function submit(event) {
    event.preventDefault()
    onSubmit({ email })
  }

  return (
    <>
      <section className="bank-welcome">
        <div>
          <span className="bank-kicker">ADMINISTRATION</span>
          <h1>Invite an administrator</h1>
          <p>Send a secure one-time signup link to the new administrator's email address.</p>
        </div>
        <div className="welcome-stamp" aria-hidden="true"><span>TS</span><small>ADMIN<br />ACCESS</small></div>
      </section>
      <section className="bank-panel admin-signup-panel max-w-[720px]">
        <div className="panel-heading">
          <div><h2>Send signup invitation</h2><p>The invitation opens the shared signup form without requiring a code to be entered.</p></div>
        </div>
        <form className="bank-form admin-signup-form max-w-[560px] px-[22px] pb-[22px]" onSubmit={submit}>
          <label className="bank-field">
            <span>Email address</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          </label>
          <div className="modal-actions">
            <button type="button" className="button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
            <button type="submit" className="button-primary" disabled={busy}>
              {busy ? 'Sending…' : 'Send signup link'}
            </button>
          </div>
        </form>
      </section>
    </>
  )
}

export default AdminSignupPage
