function AuthLayout({ mode, accountType = 'manager', children }) {
  const isSignup = mode === 'signup'
  const isAdmin = mode === 'admin-login'
  const isMainAdminSetup = mode === 'main-admin-setup'

  return (
    <main className="page-shell mx-auto flex min-h-[calc(100vh-78px)] w-[min(1120px,calc(100%-64px))] flex-col justify-center py-12 pb-6 max-[760px]:w-[min(520px,calc(100%-32px))] max-[760px]:py-6 max-[760px]:pb-4">
      <section className="login-layout grid min-h-[620px] grid-cols-[0.94fr_1.06fr] overflow-hidden rounded-3xl border border-[#eabdcc] bg-white shadow-[0_28px_80px_rgb(22_30_55_/_10%)] max-[760px]:min-h-0 max-[760px]:grid-cols-1" aria-labelledby="auth-title">
        <aside className="welcome-panel flex flex-col justify-between bg-[radial-gradient(ellipse_at_90%_10%,rgb(91_11_26_/_50%),transparent_48%),linear-gradient(14deg,#151d3c,#29396d_60%,#334b89)] p-[38px_42px] text-white max-[760px]:min-h-[190px] max-[760px]:p-6">
          <div className="brand flex items-center gap-3 text-[15px] font-semibold tracking-[0.01em]">
           <div id="about" className=" w-full h-10 flex items-center "> 
          
          <span class="grid size-6 place-items-center rounded-[5px] bg-gradient-to-br from-indigo-600 to-orange-400 text-sm font-bold text-white shadow-md shadow-indigo-950/15 mr-2" aria-hidden="true">Ts</span>
          <span>TsAccount </span>
        </div>         
          </div>
          <div className="welcome-copy mt-10 max-w-[380px] max-[760px]:mt-9">
            <p className="eyebrow mb-[14px] text-[11px] font-bold tracking-[0.15em] text-[#aebaf0]">YOUR MONEY, CLEARLY MANAGED</p>
            <h1 className="m-0 text-[clamp(36px,4vw,52px)] font-semibold leading-[1.08] tracking-[-0.055em] max-[760px]:max-w-[300px] max-[760px]:text-[34px]">{isMainAdminSetup
              ? 'Set up Main Admin.'
              : isSignup
              ? accountType === 'admin'
                ? 'Join the admin team.'
                : 'Manage customer accounts.'
              : 'Good to see you again.'}</h1>
            <p className="mt-5 text-[15px] text-[#d0d6ed] max-[760px]:mt-3">
              {isMainAdminSetup
                ? 'Create the first administrator account with your contact details.'
                : isSignup
                ? accountType === 'admin'
                  ? 'Verify your invitation and create your administrator account.'
                  : accountType === 'manager'
                    ? 'Request a manager account. An administrator must approve your signup.'
                    : 'Request a manager account. An administrator must approve your signup.'
                : isAdmin
                  ? 'Sign in to securely manage customer accounts and banking activity.'
                  : 'Sign in to manage assigned customer accounts and transaction history.'}
            </p>
          </div>
          <div className="welcome-footer mt-7 flex items-center gap-2.5 text-[13px] text-[#d0d6ed] max-[760px]:mt-7">
            <span className="status-dot size-2 rounded-full bg-[#77dfb0] shadow-[0_0_0_4px_rgb(119_223_176_/_14%)]" aria-hidden="true" />
            Private and secure access
          </div>
        </aside>
        <div className="form-panel flex flex-col justify-center px-[clamp(36px,7vw,88px)] py-16 max-[760px]:px-6 max-[760px]:py-[38px]">{children}</div>
      </section>
      <footer className="page-footer pt-[22px] text-center text-xs text-[#9298a7]">TsAccount <span className="px-[5px] text-[#bbc0cc]">-</span> Banking  for Finance purposes</footer>
    </main>
  )
}

export default AuthLayout
