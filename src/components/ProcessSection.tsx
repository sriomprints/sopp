import { PROCESS_STEPS } from '../data/content';
import { Reveal } from './Reveal';

export function ProcessSection() {
  return (
    <section id="process" className="relative bg-[#0A0B0D] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <Reveal>
          <div className="max-w-3xl pb-14 md:pb-20">
            <p className="mb-4 text-[13px] font-medium tracking-[0.02em] text-[#D8A96B]">
              Workflow
            </p>
            <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[#F5F3EE]">
              Design. Print. Deliver.
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 border-t border-[#F5F3EE]/12 md:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, idx) => (
            <Reveal key={step.number} delay={idx * 70}>
              <div className="group flex h-full flex-col justify-between border-b border-[#F5F3EE]/12 py-10 transition-colors duration-300 hover:border-[#D8A96B]/60 md:px-6 md:first:pl-0 md:last:pr-0 lg:border-b-0 lg:border-r lg:border-[#F5F3EE]/10 lg:last:border-r-0 lg:pt-12 lg:pb-6">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-[13px] tabular-nums text-[#D8A96B]">
                      {step.number}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#8EA2B8]">
                      {step.timing}
                    </span>
                  </div>

                  <h3 className="mt-8 font-display text-[24px] font-normal tracking-[-0.02em] text-[#F5F3EE]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.65] text-[#9FA8B4]">
                    {step.description}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="mt-10 h-px w-full origin-left scale-x-100 bg-[#F5F3EE]/12 transition-colors duration-300 group-hover:bg-[#D8A96B]/70"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
