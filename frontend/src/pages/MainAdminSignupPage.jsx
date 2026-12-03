import { useEffect, useState } from 'react'
import AuthLayout from '../components/AuthLayout.jsx'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

function MainAdminSignupPage({ busy, error, onSubmit, onCancel }) {
  const [setupState, setSetupState] = useState({ loading: true, available: false, error: '' })
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    let active = true
    fetch(`${apiBaseUrl}/api/admin/setup/status`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.message || 'Could not check Main Admin setup status.')
        if (active) setSetupState({ loading: false, available: data.available, error: '' })
      })
      .catch((statusError) => {
        if (active) {
          setSetupState({
            loading: false,
            available: false,
            error: statusError instanceof Error ? statusError.message : 'Could not check Main Admin setup status.',
          })
        }
      })
    return () => { active = false }
  }, [])

  function submit(event) {
    event.preventDefault()
    onSubmit({ name, address, email, phone, password })
  }

  return (
    <AuthLayout mode="main-admin-setup">
      <div className="form-heading">
        <p className="eyebrow mb-[14px] text-[11px] font-bold tracking-[0.15em] text-[#6674a4]">FIRST-TIME SETUP</p>
        <h2 className="m-0 text-4xl font-semibold tracking-[-0.045em] text-[#18203a] max-[760px]:text-[32px]" id="auth-title">Create Main Admin</h2>
        <p className="mt-2.5 text-sm text-[#777d8e]">Create the first administrator account. This setup closes automatically after the first Main Admin is created.</p>
      </div>
      {setupState.loading ? (
        <p className="form-note mt-6 text-xs leading-[1.6] text-[#858b99]" role="status">Checking setup availability…</p>
      ) : setupState.error ? (
        <p className="form-message error my-[-4px] text-[13px] leading-5 text-[#b42335]" role="alert">{setupState.error}</p>
      ) : !setupState.available ? (
        <div className="form-note mt-6 text-xs leading-[1.6] text-[#858b99]">
          Main Admin setup has already been completed. Sign in with an existing administrator account.
        </div>
      ) : (
        <form onSubmit={submit} className="auth-form mt-9 grid gap-[22px]">
          <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
            <span>Full name</span>
            <input className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} required />
          </label>
          <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
            <span>Address</span>
            <input className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15" value={address} onChange={(event) => setAddress(event.target.value)} autoComplete="street-address" maxLength={300} required />
          </label>
          <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
            <span>Email address</span>
            <input className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          </label>
          <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
            <span>Phone number</span>
            <input className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition placeholder:text-[#a3a8b5] focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="+919876543210" required />
          </label>
          <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
            <span>Password <small>(12 or more characters)</small></span>
            <input
              className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={12}
              maxLength={72}
              required
            />
          </label>
          {error && <p className="form-message error my-[-4px] text-[13px] leading-5 text-[#b42335]" role="alert">{error}</p>}
          <button type="submit" className="submit-button mt-0.5 flex min-h-[50px] cursor-pointer items-center justify-center gap-3 rounded-[10px] border-0 bg-[#293d7c] text-sm font-semibold text-white transition hover:not-disabled:-translate-y-px hover:not-disabled:bg-[#1e2f68] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#586fcb]/40 disabled:cursor-wait disabled:opacity-70">
            {busy ? 'Creating Main Admin…' : 'Create Main Admin'}
            {!busy && <span className="text-lg leading-none" aria-hidden="true">→</span>}
          </button>
        </form>
      )}
      <p className="form-note account-switch mt-6 text-xs leading-[1.6] text-[#858b99]">
        <button className="cursor-pointer border-0 bg-transparent p-0 font-bold text-[#293d7c] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#586fcb]" type="button" onClick={onCancel}>Back to Main Admin sign in</button>
      </p>
    </AuthLayout>
  )
}

export default MainAdminSignupPage
