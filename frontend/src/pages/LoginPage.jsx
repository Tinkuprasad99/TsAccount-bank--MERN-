import { useState } from 'react'
import AuthLayout from '../components/AuthLayout.jsx'

function LoginPage({ isSubmitting, error, successMessage, onSubmit, onOpenSignup, onOpenAdminSetup, portal = 'manager' }) {
  const isAdmin = portal === 'admin'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function submit(event) {
    event.preventDefault()
    onSubmit({ email, password })
  }

  return (
    <AuthLayout mode={isAdmin ? 'admin-login' : 'login'}>
      <div className="form-heading">
        <p className="eyebrow mb-[14px] text-[11px] font-bold tracking-[0.15em] text-[#6674a4]">{isAdmin ? 'MAIN ADMINISTRATOR ACCESS' : 'MANAGER ACCESS'}</p>
        <h2 className="m-0 text-4xl font-semibold tracking-[-0.045em] text-[#18203a] max-[760px]:text-[32px]" id="auth-title">{isAdmin ? 'Main Admin sign in' : 'Manager sign in'}</h2>
        <p className="mt-2.5 text-sm text-[#777d8e]">{isAdmin ? 'Sign in to manage managers, customer records and account history.' : 'Sign in to manage your assigned customer accounts and transaction history.'}</p>
      </div>
      <form onSubmit={submit} className="auth-form mt-9 grid gap-[22px]">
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
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            maxLength={72}
            required
          />
        </label>
        {error && <p className="form-message error my-[-4px] text-[13px] leading-5 text-[#b42335]" role="alert">{error}</p>}
        {successMessage && <p className="form-message success my-[-4px] text-[13px] leading-5 text-[#18764b]" role="status">{successMessage}</p>}
        <button type="submit" className="submit-button mt-0.5 flex min-h-[50px] cursor-pointer items-center justify-center gap-3 rounded-[10px] border-0 bg-[#293d7c] text-sm font-semibold text-white transition hover:not-disabled:-translate-y-px hover:not-disabled:bg-[#1e2f68] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#586fcb]/40 disabled:cursor-wait disabled:opacity-70">
          {isSubmitting ? 'Signing in…' : isAdmin ? 'Open Main Admin dashboard' : 'Open Manager dashboard'}
          {!isSubmitting && <span className="text-lg leading-none" aria-hidden="true">→</span>}
        </button>
      </form>
      {isAdmin ? (
        <div className="form-note account-switch mt-6 text-xs leading-[1.6] text-[#858b99]">
          Additional administrators require an invitation.
          <br />
          <button className="cursor-pointer border-0 bg-transparent p-0 font-bold text-[#293d7c] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#586fcb]" type="button" onClick={onOpenAdminSetup}>First-time setup: create Main Admin</button>
        </div>
      ) : (
        <p className="form-note account-switch mt-6 text-xs leading-[1.6] text-[#858b99]">
          New to TsAccount?{' '}
          <button className="cursor-pointer border-0 bg-transparent p-0 font-bold text-[#293d7c] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#586fcb]" type="button" onClick={onOpenSignup}>Create an account</button>
        </p>
      )}
    </AuthLayout>
  )
}

export default LoginPage
