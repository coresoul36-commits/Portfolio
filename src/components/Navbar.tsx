import { useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { PROFILE } from '../data/profile';

interface NavbarProps {
  onOpenAdmin: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#education', label: 'Credentials' },
  { href: '#contact', label: 'Contact' },
];

export function Navbar({ onOpenAdmin, theme, onToggleTheme }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#fcfdff]/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090d16]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          className="font-display text-2xl font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 dark:text-white"
        >
          {PROFILE.name.split(' ')[0]}
          <span className="text-blue-600 dark:text-blue-400">.</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 decoration-blue-600 underline-offset-4 transition-colors duration-150 hover:text-blue-600 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-slate-300 dark:decoration-blue-400 dark:hover:text-blue-400 dark:focus-visible:outline-blue-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex h-9 items-center justify-center rounded-full bg-blue-600 px-5 text-xs font-semibold tracking-wide text-white shadow-sm shadow-blue-600/20 transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-400 dark:text-slate-950"
          >
            Admin Portal
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 transition-colors hover:border-blue-300 hover:bg-blue-50/50 md:hidden dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-[#fcfdff] px-4 py-5 md:hidden dark:border-slate-800 dark:bg-[#0e1422]">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {[
              { href: '#home', label: 'Home' },
              { href: '#about', label: 'About' },
              { href: '#skills', label: 'Skills' },
              { href: '#projects', label: 'Projects' },
              { href: '#education', label: 'Education' },
              { href: '#experience', label: 'Experience' },
              { href: '#certifications', label: 'Certifications' },
              { href: '#contact', label: 'Contact' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-blue-400"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 flex flex-col gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <a
                href={PROFILE.cvUrl}
                download={PROFILE.cvFilename}
                onClick={handleNavClick}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#151e30] dark:text-slate-100"
              >
                <Download className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                Download CV
              </a>
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#151e30] dark:text-slate-100"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    Dark Mode
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAdmin();
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-blue-600 px-4 text-sm font-semibold text-white dark:bg-blue-500 dark:text-slate-950"
              >
                Admin Portal
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
