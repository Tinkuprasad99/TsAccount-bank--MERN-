import { languageOptions, uiText } from '../i18n.js'

function TopBar({ theme, onToggleTheme, language, onLanguageChange, onAdminSignIn }) {
  const text = uiText[language]

  return (
    <div className="utility-bar min-h-8 border-b border-[#626b67] bg-white text-[#64716b] max-[760px]:min-h-7">
      <div className="utility-bar-inner mx-auto flex min-h-[38px] w-[min(1280px,calc(100%-48px))] items-center justify-between gap-4 max-[760px]:min-h-7 max-[760px]:gap-2 max-[760px]:w-[calc(100%-28px)]">
        <span className="utility-demo-label whitespace-nowrap text-[10px] font-semibold max-[760px]:text-[8px]">{text.demo}</span>
        <div className="utility-controls flex shrink-0 items-center gap-[17px] max-[760px]:gap-1.5">
          {onAdminSignIn && (
            <button type="button" className="utility-admin-entry inline-flex min-h-7 items-center gap-[5px] rounded-[4px] border border-[#d5dce7] bg-white px-2 py-[3px] text-[10px] font-bold text-indigo-800 hover:border-indigo-300 hover:bg-indigo-50 focus-visible:border-indigo-300 focus-visible:bg-indigo-50 max-[760px]:min-h-6 max-[760px]:gap-1 max-[760px]:px-1 max-[760px]:py-0 max-[760px]:text-[9px]" onClick={onAdminSignIn}>
              <svg className="size-[10px] fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 10V7a5 5 0 0 1 10 0v3M6 10h12v10H6z" />
                <path d="M12 14v2" />
              </svg>
              <span>TS Admin</span>
            </button>
          )}
          <button
            type="button"
            className="utility-theme-toggle inline-flex min-h-6 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-2xl border border-gray-400 bg-transparent px-2 text-[10px] text-inherit hover:border-gray-600 hover:text-gray-400 focus-visible:underline focus-visible:underline-offset-[3px] max-[760px]:px-1.5 max-[760px]:text-[9px]"
            aria-label={theme === 'dark' ? text.lightMode : text.darkMode}
            aria-pressed={theme === 'dark'}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? (
              <svg className="size-3 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg className="size-3 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.463.402.807a6.5 6.5 0 0 0 8.268 8.268c.344-.215.829-.003.803.397Z" />
              </svg>
            )}
            {theme === 'dark' ? text.lightMode : text.darkMode}
          </button>
          
          <label className="utility-language flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[10px] max-[760px]:gap-[3px] max-[760px]:text-[9px]">
            <span>{text.language}</span>
            <select
              className="max-w-[116px] cursor-pointer border-0 bg-transparent py-1 text-[10px] text-inherit max-[760px]:max-w-[78px] max-[760px]:py-0 max-[760px]:text-[9px]"
              value={language}
              onChange={(event) => onLanguageChange(event.target.value)}
              aria-label={text.language}
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  )
}

export default TopBar
