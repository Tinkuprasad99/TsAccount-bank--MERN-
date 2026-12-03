import { useState } from 'react'

function MobileNavigation({ menus, onManagerSignIn }) {
  const [isOpen, setIsOpen] = useState(false)

  function closeMenu() {
    setIsOpen(false)
  }

  return (
    <div
      className="mobile-navigation relative ml-auto hidden max-[760px]:block"
      onKeyDown={(event) => {
        if (event.key === 'Escape') closeMenu()
      }}
    >
      <button
        type="button"
        className="mobile-menu-toggle grid size-[42px] cursor-pointer place-items-center border-0 bg-transparent"
        aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation-panel"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="hamburger-lines grid gap-1" aria-hidden="true">
          <i className="block h-0.5 w-[19px] bg-[#285d4a]" />
          <i className="block h-0.5 w-[19px] bg-[#285d4a]" />
          <i className="block h-0.5 w-[19px] bg-[#285d4a]" />
        </span>
      </button>
      {isOpen && (
        <nav
          id="mobile-navigation-panel"
          className="mobile-navigation-panel absolute right-0 top-[calc(100%+8px)] z-30 max-h-[min(76vh,620px)] w-[min(290px,calc(100vw-28px))] overflow-auto bg-white px-[13px] py-2"
          aria-label="Mobile navigation"
        >
          <ul className="mobile-navigation-tree m-0 list-none p-0">
            <li>
              <button
                type="button"
                className="my-1 inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center rounded-md border-0 bg-indigo-900 px-3 text-xs font-semibold text-white transition hover:bg-indigo-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                onClick={() => {
                  closeMenu()
                  onManagerSignIn()
                }}
              >
                For Manager
              </button>
            </li>
            {menus.slice(1).map((menu) => (
              <li key={menu.label}>
                <details className="group">
                  <summary className="flex min-h-[43px] cursor-pointer list-none items-center text-xs font-bold text-[#334940] hover:underline hover:underline-offset-4 group-open:underline group-open:underline-offset-4 [&::-webkit-details-marker]:hidden">{menu.label}</summary>
                  <ul className="mobile-navigation-children mb-[10px] ml-[14px] grid list-none gap-[3px] p-0 pl-[10px]">
                    {menu.options.map((option) => (
                      <li key={option.title}>
                        {option.href ? (
                          <a className="relative flex min-h-[43px] w-full items-center gap-0 px-[5px] py-1.5 text-left text-[#4a5b53] no-underline hover:underline hover:underline-offset-4" href={option.href} onClick={closeMenu}>
                            <span className="grid gap-[3px]"><strong className="text-[10px] font-bold">{option.title}</strong><small className="text-[8px] text-[#85928c]">{option.description}</small></span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="relative flex min-h-[43px] w-full cursor-pointer items-center gap-0 border-0 bg-transparent px-[5px] py-1.5 text-left text-[#4a5b53] hover:underline hover:underline-offset-4"
                            onClick={() => {
                              closeMenu()
                              option.onSelect?.()
                            }}
                          >
                            <span className="grid gap-[3px]"><strong className="text-[10px] font-bold">{option.title}</strong><small className="text-[8px] text-[#85928c]">{option.description}</small></span>
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}

export default MobileNavigation
