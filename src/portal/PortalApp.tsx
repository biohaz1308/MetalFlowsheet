import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ModuleCatalog, hasModuleAccess } from './components/ModuleCatalog';
import { TechSheetModal } from './components/TechSheetModal';
import { AboutSection } from './components/AboutSection';
import { PricingSection } from './components/PricingSection';
import { CheckoutModal } from './components/CheckoutModal';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { PortalAuthModal } from './components/PortalAuthModal';
import { AccountModal } from './components/AccountModal';
import { ExternalLaunchModal } from './components/ExternalLaunchModal';
import { EngineeringModule } from '../data/modules';
import {
  PRICING_PLANS,
  PricingPlan,
  BillingCycle,
  CurrencyCode,
} from '../data/plans';
import { useAuth } from '../context/AuthContext';

interface PortalAppProps {
  onNavigate: (path: string) => void;
}

export const PortalApp: React.FC<PortalAppProps> = ({ onNavigate }) => {
  const { user, upgradePlan } = useAuth();
  const effectivePlan = user?.plan ?? 'free';

  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [techSheetModule, setTechSheetModule] = useState<EngineeringModule | null>(null);
  const [launchModalState, setLaunchModalState] = useState<{
    module: EngineeringModule | null;
    mode: 'launch' | 'upgrade' | null;
  }>({ module: null, mode: null });
  const [checkoutPlan, setCheckoutPlan] = useState<PricingPlan | null>(null);

  const handleLaunchMetalFlow = () => {
    onNavigate('/app/metalflow');
  };

  const handleLaunchModule = (mod: EngineeringModule) => {
    const unlocked = hasModuleAccess(mod.access, effectivePlan);
    if (!unlocked) {
      setLaunchModalState({ module: mod, mode: 'upgrade' });
      return;
    }

    if (mod.launchType === 'internal') {
      onNavigate(mod.url);
      return;
    }

    setLaunchModalState({ module: mod, mode: 'launch' });
  };

  const handleSelectPlan = (plan: PricingPlan) => {
    if (plan.id === 'free') {
      if (!user) {
        setAuthModalOpen(true);
      } else {
        upgradePlan('free');
      }
      return;
    }

    if (plan.id === 'enterprise') {
      document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setCheckoutPlan(plan);
  };

  const handleOpenProUpgrade = () => {
    const proPlan = PRICING_PLANS.find((p) => p.id === 'pro') || null;
    setCheckoutPlan(proPlan);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <Navbar
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenAccount={() => setAccountModalOpen(true)}
        onLaunchMetalFlow={handleLaunchMetalFlow}
      />

      <main>
        <Hero onLaunchMetalFlow={handleLaunchMetalFlow} />

        <ModuleCatalog
          userPlan={effectivePlan}
          onLaunchModule={handleLaunchModule}
          onOpenTechSheet={(mod) => setTechSheetModule(mod)}
        />

        <AboutSection />

        <PricingSection
          billing={billing}
          onChangeBilling={setBilling}
          currency={currency}
          onChangeCurrency={setCurrency}
          currentPlan={user?.plan}
          onSelectPlan={handleSelectPlan}
        />

        <FaqSection />

        <ContactSection />
      </main>

      <Footer onLaunchMetalFlow={handleLaunchMetalFlow} />

      {/* Technical Datasheet Modal */}
      <TechSheetModal
        module={techSheetModule}
        userPlan={effectivePlan}
        onClose={() => setTechSheetModule(null)}
        onLaunch={handleLaunchModule}
      />

      {/* External App Launch / Upgrade Gate Modal */}
      <ExternalLaunchModal
        module={launchModalState.module}
        mode={launchModalState.mode}
        onClose={() => setLaunchModalState({ module: null, mode: null })}
        onOpenUpgrade={handleOpenProUpgrade}
        onOpenContact={() =>
          document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' })
        }
      />

      {/* 2-Step Checkout Modal */}
      <CheckoutModal
        isOpen={Boolean(checkoutPlan)}
        plan={checkoutPlan}
        billing={billing}
        currency={currency}
        onChangeCurrency={setCurrency}
        onClose={() => setCheckoutPlan(null)}
        onPaymentSuccess={(planId) => {
          upgradePlan(planId);
        }}
      />

      {/* Portal Auth Modal */}
      <PortalAuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {/* Account & Plan Panel Modal */}
      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onLaunchMetalFlow={handleLaunchMetalFlow}
        onGoToPricing={() =>
          document.getElementById('planes')?.scrollIntoView({ behavior: 'smooth' })
        }
      />
    </div>
  );
};
