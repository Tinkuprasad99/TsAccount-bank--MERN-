import { useEffect, useState } from 'react'
import './App.css'
import Dashboard from './Dashboard.jsx'
import { dashboardPathFor, routes } from './routes.js'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import MainAdminSignupPage from './pages/MainAdminSignupPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import NavigationMenu from './components/NavigationMenu.jsx'
import MobileNavigation from './components/MobileNavigation.jsx'
import TopBar from './components/TopBar.jsx'
import { navigationLabels } from './i18n.js'
import heroImageBank from './assets/hero-imgbank.avif'
import lightHeroImage from './assets/TsAcc-Hero-imglight.jpg'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

function navigate(path, replace = false) {
  window.history[replace ? 'replaceState' : 'pushState']({}, '', path)
}

const futureFeatureRoutes = [
  routes.digitalPayments,
  routes.creditCard,
  routes.atmServices,
  routes.investments,
]

function pageForPath(path) {
  if (path === routes.home) return 'home'
  if (path === routes.about) return 'about'
  if (futureFeatureRoutes.includes(path)) return 'not-found'
  return 'auth'
}

function getNavigationMenus(language, onManagerSignIn, onManagerSignup, onAdminSignIn, onAbout) {
  const [home, features, security, services, contact, about] = navigationLabels[language]


  return [
    {
      label: home,
      href: '#home',
    },
    {
      label: features,
      options: [
        { title: 'Account overview', href: '#features' },
        { title: 'Balance tracking',  href: '#features' },
        { title: 'Transaction history', href: '#features' },
      ],
    },
    {
      label: security,
      options: [
        { title: 'Manager sign in', onSelect: onManagerSignIn },
        { title: 'Password protection', href: '#security' },
        { title: 'Private account acceess', href: '#security' },
      ],
    },
    {
      label: services,
      options: [
        { title: 'Manager signup', onSelect: onManagerSignup },
        { title: 'Manager sign in',  onSelect: onManagerSignIn },
        { title: 'Main administrator', onSelect: onAdminSignIn },
      ],
    },
    {
      label: contact,
      options: [
        { title: 'Email support', href: 'mailto:support@tsaccount.com' },
        { title: 'Career opportunities', href: 'mailto:support@tsaccount.com?subject=Career%20opportunities' },
        { title: 'Send feedback', href: 'mailto:support@tsaccount.com?subject=Feedback' },
      ],
    },
    {
      label: about,
      options: [
        {
          title: 'More information',
          description: 'TsAccount is a banking demo for managers to manage assigned customer accounts while administrators oversee approvals, activity, and platform access.',
          onSelect: onAbout,
        },
      ],
    },
  ]
}



function HomePage({ theme, onManagerSignIn, onManagerSignup }) {
  const [accountStats, setAccountStats] = useState(null)
  const [statsError, setStatsError] = useState('')
  const [isLoadingStats, setIsLoadingStats] = useState(true)
  const accountHighlights = [
    {
      label: 'DIGITAL PAYMENTS',
      title: 'Simple digital payments',
      description: 'A planned space to review digital payment methods, transfers, and payment activity.',
      link: 'Explore digital payments',
      href: routes.digitalPayments,
    },
    {
      label: 'CREDIT CARD',
      title: 'Card activity at a glance',
      description: 'See how a future card view could bring spending, payment dates, and balance details together.',
      link: 'Explore credit cards',
      href: routes.creditCard,
    },
    {
      label: 'ATM SERVICES',
      title: 'Cash access and withdrawals',
      description: 'A planned overview for finding ATM services and keeping track of cash withdrawals.',
      link: 'Explore ATM services',
      href: routes.atmServices,
    },
    {
      label: 'INVESTMENTS',
      title: 'Your investment overview',
      description: 'A future view for following holdings and performance. This demo does not provide investment advice.',
      link: 'Explore investments',
      href: routes.investments,
    },
  ]

  useEffect(() => {
    let active = true

    async function loadAccountStats() {
      try {
        const response = await fetch(`${apiBaseUrl}/api/public/stats`)
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          throw new Error(data.message || 'Unable to load account statistics.')
        }
        if (!Number.isSafeInteger(data.customerCount) || !Number.isSafeInteger(data.managerCount)) {
          throw new Error('The account statistics response is invalid.')
        }
        if (active) setAccountStats(data)
      } catch (requestError) {
        if (active) {
          setStatsError(
            requestError instanceof Error
              ? requestError.message
              : 'Unable to load account statistics.',
          )
        }
      } finally {
        if (active) setIsLoadingStats(false)
      }
    }

    loadAccountStats()
    return () => {
      active = false
    }
  }, [])

  const customerCount = accountStats?.customerCount ?? 0
  const managerCount = accountStats?.managerCount ?? 0
  const accountTotal = customerCount + managerCount
  const customerShare = accountTotal ? (customerCount / accountTotal) * 100 : 0
  const pieChartBackground = accountTotal
    ? `conic-gradient(#4f46e5 0% ${customerShare}%, #16a34a ${customerShare}% 100%)`
    : 'conic-gradient(#cbd5e1 0% 100%)'
  const pieChartDepth = accountTotal
    ? `conic-gradient(#312e81 0% ${customerShare}%, #166534 ${customerShare}% 100%)`
    : 'conic-gradient(#64748b 0% 100%)'

  return (
    <main id="home" className="mx-auto w-full max-w-7xl ">
        <div
          className="home-hero w-full h-screen bg-cover bg-center bg-no-repeat p-10"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(10, 18, 40, 0.82), rgba(10, 18, 40, 0.42)), url("${theme === 'dark' ? heroImageBank : lightHeroImage}")`,
          }}
        >
          <div className="max-w-2xl rounded-2xl  text-gray-200   sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] text-indigo-700">
              <span className="size-2 rounded-full bg-indigo-500" />
              MANAGED ACCOUNT EXPERIENCE
            </span>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.04] tracking-[-0.065em] text-purple-300 sm:text-6xl">
              YOUR ACCOUNT,
              <br />
              in a clearer view.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/90 sm:text-base">
              A secure workspace for Managers to manage customer accounts and for
              administrators to oversee account activity.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={onManagerSignup}
                className="inline-flex min-h-12 items-center gap-4 rounded-lg bg-indigo-700 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/15 transition hover:-translate-y-0.5 hover:bg-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white cursor-pointer"
              >
                Request Manager access <span aria-hidden="true" className="text-lg">→</span>
              </button>
              <button
                type="button"
                onClick={onManagerSignIn}
                className="rounded-md py-2 text-xs font-semibold text-blue-300 transition hover:text-indigo-100 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
              >
                manager sign in
              </button>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-white">
              <span className="grid size-[18px] place-items-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">✓</span>
              Manager approval required <span className="text-white/70">·</span> Secure sign-in
            </div>
          </div>
        </div>

      <section className="account-highlights px-[clamp(20px,5vw,64px)] pb-[34px] pt-[58px] max-[760px]:px-[18px] max-[760px]:pb-[22px] max-[760px]:pt-[42px]" aria-labelledby="account-highlights-title">
        <div className="account-highlights-heading mb-[25px] text-center">
          <span className="text-[9px] font-bold tracking-[0.13em] text-[#6471a3]">YOUR MONEY, MADE CLEAR</span>
          <h2 className="mt-[9px] text-[clamp(22px,3vw,30px)] font-semibold tracking-[-0.045em] text-[#20283e]" id="account-highlights-title">Everyday banking at a glance</h2>
        </div>
        <div className="account-highlights-grid grid grid-cols-4 gap-[10px] max-[760px]:grid-cols-1 max-[760px]:gap-[11px]">
          {accountHighlights.map((item) => (
            <article key={item.label} className="account-highlight-card flex min-h-[250px] flex-col rounded-[15px] border border-[#e4e8ee] bg-white p-[23px] shadow-[0_12px_30px_rgb(34_45_70_/_5%)] transition hover:-translate-y-[3px] hover:shadow-[0_17px_36px_rgb(34_45_70_/_9%)] max-[760px]:min-h-0 max-[760px]:p-5">
              <span className="account-highlight-label text-[9px] font-bold tracking-[0.13em] text-[#6471a3]">{item.label}</span>
              <h3 className="mt-4 text-base font-bold tracking-[-0.025em] text-[#273149]">{item.title}</h3>
              <p className="mt-2 text-xs leading-[1.65] text-[#747d90]">{item.description}</p>
              <a className="account-highlight-link mt-auto pt-5 text-xs font-semibold text-indigo-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600" href={item.href}>
                {item.link} <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-10 px-5 py-10 sm:px-8 lg:min-h-[570px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:py-16" aria-label="Account overview and account statistics">
        <article className="order-2 mx-auto w-full max-w-[430px] rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(37,48,85,0.1)] lg:order-1">
          <span className="text-[10px] font-bold tracking-[0.15em] text-indigo-700">ACCOUNT STATISTICS</span>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">Account holders &amp; managers</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Live count of customer account holders and manager accounts.</p>

          {isLoadingStats ? (
            <p className="mt-6 text-sm text-slate-500" role="status">Loading account counts…</p>
          ) : statsError ? (
            <p className="mt-6 rounded-lg bg-rose-50 p-3 text-sm text-rose-700" role="alert">{statsError}</p>
          ) : (
            <>
              <div className="mx-auto mt-6 flex h-48 w-56 items-center justify-center [perspective:800px] sm:h-56 sm:w-64">
                <div
                  className="relative size-40 rounded-full sm:size-48"
                  role="img"
                  aria-label={`Pie chart: ${customerCount} customers or account holders and ${managerCount} managers`}
                >
                  <div
                    className="absolute inset-0 rounded-full shadow-[0_16px_18px_rgba(15,23,42,0.25)]"
                    style={{ background: pieChartDepth, transform: 'rotateX(58deg) rotateZ(-25deg) translateY(14px)' }}
                    aria-hidden="true"
                  />
                  <div
                    className="absolute inset-0 rounded-full ring-1 ring-black/10"
                    style={{ background: pieChartBackground, transform: 'rotateX(58deg) rotateZ(-25deg)' }}
                    aria-hidden="true"
                  />
                </div>
              </div>
              {accountTotal === 0 && (
                <p className="text-center text-xs text-slate-500">No accounts have been registered yet.</p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <i className="size-2.5 rounded-sm bg-indigo-600" aria-hidden="true" />
                    Customers / account holders
                  </span>
                  <strong className="mt-1 flex items-center gap-1 text-2xl font-semibold text-slate-900">
                    {customerCount.toLocaleString()}
                    <span className="text-lg text-indigo-600" aria-hidden="true">+</span>
                  </strong>
                </div>
                <div>
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <i className="size-2.5 rounded-sm bg-green-600" aria-hidden="true" />
                    Managers
                  </span>
                  <strong className="mt-1 flex items-center gap-1 text-2xl font-semibold text-slate-900">
                    {managerCount.toLocaleString()}
                    <span className="text-lg text-green-600" aria-hidden="true">+</span>
                  </strong>
                </div>
              </div>
            </>
          )}
        </article>

        <div className="relative order-1 mx-auto flex min-h-[300px] w-full max-w-[500px] items-center justify-center lg:order-2 sm:min-h-[430px]">
          <div className="absolute size-72 rounded-full bg-indigo-200/50 blur-3xl sm:size-96" />
          <div className="relative w-full max-w-[430px] rotate-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_70px_rgba(37,48,85,0.13)]">
            <div className="flex h-14 items-center gap-2.5 border-b border-slate-100 px-5">
              <span className="grid size-7 place-items-center rounded-lg  text-xs font-bold bg-amber-700 text-white">Ts</span>
              <span className="text-xs font-bold text-slate-700 ">TsAccount</span>
              <span className="ml-auto tracking-[2px] text-slate-400" aria-hidden="true">•••</span>
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-[8px] font-bold tracking-[0.13em] text-slate-400">ACCOUNT OVERVIEW</span>
                  <strong className="mt-1.5 block text-base tracking-tight text-slate-800">Welcome to your space</strong>
                </div>
                <span className="grid size-9 place-items-center rounded-full border border-indigo-100 bg-indigo-50 text-xs font-bold text-indigo-800">T</span>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="block text-[8px] font-bold tracking-[0.13em] text-slate-400">ACCOUNT STATUS</span>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <strong className="text-sm text-slate-800">All set to go</strong>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                    <i className="size-1.5 rounded-full bg-emerald-500" /> Active
                  </span>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-indigo-400 to-indigo-300" />
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="block text-[8px] font-bold tracking-[0.12em] text-slate-400">ACCESS</span>
                  <strong className="mt-1.5 block text-xs text-slate-700">Simple</strong>
                  <span className="mt-1 block text-[8px] text-slate-400">Everything in one place</span>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <span className="block text-[8px] font-bold tracking-[0.12em] text-slate-400">SECURITY</span>
                  <strong className="mt-1.5 block text-xs text-slate-700">Protected</strong>
                  <span className="mt-1 block text-[8px] text-slate-400">Your account, kept safe</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                <span className="grid size-7 place-items-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">✓</span>
                <span className="grid gap-0.5">
                  <strong className="text-[9px] text-slate-700">You’re all set</strong>
                  <small className="text-[8px] text-slate-400">Welcome to TsAccount</small>
                </span>
                <span className="ml-auto text-[8px] font-bold tracking-wider text-slate-400">NOW</span>
              </div>
            </div>
          </div>

          <div className="absolute bottom-5 right-0 flex -rotate-2 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-xl shadow-slate-900/10 sm:-right-2 sm:bottom-9">
            <span className="grid size-7 place-items-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">✓</span>
            <span className="grid gap-0.5">
              <strong className="text-[9px] text-slate-700">Account secured</strong>
              <small className="text-[8px] text-slate-400">Ready when you are</small>
            </span>
          </div>
        </div>  
      </section>


      <section className="border-t border-slate-200 py-10 sm:py-14" id="features">
        <div className="text-center">
          <span className="text-[10px] font-bold tracking-[0.15em] text-indigo-700">MADE FOR EVERYDAY</span>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-800 sm:text-3xl">
            Everything starts with a better sign-in. 
          </h2>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-white/80 p-5">
            <span className="grid size-8 place-items-center rounded-lg bg-indigo-50 text-sm text-indigo-800" aria-hidden="true">▦</span>
            <h3 className="mt-4 text-sm font-bold text-slate-800">A clear overview</h3>
            <p className="mt-2 text-xs leading-5 text-slate-500">See your account details and status in one calm, simple dashboard.</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white/80 p-5" id="security">
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-50 text-sm text-emerald-700" aria-hidden="true">✓</span>
            <h3 className="mt-4 text-sm font-bold text-slate-800">Secure by design</h3>
            <p className="mt-2 text-xs leading-5 text-slate-500">Your password is protected and access is made for your account.</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white/80 p-5">
            <span className="grid size-8 place-items-center rounded-lg bg-violet-50 text-sm text-violet-700" aria-hidden="true">↗</span>
            <h3 className="mt-4 text-sm font-bold text-slate-800">Easy to get started</h3>
            <p className="mt-2 text-xs leading-5 text-slate-500">Create an account in a moment, then sign in whenever you return.</p>
          </article>
        </div>
      </section>





    {/* footer */}

      <footer id="contact" className ="w-full border-t border-black bg-gray-100 py-6 px-5 text-xs text-slate-500 sm:px-8 lg:px-10">
        <div id="about" className=" w-full h-10 flex items-center "> 
          
          <span class="grid size-6 place-items-center rounded-[5px] bg-gradient-to-br from-indigo-600 to-orange-400 text-sm font-bold text-white shadow-md shadow-indigo-950/15 mr-2" aria-hidden="true">Ts</span>
          <span>TsAccount </span>
        </div>

        <div className="  w-full min-h-60 flex  flex-wrap items-center gap-3  bg-gray-100 px-3 text-xs text-slate-500 sm:px-4  ">

        
        <div className=" w-1/4  items-center gap-2  pl-3 ">
          <ul className=" items-center gap-2  cursor-pointer text-[12px]  leading-8">
              <li>  
          <a href="for-manager" className="transition hover:text-indigo-900  "> for Manager </a>
          </li>
          <li>                            
          <a href="Career" className="transition hover:text-indigo-900 ">Career</a> 
          </li>
          <li>  
          <a href="join team" className="transition hover:text-indigo-900 ">Join Team</a>
          </li>
          
       <li>     
          <a href="Features" className="transition hover:text-indigo-900 ">Features</a>
          </li>
          </ul>
        </div>
        <div className=" w-1/4 items-center  ">
          <ul className=" items-center gap-2  cursor-pointer text-[12px] leading-8">
            <li>   
          <a href="https://tsaccount.com/terms" className="transition hover:text-indigo-900 ">Terms of Service</a>
          </li>
          <li>        
          <a href="https://tsaccount.com/privacy" className="transition hover:text-indigo-900 ">Privacy Policy</a>
          </li>
          <li>        
          <a href="https://tsaccount.com/cookies" className="transition hover:text-indigo-900 ">Cookie Policy</a>
          </li>
          <li>          
          <a href="https://tsaccount.com/security" className="transition hover:text-indigo-900">Security</a>
          </li>
          </ul> 
        </div>
        <div className=" w-auto  items-center items-center ">
          <ul className=" items-center gap-2 text-[12px] leading-8 ">
            <li>
          < a href ="mailto:support@tsaccount.com" className=" transition hover:text-indigo-900 ">Contact Us</a>
          </li>
          <li>
            <a href="mailto:support@tsaccount.com" className="transition hover:text-indigo-900 ">Email Support</a>
          </li>
          <li>
            <a href="mailto:support@tsaccount.com" className="transition hover:text-indigo-900 ">Helps</a>
          </li>
          <li>
            <a herf="feadback">Feadback</a>
          </li>
          </ul>
        </div>

        <div className="w-auto  item-center   px-10  ">
        <h4 className="text-sm font-semibold text-slate-800 mb-10 text-center">Follow -TsAccount</h4>
        <div className=" w-auto flex gap-3 items-center  cursor-pointer" >
          <div className="w-8 h-8 rounded-full border-1 border-gray-500 bg-[url('C:\Users\tinku\Desktop\TsAccPro\frontend\src\assets\tsAcc-linkedin-logo.png')] bg-cover  hover: ">
            <a href="https://in.linkedin.com/in/tinku-prasad-choudhary-89027a295" target="_blank" rel="noopener noreferrer" className="block w-full h-full"></a>
          </div>
          <div className="w-8 h-8 rounded-full border-1 border-gray-500 bg-[url('C:\Users\tinku\Desktop\TsAccPro\frontend\src\assets\tsAcc-youtube-logo.png')] bg-cover bg-center">
            <a href="https://www.youtube.com/@tin" target="_blank" rel="noopener noreferrer" className="block w-full h-full"></a>  
          </div>
          <div className="w-8 h-8 rounded-full border-1 border-gray-500 bg-[url('C:\Users\tinku\Desktop\TsAccPro\frontend\src\assets\tsAcc-telegram-logo.png')]  bg-cover bg-center">
            <a href="https://t.me/tinkuprasad99" target="_blank" rel="noopener noreferrer" className="block w-full h-full"></a>
          </div>
          <div className="w-8 h-8 rounded-full border-1 border-gray-500 bg-[url('C:\Users\tinku\Desktop\TsAccPro\frontend\src\assets\tsAcc-github-logo.png')] bg-cover bg-center ">
            <a href="https://github.com/Tinkuprasad99" target="_blank" rel="noopener noreferrer" className="block w-full h-full"></a>
          </div>
          <div className="w-8 h-8 rounded-full border-1 border-gray-500 bg-[url('C:\Users\tinku\Desktop\TsAccPro\frontend\src\assets\tsAcc-facebook-logo.png')]  bg-cover bg-center">
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="block w-full h-full"></a>
          </div>
          <div className="w-8 h-8 rounded-full border-1 border-gray-500 bg-[url('C:\Users\tinku\Desktop\TsAccPro\frontend\src\assets\hd-twitter-x-new-logo-png-735811696672788haniphkh2j.png')] bg-cover bg-center  ">
            <a href="https://x.com/Tinkupr21848657" target="_blank" rel="noopener noreferrer" className="block w-full h-full"></a>
          </div>

        </div>
        </div>
        </div>
        
        

        <div className=" w-full flex items-center justify-center py-2">
          <p>© 2024 TsAccount. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}

function NotFoundPage({ onBackHome }) {
  return (
    <main className="mx-auto flex min-h-[65vh] w-full max-w-5xl items-center justify-center px-5 py-12 sm:px-8">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <p className="text-sm font-bold tracking-[0.16em] text-indigo-700">404 · NOT FOUND</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Page not found</h1>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          This feature page is planned for the future and is not available yet.
        </p>
        <button
          type="button"
          className="mt-7 inline-flex min-h-10 items-center rounded-lg bg-indigo-900 px-5 text-sm font-semibold text-white transition hover:bg-indigo-950 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-indigo-600"
          onClick={onBackHome}
        >
          Back to home
        </button>
      </section>
    </main>
  )
}




function App() {
  const [page, setPage] = useState(() => pageForPath(window.location.pathname))
  const [mode, setMode] = useState(() => (
    window.location.pathname === routes.adminSignup
      ? 'admin-setup'
      : window.location.pathname === routes.signup ? 'signup' : 'login'
  ))
  const [authPortal, setAuthPortal] = useState(() => (
    window.location.pathname === routes.adminLogin || window.location.pathname === routes.adminSignup
      ? 'admin'
      : 'manager'
  ))
  const [theme, setTheme] = useState('light')
  const [language, setLanguage] = useState('en')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.lang = language
  }, [theme, language])

  useEffect(() => {
    function syncRoute() {
      if (user) return
      const path = window.location.pathname
      const isAdminPath = path === routes.adminLogin || path === routes.adminSignup
      setPage(pageForPath(path))
      setMode(path === routes.adminSignup ? 'admin-setup' : path === routes.signup ? 'signup' : 'login')
      setAuthPortal(isAdminPath ? 'admin' : 'manager')
      setError('')
      setSuccessMessage('')
    }

    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [user])

  function openAuth(nextMode, portal = 'manager') {
    setMode(nextMode)
    setAuthPortal(portal)
    setPage('auth')
    navigate(portal === 'admin'
      ? routes.adminLogin
      : nextMode === 'signup' ? routes.signup : routes.managerLogin)
    setError('')
    setSuccessMessage('')
  }

  function openAdminSetup() {
    setMode('admin-setup')
    setAuthPortal('admin')
    setPage('auth')
    navigate(routes.adminSignup)
    setError('')
    setSuccessMessage('')
  }

  function openAbout() {
    setPage('about')
    navigate(routes.about)
    setError('')
    setSuccessMessage('')
  }

  async function handleAuthSubmit(credentials) {
    setError('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
      const endpoint = mode === 'admin-setup'
        ? '/api/admin/setup'
        : authPortal === 'admin'
          ? '/api/admin/login'
          : authPortal === 'manager'
            ? mode === 'signup' && credentials.role === 'admin'
              ? '/api/signup/admin/confirm'
              : mode === 'signup' ? '/api/signup' : '/api/manager/login'
            : '/api/manager/login'
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || `${mode === 'signup' ? 'Signup' : 'Login'} failed.`)
      }

      if (mode === 'admin-setup') {
        setUser(data.user)
        setToken(data.token)
        navigate(routes.admin, true)
      } else if (mode === 'signup') {
        const isAdminSignup = credentials.role === 'admin'
        setMode('login')
        setAuthPortal(isAdminSignup ? 'admin' : 'manager')
        navigate(isAdminSignup ? routes.adminLogin : routes.managerLogin, true)
        setSuccessMessage(isAdminSignup
          ? data.message || 'Administrator account created. You can now sign in.'
          : data.message || 'Manager signup submitted. An administrator must approve the account before sign in.')
      } else {
        setUser(data.user)
        setToken(data.token)
        navigate(dashboardPathFor(data.user.role), true)
      }

    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : `Unable to complete ${mode} request.`,
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (user) {
    return (
      <>
        <TopBar
          theme={theme}
          language={language}
          onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
          onLanguageChange={setLanguage}
        />
        <Dashboard
          user={user}
          token={token}
          onSignOut={() => {
            setUser(null)
            setToken('')
            setMode('login')
            setSuccessMessage('')
            setPage('home')
            navigate(routes.home, true)
          }}
        />
      </>
    )
  }

  const navMenus = getNavigationMenus(
    language,
    () => openAuth('login', 'manager'),
    () => openAuth('signup'),
    () => openAuth('login', 'admin'),
    openAbout,
  )

  return (

    <div className="app-page min-h-screen bg-slate-50 text-slate-800">
      <div className="sticky top-0 z-40 bg-slate-50">
        <TopBar
          theme={theme}
          language={language}
          onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
          onLanguageChange={setLanguage}
          onAdminSignIn={() => openAuth('login', 'admin')}
        />
        <header className="site-header mx-auto flex min-h-[50px] w-[calc(100%-2.5rem)] max-w-7xl items-center justify-between border-b border-slate-200 py-0 max-[760px]:py-[7px] sm:w-[calc(100%-4rem)] lg:w-[calc(100%-5rem)]">
        <button
          type="button"
          className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          onClick={() => {
            setPage('home')
            navigate(routes.home)
            setError('')
            setSuccessMessage('')
          }}
          aria-label="TsAccount home"
        >
          <span className="grid size-9 place-items-center rounded-[10px] bg-gradient-to-br from-indigo-600 to-orange-400 text-sm font-bold text-white shadow-md shadow-indigo-950/15" aria-hidden="true">Ts</span>
          <span className="font-bold">TsAccount</span>
        </button>

        {page === 'home' ? (
          <>
            <nav className="main-navigation flex w-[80%] items-center justify-between max-[760px]:hidden" aria-label="Main navigation">
              <div className="main-navigation-items ml-3 flex w-full items-center justify-around text-sm sm:mr-5 sm:gap-5">
                {navMenus.map((menu) => (
                  menu.href ? (
                    <a
                      key={menu.label}
                      className="nav-menu-trigger inline-flex items-center py-2 text-sm font-semibold text-slate-600 hover:underline hover:underline-offset-[5px]"
                      href={menu.href}
                    >
                      {menu.label}
                    </a>
                  ) : (
                    <NavigationMenu key={menu.label} label={menu.label} options={menu.options} />
                  )
                ))}
                <button type="button" className="manager-entry-button inline-flex min-h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border-0 bg-indigo-900 px-4 text-sm font-semibold text-white transition hover:bg-indigo-950 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-indigo-600" onClick={() => openAuth('login', 'manager')}>
                  For Manager
                </button>
              </div>
            </nav>
            <MobileNavigation menus={navMenus} onManagerSignIn={() => openAuth('login', 'manager')} />
          </>
        ) : (
          <button
            type="button"
            className="inline-flex min-h-9 items-center rounded-lg bg-indigo-900 px-4 text-xs font-semibold text-white transition hover:bg-indigo-950 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-indigo-600"
            onClick={() => {
              if (mode === 'signup') {
                openAuth('login')
              } else if (mode === 'admin-setup') {
                openAuth('login', 'admin')
              } else {
                setPage('home')
                navigate(routes.home)
                setError('')
                setSuccessMessage('')
              }
            }}
          >
            {mode === 'signup' ? 'Sign in' : mode === 'admin-setup' ? 'Admin sign in' : 'Home'}
          </button>
        )}
        </header>
      </div>

      {page === 'home' ? (
        <HomePage theme={theme} onManagerSignIn={() => openAuth('login', 'manager')} onManagerSignup={() => openAuth('signup', 'manager')} />
      ) : page === 'about' ? (
        <AboutPage
          onBackHome={() => {
            setPage('home')
            navigate(routes.home)
            setError('')
            setSuccessMessage('')
          }}
        />
      ) : page === 'not-found' ? (
        <NotFoundPage
          onBackHome={() => {
            setPage('home')
            navigate(routes.home)
          }}
        />
      ) : (
        mode === 'admin-setup' ? (
          <MainAdminSignupPage
            busy={isSubmitting}
            error={error}
            onSubmit={handleAuthSubmit}
            onCancel={() => openAuth('login', 'admin')}
          />
        ) : mode === 'signup'
          ? <SignupPage
              isSubmitting={isSubmitting}
              error={error}
              onSubmit={handleAuthSubmit}
              onOpenLogin={(role) => openAuth('login', role === 'admin' ? 'admin' : 'manager')}
            />
          : <LoginPage
              isSubmitting={isSubmitting}
              error={error}
              successMessage={successMessage}
              onSubmit={handleAuthSubmit}
              onOpenSignup={() => openAuth('signup', 'manager')}
              onOpenAdminSetup={openAdminSetup}
              portal={authPortal}
            />
      )}
    </div>
  )
}

export default App
