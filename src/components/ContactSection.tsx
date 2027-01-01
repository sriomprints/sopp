import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Mail, Phone, MapPin, Clock, ArrowRight } from 'lucide-react';
import { BRAND, QUOTE_PRODUCTS } from '../data/content';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  selectedProduct: string;
  selectionTimestamp: number;
}

interface FormState {
  name: string;
  company: string;
  phone: string;
  email: string;
  product: string;
  quantity: string;
  specifications: string;
}

export function ContactSection({ selectedProduct, selectionTimestamp }: ContactSectionProps) {
  const [form, setForm] = useState<FormState>({
    name: '',
    company: '',
    phone: '',
    email: '',
    product: selectedProduct || QUOTE_PRODUCTS[0],
    quantity: '',
    specifications: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!selectedProduct) return;
    setForm((prev) => ({ ...prev, product: selectedProduct }));
    setSubmitted(false);
    if (selectionTimestamp > 0) {
      const timer = window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [selectedProduct, selectionTimestamp]);

  const buildRequestBody = () =>
    [
      `Name: ${form.name.trim()}`,
      `Company: ${form.company.trim() || '—'}`,
      `Phone: ${form.phone.trim()}`,
      `Email: ${form.email.trim() || '—'}`,
      `Product: ${form.product}`,
      `Quantity: ${form.quantity.trim() || '—'}`,
      `Specifications: ${form.specifications.trim() || '—'}`,
    ].join('\n');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }

    setError(null);
    setSubmitted(true);
    const body = buildRequestBody();
    const subject = `Quote request — ${form.product}`;
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildRequestBody());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="relative bg-[#0D1014] py-24 md:py-32 border-t border-[#F5F3EE]/8">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Left column: headline + direct facility contact details */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="mb-4 text-[13px] font-medium tracking-[0.02em] text-[#D8A96B]">
                Get a quote
              </p>
              <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[#F5F3EE]">
                Tell us what you need.
              </h2>
              <p className="mt-6 max-w-md text-[16px] leading-[1.65] text-[#A3AAB5]">
                One working day for a response. Include dimensions, board and quantity for the fastest rate.
              </p>

              <div className="mt-12 space-y-6 border-t border-[#F5F3EE]/10 pt-8 text-[15px]">
                <a
                  href={BRAND.phoneHref}
                  className="group flex items-start gap-4 text-[#DCE1E8] transition-colors hover:text-[#D8A96B]"
                >
                  <Phone className="mt-1 h-4 w-4 shrink-0 text-[#D8A96B]" />
                  <div>
                    <span className="block font-mono text-[15px] tabular-nums">{BRAND.phoneDisplay}</span>
                    <span className="text-[13px] text-[#9FA8B4]">Call the floor directly</span>
                  </div>
                </a>

                <a
                  href={BRAND.emailHref}
                  className="group flex items-start gap-4 text-[#DCE1E8] transition-colors hover:text-[#D8A96B]"
                >
                  <Mail className="mt-1 h-4 w-4 shrink-0 text-[#D8A96B]" />
                  <div>
                    <span className="block">{BRAND.email}</span>
                    <span className="text-[13px] text-[#9FA8B4]">Send dielines or artwork briefs</span>
                  </div>
                </a>

                <div className="flex items-start gap-4 text-[#DCE1E8]">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#D8A96B]" />
                  <address className="not-italic text-[#A3AAB5]">
                    {BRAND.addressLines[0]}
                    <br />
                    {BRAND.addressLines[1]}
                  </address>
                </div>

                <div className="flex items-start gap-4 text-[#DCE1E8]">
                  <Clock className="mt-1 h-4 w-4 shrink-0 text-[#D8A96B]" />
                  <span className="text-[#A3AAB5]">{BRAND.hours}</span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right column: minimalist validated quote form */}
          <div className="lg:col-span-7">
            <Reveal delay={90}>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="grid grid-cols-1 gap-x-8 gap-y-7 bg-[#12161D] p-6 border border-[#F5F3EE]/10 sm:grid-cols-2 md:p-10"
              >
                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-[#CBD4DF]">
                    Name <span className="text-[#D8A96B]">*</span>
                  </span>
                  <input
                    ref={nameInputRef}
                    name="Name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="min-h-[44px] border-0 border-b border-[#F5F3EE]/20 bg-transparent px-0 py-2 text-[15px] text-[#F5F3EE] placeholder:text-[#6E7784] transition-colors focus:border-[#D8A96B] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-[#CBD4DF]">Company</span>
                  <input
                    name="Company"
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="Business name"
                    className="min-h-[44px] border-0 border-b border-[#F5F3EE]/20 bg-transparent px-0 py-2 text-[15px] text-[#F5F3EE] placeholder:text-[#6E7784] transition-colors focus:border-[#D8A96B] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-[#CBD4DF]">
                    Phone <span className="text-[#D8A96B]">*</span>
                  </span>
                  <input
                    name="Phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 ..."
                    className="min-h-[44px] border-0 border-b border-[#F5F3EE]/20 bg-transparent px-0 py-2 font-mono text-[15px] tabular-nums text-[#F5F3EE] placeholder:font-sans placeholder:text-[#6E7784] transition-colors focus:border-[#D8A96B] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-[#CBD4DF]">Email</span>
                  <input
                    name="Email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    className="min-h-[44px] border-0 border-b border-[#F5F3EE]/20 bg-transparent px-0 py-2 text-[15px] text-[#F5F3EE] placeholder:text-[#6E7784] transition-colors focus:border-[#D8A96B] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-[#CBD4DF]">Product</span>
                  <select
                    name="Product"
                    value={form.product}
                    onChange={(e) => setForm({ ...form, product: e.target.value })}
                    className="min-h-[44px] border-0 border-b border-[#F5F3EE]/20 bg-[#12161D] px-0 py-2 text-[15px] text-[#F5F3EE] transition-colors focus:border-[#D8A96B] focus:outline-none"
                  >
                    {QUOTE_PRODUCTS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#12161D] text-[#F5F3EE]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-[#CBD4DF]">Quantity</span>
                  <input
                    name="Quantity"
                    type="text"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="e.g. 5,000 units"
                    className="min-h-[44px] border-0 border-b border-[#F5F3EE]/20 bg-transparent px-0 py-2 font-mono text-[15px] tabular-nums text-[#F5F3EE] placeholder:font-sans placeholder:text-[#6E7784] transition-colors focus:border-[#D8A96B] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-2 sm:col-span-2">
                  <span className="text-[13px] font-medium text-[#CBD4DF]">Specifications</span>
                  <textarea
                    name="Specifications"
                    rows={3}
                    value={form.specifications}
                    onChange={(e) => setForm({ ...form, specifications: e.target.value })}
                    placeholder="Dimensions (L × W × H), ply or GSM, finish, printing colours, target delivery date..."
                    className="border-0 border-b border-[#F5F3EE]/20 bg-transparent px-0 py-2 text-[15px] leading-relaxed text-[#F5F3EE] placeholder:text-[#6E7784] transition-colors focus:border-[#D8A96B] focus:outline-none resize-none"
                  />
                </label>

                {error && (
                  <p role="alert" className="text-[13px] font-medium text-[#F2997A] sm:col-span-2">
                    {error}
                  </p>
                )}

                {submitted && (
                  <div
                    role="status"
                    className="flex flex-col gap-3 border border-[#D8A96B]/40 bg-[#D8A96B]/10 p-4 text-[14px] text-[#F5F3EE] sm:col-span-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span>
                      Your email draft is ready to send to {BRAND.email}. Press send in your email app.
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#D8A96B]/50 px-3 py-1.5 text-[12px] font-medium text-[#D8A96B] whitespace-nowrap transition-colors hover:bg-[#D8A96B] hover:text-[#0A0B0D]"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Copied brief' : 'Copy brief'}</span>
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2.5 rounded-md bg-[#D8A96B] px-6 py-3 text-[14px] font-semibold text-[#0A0B0D] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#E5BA82]"
                  >
                    <span>Send quote request</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="text-[13px] text-[#8EA2B8]">
                    Opens your email app with the request filled in.
                  </p>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
