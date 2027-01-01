import { useEffect, useRef, useState } from 'react';
import { PROOF_STATS, WHY_ITEMS } from '../data/content';
import { Reveal } from './Reveal';

function AnimatedNumber({ target, prefix = '', suffix = '' }: { target: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return;
    }

    let triggered = false;
    let raf = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !triggered) {
            triggered = true;
            const start = performance.now();
            const duration = 900;
            const from = Math.max(0, Math.floor(target * 0.4));
            const step = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              setDisplay(Math.round(from + (target - from) * eased));
              if (t < 1) raf = window.requestAnimationFrame(step);
            };
            raf = window.requestAnimationFrame(step);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [target]);

  return (
    <span ref={ref} className="font-display tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function ProofSection() {
  return (
    <section id="why" className="relative bg-[#141B24] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <Reveal>
          <div className="max-w-3xl pb-14 md:pb-16">
            <p className="mb-4 text-[13px] font-medium tracking-[0.02em] text-[#D8A96B]">
              Why Sriom
            </p>
            <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[#F5F3EE]">
              What manufacturers get with us.
            </h2>
          </div>
        </Reveal>

        {/* Quantified proof strip immediately adjacent to manufacturer commitments */}
        <Reveal delay={60}>
          <div className="grid grid-cols-1 gap-10 border-t border-b border-[#F5F3EE]/16 py-12 sm:grid-cols-3 md:py-14">
            {PROOF_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <div className="text-[clamp(3.25rem,6vw,5.25rem)] font-normal leading-none tracking-[-0.04em] text-[#F5F3EE]">
                  <AnimatedNumber
                    target={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </div>
                <p className="mt-4 text-[16px] font-medium text-[#F5F3EE]">
                  {stat.label}
                </p>
                <p className="mt-1 text-[13px] text-[#B4C0CE]">
                  {stat.detail}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <dl className="mt-10 grid grid-cols-1 md:grid-cols-2 md:gap-x-14">
          {WHY_ITEMS.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 50}>
              <div className="flex flex-col gap-3 border-b border-[#F5F3EE]/14 py-9 sm:flex-row sm:items-baseline sm:gap-8">
                <span className="font-mono text-[12px] tabular-nums text-[#D8A96B] shrink-0">
                  {item.index}
                </span>
                <div className="space-y-2.5">
                  <dt className="font-display text-[24px] font-normal tracking-[-0.015em] text-[#F5F3EE]">
                    {item.title}
                  </dt>
                  <dd className="text-[15px] leading-[1.65] text-[#CBD4DF]">
                    {item.description}
                  </dd>
                </div>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
