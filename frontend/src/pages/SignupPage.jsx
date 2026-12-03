import { useEffect, useState } from 'react'
import AuthLayout from '../components/AuthLayout.jsx'

function readInvitationCode() {
  const code = new URLSearchParams(window.location.hash.slice(1)).get('invite') || ''
  return /^\d{6}$/.test(code) ? code : ''
}

function SignupPage({ isSubmitting, error, onSubmit, onOpenLogin }) {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmationCode] = useState(readInvitationCode)
  const hasAdminInvitation = Boolean(confirmationCode)
  const role = hasAdminInvitation ? 'admin' : 'manager'

  useEffect(() => {
    if (hasAdminInvitation) {
      window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`)
    }
  }, [hasAdminInvitation])

  function submit(event) {
    event.preventDefault()
    onSubmit({
      name,
      ...(role === 'admin' ? { address } : {}),
      email,
      phone,
      password,
      role,
      ...(role === 'admin' ? { confirmationCode } : {}),
    })
  }

  return (
    <AuthLayout mode="signup" accountType={role}>
      <div className="form-heading">
        <p className="eyebrow mb-[14px] text-[11px] font-bold tracking-[0.15em] text-[#6674a4]">GET STARTED</p>
        <h2 className="m-0 text-4xl font-semibold tracking-[-0.045em] text-[#18203a] max-[760px]:text-[32px]" id="auth-title">Create account</h2>
        <p className="mt-2.5 text-sm text-[#777d8e]">{role === 'admin'
          ? 'Complete your administrator signup using the secure invitation link sent to your email.'
          : 'A main administrator must approve your manager signup.'}</p>
      </div>
      <form onSubmit={submit} className="auth-form mt-9 grid gap-[22px]">
        {hasAdminInvitation ? (
          <p className="form-note mt-6 text-xs leading-[1.6] text-[#858b99]">Administrator invitation link detected. Use the invited email address to continue.</p>
        ) :(
          <p className="form-note mt-6 text-xs leading-[1.6] text-[#858b99]">Manager signup</p>
        )
        }
        <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
          <span>Full name</span>
          <input
            className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition placeholder:text-[#a3a8b5] focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            required
          />
        </label>
        {role === 'admin' && (
          <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
            <span>Address <small>(optional)</small></span>
            <input
              className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition placeholder:text-[#a3a8b5] focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15"
              type="text"
              name="address"
              autoComplete="street-address"
              placeholder="Administrator address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              maxLength={300}
            />
          </label>
        )}
        <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
          <span>Phone number <small>(optional, for SMS messages)</small></span>
          <input
            className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition placeholder:text-[#a3a8b5] focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15"
            type="tel"
            name="phone"
            autoComplete="tel"
            placeholder="+919876543210"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
          <span>Email address</span>
          <input
            className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition placeholder:text-[#a3a8b5] focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="form-field grid gap-[9px] text-[13px] font-semibold text-[#30364a]">
          <span>Password</span>
          <input
            className="w-full rounded-[10px] border border-[#dfe2e9] bg-white px-[15px] py-[14px] text-sm font-normal text-[#18203a] outline-none transition placeholder:text-[#a3a8b5] focus:border-[#586fcb] focus:ring-[3px] focus:ring-[#586fcb]/15"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Choose a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            maxLength={72}
            required
          />
        </label>
        {error && <p className="form-message error my-[-4px] text-[13px] leading-5 text-[#b42335]" role="alert">{error}</p>}
        <button type="submit" className="submit-button mt-0.5 flex min-h-[50px] cursor-pointer items-center justify-center gap-3 rounded-[10px] border-0 bg-[#293d7c] text-sm font-semibold text-white transition hover:not-disabled:-translate-y-px hover:not-disabled:bg-[#1e2f68] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#586fcb]/40 disabled:cursor-wait disabled:opacity-70">
          {isSubmitting
            ? 'Creating account…'
            : role === 'admin'
              ? 'Complete administrator signup'
              : role === 'manager' ? 'Submit manager signup' : 'Create account'}
          {!isSubmitting && <span className="text-lg leading-none" aria-hidden="true">→</span>}
        </button>
      </form>
      <p className="form-note account-switch mt-6 text-xs leading-[1.6] text-[#858b99]">
        Already have an account?{' '}
        <button className="cursor-pointer border-0 bg-transparent p-0 font-bold text-[#293d7c] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#586fcb]" type="button" onClick={() => onOpenLogin(role)}>Sign in</button>
      </p>
    </AuthLayout>
  )
}

export default SignupPage
