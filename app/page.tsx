import Link from "next/link";

const services = [
  {
    icon: "🔧",
    title: "Plumbing",
    price: "from $150",
    items: ["Drain unclogging", "Leak repair", "Toilets & faucets", "Water heaters"],
  },
  {
    icon: "🌡️",
    title: "Heating & Cooling",
    price: "tune-up $129",
    items: ["AC repair", "Furnace repair", "Seasonal tune-ups", "Smart thermostats"],
  },
  {
    icon: "⚡",
    title: "Electrical",
    price: "from $120",
    items: ["Outlets & switches", "Lights & ceiling fans", "EV chargers", "Panel upgrades"],
  },
  {
    icon: "🪚",
    title: "Carpentry & Woodwork",
    price: "from $200",
    items: ["Doors & frames", "Custom shelving", "Deck & fence repair", "Cabinet repair"],
  },
];

const reasons = [
  { icon: "🛡️", title: "Licensed & insured", text: "Every technician is licensed, background-checked and fully insured." },
  { icon: "💲", title: "Upfront pricing", text: "You approve the price before any work starts. No surprises on the bill." },
  { icon: "🚨", title: "24/7 emergency service", text: "Burst pipe or no heat at midnight? Our emergency line is always open." },
  { icon: "✅", title: "1-year labor warranty", text: "If something we fixed fails within a year, we come back for free." },
];

const steps = [
  { n: "1", title: "Request service", text: "Tell us what's wrong in under a minute, online or by phone." },
  { n: "2", title: "Get your upfront price", text: "We confirm the time and price before we start." },
  { n: "3", title: "Problem solved", text: "A licensed pro fixes it right the first time." },
];

export default function Home() {
  return (
    <main className="bg-white text-slate-900">
      {/* Emergency bar */}
      <div className="bg-amber-400 px-6 py-2 text-center text-sm font-semibold text-slate-900">
        🚨 24/7 emergency plumbing, heating & electrical:{" "}
        <a href="tel:+15125550182" className="underline">(512) 555-0182</a>
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 whitespace-nowrap text-lg font-bold md:text-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-white">⌂</span>
            HomeCraft Pros
          </Link>
          <div className="hidden gap-8 text-sm text-slate-600 md:flex">
            <a href="#services" className="hover:text-blue-700">Services</a>
            <a href="#why" className="hover:text-blue-700">Why us</a>
            <a href="#how" className="hover:text-blue-700">How it works</a>
            <a href="#contact" className="hover:text-blue-700">Contact</a>
          </div>
          <Link href="/quote" className="whitespace-nowrap rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 md:px-5">
            Request Service
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-blue-800 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2">
          <div>
            <span className="rounded-full bg-white/10 px-4 py-1 text-sm font-semibold text-amber-300 ring-1 ring-white/20">
              Serving Austin, TX & nearby areas
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl">
              One call fixes it all. <span className="text-amber-400">Plumbing, HVAC, electrical & carpentry.</span>
            </h1>
            <p className="mt-6 text-lg text-blue-100">
              Licensed, insured technicians for every part of your home. Upfront prices, on-time arrivals
              and a 1-year labor warranty.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/quote" className="rounded-full bg-amber-400 px-7 py-4 font-semibold text-slate-900 shadow-lg hover:bg-amber-300">
                Request Service
              </Link>
              <a href="tel:+15125550182" className="rounded-full border-2 border-white/30 px-7 py-4 font-semibold hover:border-amber-400">
                📞 (512) 555-0182
              </a>
            </div>
            <div className="mt-10 flex gap-10 border-t border-white/15 pt-6 text-sm text-blue-200">
              <div><p className="text-2xl font-bold text-white">4</p>trades, one team</div>
              <div><p className="text-2xl font-bold text-white">24/7</p>emergencies</div>
              <div><p className="text-2xl font-bold text-white">1 yr</p>labor warranty</div>
            </div>
          </div>

          {/* Quick price card */}
          <div className="rounded-3xl bg-white p-8 text-slate-900 shadow-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Popular jobs</p>
            <p className="mt-1 text-slate-500">Starting prices</p>
            <ul className="mt-6 divide-y divide-slate-100">
              {[
                ["🔧 Drain unclogging", "$150"],
                ["🌡️ AC / furnace tune-up", "$129"],
                ["⚡ Outlet or switch install", "$120"],
                ["🪚 Door install or repair", "$250"],
              ].map(([job, price]) => (
                <li key={job} className="flex justify-between py-3">
                  <span className="text-slate-700">{job}</span>
                  <span className="font-bold">{price}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">
              💡 $89 diagnostic visit, <b>waived</b> when you book the repair
            </div>
            <Link href="/quote" className="mt-6 block rounded-full bg-blue-700 py-3 text-center font-semibold text-white hover:bg-blue-800">
              Book a technician →
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-center text-sm font-semibold uppercase tracking-wide text-blue-700">Our services</p>
        <h2 className="mt-2 text-center text-4xl font-bold">Every home repair, one trusted team</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <div key={s.title} className="rounded-3xl border border-slate-100 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-3xl">{s.icon}</div>
              <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
              <p className="text-sm font-semibold text-blue-700">{s.price}</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                {s.items.map((item) => (
                  <li key={item}>✓ {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Why us */}
      <section id="why" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="text-center text-sm font-semibold uppercase tracking-wide text-blue-700">Why HomeCraft Pros</p>
          <h2 className="mt-2 text-center text-4xl font-bold">Pros you can trust in your home</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {reasons.map((r) => (
              <div key={r.title} className="flex gap-4 rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl">{r.icon}</div>
                <div>
                  <h3 className="font-bold">{r.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{r.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 rounded-3xl bg-white p-6 text-center text-sm text-slate-600 shadow-sm">
            💬 <b className="text-slate-900">Questions at 2 AM?</b> Our AI assistant answers pricing and availability
            questions 24/7. Tap the chat button in the corner.
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-center text-sm font-semibold uppercase tracking-wide text-blue-700">How it works</p>
        <h2 className="mt-2 text-center text-4xl font-bold">Fixed in 3 easy steps</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-3xl border border-slate-100 p-8 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 text-2xl font-bold text-white">{s.n}</div>
              <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="rounded-[2rem] bg-blue-700 px-8 py-14 text-center text-white">
          <h2 className="text-4xl font-bold">Something broken? Let&apos;s fix it today.</h2>
          <p className="mx-auto mt-4 max-w-xl text-blue-100">
            Request service in under a minute. Upfront pricing, no hidden fees.
          </p>
          <Link href="/quote" className="mt-8 inline-block rounded-full bg-amber-400 px-8 py-4 font-semibold text-slate-900 hover:bg-amber-300">
            Request Service
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 text-sm text-slate-600 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-slate-900">HomeCraft Pros</p>
            <p className="mt-2">Plumbing · Heating & Cooling · Electrical · Carpentry</p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Contact</p>
            <p className="mt-2">📞 (512) 555-0182</p>
            <p>📍 Austin, Round Rock, Cedar Park, Pflugerville & Georgetown</p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Hours</p>
            <p className="mt-2">Mon – Sat: 7:00 AM – 7:00 PM</p>
            <p>Emergencies: 24/7</p>
          </div>
        </div>
        <p className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
          © 2026 HomeCraft Pros · Demo website built by Khawaja Numan · Not a real business
        </p>
      </footer>
    </main>
  );
}
