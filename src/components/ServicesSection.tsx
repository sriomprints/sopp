import { useState } from 'react';
import { ADDITIONAL_APPS, APP_SERVICES, DESIGN_SERVICES } from '../data/content';
import { Reveal } from './Reveal';

type ServiceTab = 'design' | 'apps';

export function ServicesSection() {
  const [activeTab, setActiveTab] = useState<ServiceTab>('design');

  const items = activeTab === 'design' ? DESIGN_SERVICES : APP_SERVICES;
  const leadText =
    activeTab === 'design'
      ? 'Identity, print and digital design, produced press-ready by people who understand how it will be printed.'
      : 'Off-the-shelf or custom-built software to run orders, stock and customers.';

  return (
    <section id="services" className="relative bg-[#0D1014] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 pb-12 lg:flex-row lg:items-end md:pb-16">
            <div className="max-w-3xl">
              <p className="mb-4 text-[13px] font-medium tracking-[0.02em] text-[#D8A96B]">
                Capabilities
              </p>
              <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[#F5F3EE]">
                Design and software, under the same roof.
              </h2>
            </div>

            {/* Clean interactive segmented tab control */}
            <div
              role="tablist"
              aria-label="Service discipline"
              className="inline-flex shrink-0 self-start rounded-md border border-[#F5F3EE]/12 bg-[#14171D] p-1 lg:self-end"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'design'}
                onClick={() => setActiveTab('design')}
                className={`rounded px-4 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  activeTab === 'design'
                    ? 'bg-[#D8A96B] text-[#0A0B0D]'
                    : 'text-[#9FA8B4] hover:text-[#F5F3EE]'
                }`}
              >
                Design studio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'apps'}
                onClick={() => setActiveTab('apps')}
                className={`rounded px-4 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  activeTab === 'apps'
                    ? 'bg-[#D8A96B] text-[#0A0B0D]'
                    : 'text-[#9FA8B4] hover:text-[#F5F3EE]'
                }`}
              >
                Business apps
              </button>
            </div>
          </div>
        </Reveal>

        <div key={activeTab} className="animate-fade-up">
          <p className="mb-10 max-w-xl text-[16px] leading-[1.65] text-[#A3AAB5]">
            {leadText}
          </p>

          <dl className="grid grid-cols-1 border-t border-[#F5F3EE]/10 md:grid-cols-2 md:gap-x-12">
            {items.map((entry) => (
              <div
                key={entry.title}
                className="flex flex-col gap-3 border-b border-[#F5F3EE]/10 py-8 transition-colors duration-200 hover:border-[#D8A96B]/45 sm:flex-row sm:items-baseline sm:gap-8"
              >
                <span className="font-mono text-[12px] tabular-nums text-[#D8A96B] shrink-0">
                  {entry.index}
                </span>
                <div className="space-y-2">
                  <dt className="font-display text-[22px] font-normal tracking-[-0.015em] text-[#F5F3EE]">
                    {entry.title}
                  </dt>
                  <dd className="text-[15px] leading-[1.6] text-[#9FA8B4]">
                    {entry.description}
                  </dd>
                </div>
              </div>
            ))}
          </dl>

          {activeTab === 'apps' && (
            <p className="mt-8 max-w-4xl text-[14px] leading-[1.7] text-[#8EA2B8]">
              <span className="text-[#DCE1E8]">Also built for every business: </span>
              {ADDITIONAL_APPS}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
