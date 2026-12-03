import { useState } from 'react'

function NavigationMenu({ label, options }) {
  const [isOpen, setIsOpen] = useState(false)

  function closeMenu() {
    setIsOpen(false)
  }

  return (
    <div
      className="nav-dropdown relative flex min-h-[50px] items-center"
      onMouseEnter={() => {
        setIsOpen(true)
      }}
      onMouseLeave={closeMenu}
    >
      <button
        type="button"
        className="nav-menu-trigger relative inline-flex cursor-pointer items-center border-0 bg-transparent py-2 text-sm font-semibold text-slate-600 hover:underline hover:underline-offset-[5px] focus-visible:underline focus-visible:underline-offset-[5px]"
        aria-controls={`menu-${label.toLowerCase()}`}
        aria-expanded={isOpen}
        onKeyDown={(event) => {
          if (event.key === 'Escape') closeMenu()
        }}
      >
        {label}
      </button>
      <div
        id={`menu-${label.toLowerCase()}`}
        className={`nav-options-panel absolute left-1/2 top-full z-20 w-[min(200px,calc(100vw-32px))] -translate-x-1/2 bg-white p-[9px] transition-none ${isOpen ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-[7px] opacity-0 pointer-events-none'}`}
        role="region"
        aria-hidden={!isOpen}
        aria-label={`${label} options`}
      >
        <p className="nav-panel-heading mx-[10px] mb-[7px] mt-[3px] text-[8px] font-semibold text-[#87938d]">{label} options</p>
        <div className="nav-options-grid grid gap-0.5">
          {options.map((option) => (
            option.href ? (
              <a
                key={option.title}
                className="nav-panel-option grid w-full grid-cols-1 gap-1 bg-transparent px-[10px] py-2 text-left text-[#33423b] hover:underline hover:underline-offset-4 focus-visible:underline focus-visible:underline-offset-4"
                href={option.href}
                tabIndex={isOpen ? 0 : -1}
                onClick={closeMenu}
              >
                <span className="grid gap-1"><strong className="text-[10px] font-bold">{option.title}</strong><small className="text-[9px] text-[#85918b]">{option.description}</small></span>
              </a>
            ) : (
              <button
                key={option.title}
                type="button"
                className="nav-panel-option grid w-full grid-cols-1 gap-1 bg-transparent px-[10px] py-2 text-left text-[#33423b] hover:underline hover:underline-offset-4 focus-visible:underline focus-visible:underline-offset-4"
                tabIndex={isOpen ? 0 : -1}
                onClick={() => {
                  closeMenu()
                  option.onSelect?.()
                }}
              >
                <span className="grid gap-1"><strong className="text-[10px] font-bold">{option.title}</strong><small className="text-[9px] text-[#85918b]">{option.description}</small></span>
              </button>
            )
          ))}
        </div>
      </div>
    </div>
  )
}

export default NavigationMenu
