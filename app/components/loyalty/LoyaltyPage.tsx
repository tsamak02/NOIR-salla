import { SallaLoyaltyProgram } from '@salla.sa/twilight-components-react/loyalty-program';
import { Breadcrumb } from '@salla.sa/twilight-theme-engine/common';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import type { LoyaltyPageProps } from '@salla.sa/twilight-theme-engine/routes/loyalty';

export function LoyaltyPage({ page }: LoyaltyPageProps) {
  return (
    <>
      <HookSlot name="loyalty:start" />
      <div className="container pt-4 pb-16 sm:pb-20 noir-loyalty-page">
        <Breadcrumb page={page} />
        <SallaLoyaltyProgram />
      </div>
      <HookSlot name="loyalty:end" />
    </>
  );
}
