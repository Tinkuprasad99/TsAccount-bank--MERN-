function AboutPage({ onBackHome }) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <span className="text-[10px] font-bold tracking-[0.16em] text-indigo-700">ABOUT THE TsAccount </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">TsAccount Banking Service</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
          TsAccount is a learning project that demonstrates how a role-based account management workspace can support managers and administrators. It is designed to make customer records, account balances, and transaction activity easier to review.
        </p>

        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-base font-semibold text-slate-900">Manager workspace</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Managers can request access, then sign in after approval to create and manage their assigned customer records, review account details, and track deposits and debits.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-base font-semibold text-slate-900">Administrator tools</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Administrators can review manager requests, manage manager access, and oversee customer accounts and transaction activity across the demo.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-base font-semibold text-slate-900">Account activity</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Account views bring customer information, balances, status, and transaction history together. Customer records are managed by staff and do not have customer sign-in.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-base font-semibold text-slate-900">Technology and access</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The frontend uses React, Vite, and Tailwind CSS. The backend uses Express and MongoDB, with role-based access and hashed manager and administrator passwords.
            </p>
          </article>
        </div>

        <aside className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-sm font-semibold text-amber-950">Demo use only</h2>
          <p className="mt-2 text-sm leading-6 text-amber-900">
            TsAccount is not a real bank or financial service. Do not use it to store real financial data or process real funds.
          </p>
        </aside>

        <button
          type="button" 
          className="mt-8 inline-flex min-h-5 items-center px-4 bg-gray-300 text-sm font-semibold text-indigo-900 rounded-lg transition border-1 border-b-blue-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-indigo-600"
          onClick={onBackHome}
        >
          Return 
        </button>
      </section>
    </main>
  )
}

export default AboutPage
