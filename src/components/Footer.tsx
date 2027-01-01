import { Download } from 'lucide-react';
import { useState } from 'react';
import { BRAND, NAV_LINKS } from '../data/content';

export function Footer() {
  const [downloading, setDownloading] = useState(false);
  const showDownload =
    typeof window !== 'undefined' && window.location.hostname.endsWith('.run.app');

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch('/downloads/sriom-website.html');
      if (!res.ok) throw new Error('Failed to load file');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      window.location.href = '/downloads/sriom-website.html';
    } finally {
      setDownloading(false);
    }
  };

  return (
    <footer className="border-t border-[#F5F3EE]/10 bg-[#0A0B0D] py-14 md:py-16">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-4">
            <a href="#top" className="inline-block" aria-label={BRAND.name}>
              <img
                src={BRAND.logoSrc}
                alt={BRAND.name}
                referrerPolicy="no-referrer"
                className="h-9 w-auto brightness-0 invert"
              />
            </a>
            <address className="mt-5 not-italic text-[14px] leading-[1.7] text-[#9FA8B4]">
              {BRAND.addressLines[0]}
              <br />
              {BRAND.addressLines[1]}
              <br />
              {BRAND.hours}
            </address>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-3 text-[14px] text-[#9FA8B4] md:col-span-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="w-fit transition-colors duration-200 hover:text-[#F5F3EE]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              className="w-fit transition-colors duration-200 hover:text-[#F5F3EE]"
            >
              Contact
            </a>
          </nav>

          <div className="flex flex-col gap-2.5 text-[14px] text-[#9FA8B4] md:col-span-3">
            <a
              href={BRAND.phoneHref}
              className="w-fit font-mono tabular-nums transition-colors duration-200 hover:text-[#D8A96B]"
            >
              {BRAND.phoneDisplay}
            </a>
            <a
              href={BRAND.emailHref}
              className="w-fit transition-colors duration-200 hover:text-[#D8A96B]"
            >
              {BRAND.email}
            </a>
            <a
              href={BRAND.websiteHref}
              target="_blank"
              rel="noreferrer"
              className="w-fit transition-colors duration-200 hover:text-[#D8A96B]"
            >
              {BRAND.websiteDisplay}
            </a>
          </div>

          <div className="flex flex-col gap-4 text-[13px] text-[#6E7784] md:col-span-2 md:items-end md:text-right">
            <p>{BRAND.copyright}</p>
            {showDownload && (
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex w-fit items-center gap-2 rounded-md border border-[#D8A96B]/45 px-3.5 py-2 text-[12px] font-medium text-[#D8A96B] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#D8A96B] hover:text-[#0A0B0D] disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloading ? 'Preparing…' : 'Download index.html'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
