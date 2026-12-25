import { Title } from '@/components/ui/Title';

export function About() {
  return (
    <div>
      <h1 className="sr-only">About Rupaka - everyday apparel for men, women and kids</h1>
      <div className="text-2xl text-center pt-8 border-t">
        <Title text1="ABOUT" text2="US" />
      </div>

      <div className="my-10 flex flex-col md:flex-row gap-16">
        <div className="relative w-full md:w-1/2 aspect-[4/3] overflow-hidden rounded-lg">
          <img
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=1742&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="about"
            className="object-cover w-full h-full"
          />
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-justify">
            Rupaka began with a simple observation: shopping for everyday clothing online should be quick, honest and
            free of guesswork. What started as a small catalogue of wardrobe staples has grown into a curated store for
            men, women and kids.
          </p>
          <p className="text-justify">
            Every piece we carry is chosen for fit, fabric and versatility - from everyday tops and bottoms to dresses
            and accessories. We keep stock counts accurate in real time, source from trusted suppliers, and ship from
            Bogor, Indonesia to customers across the country.
          </p>
          <h2 className="text-xl font-semibold">Our Mission</h2>
          <p className="text-justify">
            Our mission at Rupaka is to make good clothing accessible: clear sizing, real availability, fair prices and
            a checkout that respects your time. From browsing to delivery and order tracking, we aim to keep the
            experience simple and dependable.
          </p>
        </div>
      </div>

      <div className="text-xl">
        <Title text1="WHY" text2="CHOOSE US" />
      </div>

      <div className="flex flex-col md:flex-row text-sm mb-20">
        <div className="border p-4 md:p-8 flex flex-col gap-5">
          <h3 className="font-bold">1. Exclusive Selection</h3>
          <p>
            We offer a considered range of products for every wardrobe. From tops and bottoms to dresses and
            accessories, our selection is curated for men, women and kids.
          </p>
        </div>
        <div className="border p-4 md:p-8 flex flex-col gap-5">
          <h3 className="font-bold">2. Fast Shipping</h3>
          <p>
            With our fast shipping rates, customers can enjoy their purchases quickly and easily. From the moment they
            place their order to the moment they receive their product, we're there to help.
          </p>
        </div>
        <div className="border p-4 md:p-8 flex flex-col gap-5">
          <h3 className="font-bold">3. Customer Support</h3>
          <p>
            Rupaka offers a dedicated customer support team who are here to help you with any questions or concerns you
            may have. From troubleshooting orders to resolving issues, we're here to support you.
          </p>
        </div>
      </div>
    </div>
  );
}
