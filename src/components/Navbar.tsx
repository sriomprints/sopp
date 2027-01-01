import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../data/content';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, y / maxScroll)));
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ease-expo ${
        scrolled || menuOpen
          ? 'bg-[#0A0B0D]/88 backdrop-blur-md border-b border-[#F5F3EE]/10'
          : 'bg-gradient-to-b from-[#0A0B0D]/80 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 md:h-20 md:px-10">
        {/* Zone 1: Single-element brand wordmark (actual Sriom logo) */}
        <a
          href="#top"
          onClick={() => setMenuOpen(false)}
          className="shrink-0 whitespace-nowrap opacity-95 transition-opacity duration-200 hover:opacity-100"
          aria-label={BRAND.name}
        >
          <img
            src={BRAND.logoSrc}
            alt={BRAND.name}
            referrerPolicy="no-referrer"
            className="block h-8 w-auto brightness-0 invert md:h-9"
          />
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 text-[14px] font-medium text-[#9FA8B4] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#F5F3EE]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D8A96B] transition-transform duration-300 ease-expo group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle) */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#contact"
            className="hidden items-center justify-center rounded-md bg-[#D8A96B] px-4 py-2 text-[13px] font-semibold text-[#0A0B0D] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#E5BA82] md:inline-flex"
          >
            Request Quote
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#F5F3EE]/15 text-[#F5F3EE] transition-colors hover:border-[#D8A96B]/60 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll reading progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[#D8A96B]/85 transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="border-t border-[#F5F3EE]/10 bg-[#0A0B0D]/96 px-6 py-5 backdrop-blur-lg md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-between border-b border-[#F5F3EE]/8 text-[15px] font-medium text-[#F5F3EE]/90 transition-colors hover:text-[#D8A96B]"
              >
                <span>{link.label}</span>
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#D8A96B] px-5 text-[14px] font-semibold text-[#0A0B0D] transition-colors hover:bg-[#E5BA82]"
            >
              Request Quote
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
