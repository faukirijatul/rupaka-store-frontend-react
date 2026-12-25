import { Hero } from '@/components/ui/Hero';
import { LatestCollection } from '@/components/product/LatestCollection';
import { BestSeller } from '@/components/product/BestSeller';
import { OurPolicy } from '@/components/ui/OurPolicy';

export function Home() {
  return (
    <div>
      <Hero />
      <LatestCollection />
      <BestSeller />
      <OurPolicy />
    </div>
  );
}
