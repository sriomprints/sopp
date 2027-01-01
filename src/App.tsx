import { useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroScrollVideo } from './components/HeroScrollVideo';
import { Navbar } from './components/Navbar';
import { ProcessSection } from './components/ProcessSection';
import { ProductsSection } from './components/ProductsSection';
import { ProofSection } from './components/ProofSection';
import { ServicesSection } from './components/ServicesSection';

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState('Corrugated cartons');
  const [selectionTimestamp, setSelectionTimestamp] = useState(0);

  const handleSelectProduct = (productName: string) => {
    setSelectedProduct(productName);
    setSelectionTimestamp(Date.now());
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#F5F3EE]">
      <Navbar />
      <main>
        <HeroScrollVideo />
        <ProductsSection onSelectProduct={handleSelectProduct} />
        <ServicesSection />
        <ProofSection />
        <ProcessSection />
        <ContactSection
          selectedProduct={selectedProduct}
          selectionTimestamp={selectionTimestamp}
        />
      </main>
      <Footer />
    </div>
  );
}
