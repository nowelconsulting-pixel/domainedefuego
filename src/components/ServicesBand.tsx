import { Link } from 'react-router-dom';
import { ArrowRight, Home } from 'lucide-react';

// Bandeau « Nos services » de l'accueil : prestations de la SAS, distinctes de l'association.
export default function ServicesBand() {
  return (
    <section className="bg-page py-20" aria-labelledby="services-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-nv-teal-text text-[11px] font-extrabold uppercase tracking-widest mb-3">Nos services</p>
            <h2 id="services-title" className="text-3xl md:text-4xl font-black text-forest leading-tight">
              Prendre soin de votre animal,<br className="hidden sm:block" /> même quand vous êtes absent.
            </h2>
          </div>
          <p className="text-sm text-muted md:max-w-xs md:text-right">
            Prestations proposées par SAS Domaine de Fuego (en cours de formation).
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Link
            to="/garde-a-domicile"
            className="group grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-6 items-center bg-white border-2 border-site-border rounded-[28px] p-6 hover:border-nv-green hover:-translate-y-1 transition-all duration-200"
          >
            <span className="block rounded-[20px] overflow-hidden bg-nv-green-light aspect-square max-w-[180px]">
              <svg viewBox="0 0 420 440" className="w-full h-full" aria-hidden="true">
                <rect width="420" height="440" fill="#E8F2EE" />
                <rect y="330" width="420" height="110" fill="#DCEAE4" />
                <path d="M80 300V150a130 130 0 0 1 260 0v150z" fill="#CFE3DC" />
                <circle cx="276" cy="122" r="26" fill="#E2A94F" opacity=".9" />
                <path d="M80 300V150a130 130 0 0 1 260 0v150" fill="none" stroke="#FAFAF7" strokeWidth="14" />
                <path d="M210 26v274M80 178h260" stroke="#FAFAF7" strokeWidth="10" />
                <rect x="52" y="296" width="316" height="22" rx="11" fill="#C8A96A" />
                <g fill="#2D3A35">
                  <ellipse cx="190" cy="252" rx="56" ry="48" />
                  <circle cx="190" cy="186" r="36" />
                  <path d="M160 170l4-40 28 26zM220 170l-4-40-28 26z" />
                </g>
                <path d="M238 284c40 8 64-12 54-44" fill="none" stroke="#2D3A35" strokeWidth="15" strokeLinecap="round" />
              </svg>
            </span>
            <span className="flex flex-col gap-2.5">
              <span className="self-start text-[11px] font-black uppercase tracking-wider bg-nv-amber text-white rounded-full px-2.5 py-1">Nouveau</span>
              <span className="text-2xl md:text-[28px] font-black text-forest leading-tight">Garde à domicile</span>
              <span className="text-base text-muted leading-relaxed">
                Votre chat ou votre NAC reste chez lui pendant votre absence. Visites à 15&nbsp;km autour d'Osny ou d'Hénonville, dès 15&nbsp;€ la journée.
              </span>
              <span className="mt-1 inline-flex items-center gap-2 font-extrabold text-nv-green">
                Découvrir le service <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </span>
            </span>
          </Link>

          <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-6 items-center border-2 border-dashed border-[#D6CFC2] rounded-[28px] p-6">
            <span className="hidden sm:grid place-items-center rounded-[20px] bg-[#E9E4DA] aspect-square max-w-[180px]">
              <Home size={56} strokeWidth={1.6} className="text-[#9AA8A2]" aria-hidden="true" />
            </span>
            <span className="flex flex-col gap-2.5">
              <span className="self-start text-[11px] font-extrabold uppercase tracking-wider border-2 border-dashed border-[#C9C2B5] text-muted rounded-full px-2.5 py-0.5">Bientôt</span>
              <span className="text-2xl md:text-[28px] font-black text-muted leading-tight">Pension</span>
              <span className="text-base text-muted leading-relaxed">Ouverture prochaine.</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
