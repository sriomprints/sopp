import { ArrowUpRight } from 'lucide-react';
import { PRODUCTS } from '../data/content';
import { CorrugatedFluteVisual, DuplexBoxVisual, StickerLabelVisual } from './ProductVisuals';
import { Reveal } from './Reveal';

interface ProductsSectionProps {
  onSelectProduct: (productName: string) => void;
}

export function ProductsSection({ onSelectProduct }: ProductsSectionProps) {
  const renderVisual = (id: 'corrugated' | 'duplex' | 'labels') => {
    switch (id) {
      case 'corrugated':
        return <CorrugatedFluteVisual />;
      case 'duplex':
        return <DuplexBoxVisual />;
      case 'labels':
        return <StickerLabelVisual />;
    }
  };

  return (
    <section id="products" className="relative bg-[#0A0B0D] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <Reveal>
          <div className="max-w-3xl pb-14 md:pb-20">
            <p className="mb-4 text-[13px] font-medium tracking-[0.02em] text-[#D8A96B]">
              Packaging manufacturing
            </p>
            <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[#F5F3EE]">
              The full packaging range, from one supplier.
            </h2>
          </div>
        </Reveal>

        <div className="divide-y divide-[#F5F3EE]/10 border-t border-b border-[#F5F3EE]/10">
          {PRODUCTS.map((product, idx) => (
            <Reveal key={product.id} delay={idx * 70}>
              <article className="grid grid-cols-1 items-stretch gap-10 py-12 md:py-16 lg:grid-cols-12 lg:gap-12">
                {/* Editorial copy & specs */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-[13px] tabular-nums text-[#D8A96B]">
                        {product.index}.
                      </span>
                      <h3 className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-normal leading-[1.15] tracking-[-0.02em] text-[#F5F3EE]">
                        {product.name}
                      </h3>
                    </div>

                    <p className="mt-5 max-w-[440px] text-[16px] leading-[1.65] text-[#A3AAB5]">
                      {product.description}
                    </p>

                    <ul className="mt-7 grid grid-cols-1 gap-2.5 border-t border-[#F5F3EE]/8 pt-6 sm:grid-cols-2">
                      {product.specs.map((spec) => (
                        <li
                          key={spec}
                          className="text-[14px] text-[#DCE1E8]"
                        >
                          {spec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.optionValue)}
                      className="group inline-flex items-center gap-2 border-b border-[#D8A96B]/70 pb-1 text-[14px] font-medium text-[#D8A96B] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#F5F3EE] hover:text-[#F5F3EE]"
                    >
                      <span>{product.ctaLabel}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </div>

                {/* Live interactive engineering diagram */}
                <div className="lg:col-span-7">
                  {renderVisual(product.id)}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
