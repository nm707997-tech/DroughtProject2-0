import { useState } from 'react';
import { AquiferLab } from './components/AquiferLab';
import { Footer } from './components/Footer';
import { HarvestCalculator } from './components/HarvestCalculator';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MethodsExplorer } from './components/MethodsExplorer';
import { RegionalAtlas } from './components/RegionalAtlas';

export default function App() {
  const [selectedDistrictId, setSelectedDistrictId] = useState('hyderabad');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectDistrictForCalculator = (districtId: string) => {
    setSelectedDistrictId(districtId);
    scrollToSection('calculator');
  };

  return (
    <div className="min-h-screen bg-[#F6F8F9] text-[#102029]">
      <Header onNavigateCalculator={() => scrollToSection('calculator')} />
      <main>
        <Hero
          onNavigateCalculator={() => scrollToSection('calculator')}
          onNavigateAquifer={() => scrollToSection('aquifer-lab')}
        />
        <MethodsExplorer />
        <AquiferLab />
        <HarvestCalculator
          selectedDistrictId={selectedDistrictId}
          onDistrictChange={setSelectedDistrictId}
        />
        <RegionalAtlas
          selectedDistrictId={selectedDistrictId}
          onSelectDistrictForCalculator={handleSelectDistrictForCalculator}
        />
      </main>
      <Footer />
    </div>
  );
}
