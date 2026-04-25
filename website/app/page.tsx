import Link from "next/link";

const DASHBOARD_URL = process.env.NEXT_PUBLIC_USER_DASHBOARD_URL ?? "http://localhost:6001";

const REGIONS = ["Conakry","Kindia","Boké","Mamou","Labé","Faranah","Kankan","N'Zérékoré"];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-blue-600">Carto Guinea</span>
        <div className="flex items-center gap-4">
          <Link href="/map" className="text-sm text-gray-600 hover:text-gray-900">Carte publique</Link>
          <a
            href={`${DASHBOARD_URL}/login`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Connexion
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="px-6 py-24 text-center max-w-3xl mx-auto">
        <div className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-600 mb-6 uppercase tracking-wide">
          Projet national
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
          Cartographions la Guinée<br />ensemble
        </h1>
        <p className="text-lg text-gray-500 mb-10 leading-relaxed">
          La Guinée mérite une cartographie précise. Carto permet à chacun de tracer les routes,
          avenues et villes avec leurs coordonnées exactes — pour bâtir la référence nationale.
        </p>
        <div className="flex items-center justify-center gap-4">
          <a
            href={`${DASHBOARD_URL}/register`}
            className="rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white hover:bg-blue-700"
          >
            Contribuer
          </a>
          <Link href="/map" className="rounded-xl border border-gray-300 px-6 py-3 text-base font-medium text-gray-700 hover:bg-gray-50">
            Voir la carte
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">Comment ça marche</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Tracez", desc: "Dessinez une route ou une avenue directement sur la carte. Les coordonnées GPS sont capturées automatiquement." },
              { step: "02", title: "Nommez", desc: "Donnez un nom, un type et une région. C'est tout — le reste est automatique." },
              { step: "03", title: "Validez", desc: "Un administrateur vérifie et valide la contribution. Elle apparaît ensuite sur la carte nationale." },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
                <span className="text-4xl font-black text-blue-100">{s.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-gray-900">{s.title}</h3>
                <p className="mt-2 text-sm text-gray-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regions */}
      <section className="px-6 py-20 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">8 régions à cartographier</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {REGIONS.map((r) => (
            <span key={r} className="rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 bg-white">
              {r}
            </span>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Prêt à contribuer ?</h2>
        <p className="text-blue-200 mb-8 text-sm">Créez un compte et commencez à tracer dès aujourd'hui.</p>
        <a
          href={`${DASHBOARD_URL}/register`}
          className="inline-block rounded-xl bg-white px-6 py-3 text-sm font-semibold text-blue-600 hover:bg-blue-50"
        >
          Créer un compte
        </a>
      </section>

      <footer className="border-t border-gray-100 px-6 py-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Carto Guinea — Projet de cartographie nationale
      </footer>
    </div>
  );
}
