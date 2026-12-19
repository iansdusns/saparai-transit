import { MessageSquareText, Gauge, QrCode, Leaf, ShieldCheck, MapPin } from 'lucide-react';

const STEPS = [
  {
    icon: MessageSquareText,
    title: 'Natural Language Search',
    body: 'Just say what you need — "Bishkek to Karakol tomorrow with 2 bags, cheapest". SaparAI understands bags, budgets, timing, and group size, then matches every option on the road.',
  },
  {
    icon: Gauge,
    title: 'Real-Time Crowd Prediction',
    body: 'Informal sprinters and shared taxis have no timetable — so we predict one. Live seat occupancy and station flow give you an estimated departure with a confidence score.',
  },
  {
    icon: QrCode,
    title: 'Instant Digital QR Boarding',
    body: 'Pick your seat, pay, and board with a QR pass on your phone. No paper, no station queue — your ticket generates in seconds and works offline.',
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">How SaparAI Works</h2>
          <p className="mt-3 text-slate-500">
            Built for the way Central Asia actually travels — station coaches, dynamic sprinters, and shared rides,
            unified in one AI layer.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="group relative rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-100 transition hover:bg-white hover:shadow-lg hover:ring-indigo-100"
            >
              <span className="absolute right-5 top-5 text-4xl font-black text-slate-100 transition group-hover:text-indigo-50">
                {i + 1}
              </span>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:grid-cols-3 sm:p-8">
          <div className="flex items-center gap-3">
            <Leaf className="h-8 w-8 shrink-0 text-emerald-300" />
            <p className="text-sm leading-snug text-slate-300">
              <span className="font-bold text-white">38% fewer empty seats</span> on aggregated sprinters in pilot
              corridors
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 shrink-0 text-emerald-300" />
            <p className="text-sm leading-snug text-slate-300">
              <span className="font-bold text-white">Verified drivers only</span> — every shared ride is ID-checked and
              rated
            </p>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-8 w-8 shrink-0 text-emerald-300" />
            <p className="text-sm leading-snug text-slate-300">
              <span className="font-bold text-white">12 intercity corridors</span> live across Kyrgyzstan and Kazakhstan
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
