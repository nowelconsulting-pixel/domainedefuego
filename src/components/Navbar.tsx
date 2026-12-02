import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Home } from 'lucide-react';
import Logo from './Logo';
import type { AdminPage } from '../types/admin';
import { SYSTEM_PAGES } from '../types/admin';

interface NavItem {
  id: string;
  to: string;
  label: string;
  order: number;
  children?: NavItem[];
}

function buildNavItems(): NavItem[] {
  const overrides: Record<string, number> = (() => {
    try { return JSON.parse(localStorage.getItem('system_page_orders') || '{}'); }
    catch { return {}; }
  })();
  const systemData: Record<string, Partial<AdminPage>> = (() => {
    try { return JSON.parse(localStorage.getItem('system_page_data') || '{}'); }
    catch { return {}; }
  })();

  const allSystemItems = SYSTEM_PAGES
    .filter(p => p.status === 'published' && (systemData[p.id]?.show_in_nav ?? p.show_in_nav))
    .map(p => ({
      id: p.id,
      to: p.slug ? `/${p.slug}` : '/',
      label: systemData[p.id]?.title ?? p.title,
      order: overrides[p.id] ?? (systemData[p.id]?.menu_order ?? p.menu_order),
      parent_id: p.parent_id ?? null,
    }));

  let stored: AdminPage[] = [];
  try {
    const s = localStorage.getItem('admin_pages');
    if (s) stored = JSON.parse(s);
  } catch { /* ignore */ }

  const published = stored.filter(p => p.status === 'published' && !p.system && p.slug && (p.show_in_nav ?? true));

  const childMap: Record<string, NavItem[]> = {};
  allSystemItems.filter(p => p.parent_id).forEach(p => {
    if (!childMap[p.parent_id!]) childMap[p.parent_id!] = [];
    childMap[p.parent_id!].push({ id: p.id, to: p.to, label: p.label, order: p.order });
  });
  published.filter(p => !p.parent_id).forEach(p =>
    allSystemItems.push({ id: p.id, to: `/${p.slug}`, label: p.title, order: p.menu_order, parent_id: null })
  );
  published.filter(p => p.parent_id).forEach(p => {
    if (!childMap[p.parent_id!]) childMap[p.parent_id!] = [];
    childMap[p.parent_id!].push({ id: p.id, to: `/${p.slug}`, label: p.title, order: p.menu_order });
  });

  return allSystemItems
    .filter(p => !p.parent_id)
    .sort((a, b) => a.order - b.order)
    .map(item => ({
      ...item,
      children: childMap[item.id]
        ? childMap[item.id].sort((a, b) => a.order - b.order)
        : undefined,
    }));
}

// Entrée « Nos services » : un libellé qui ouvre un sous-menu, pas un lien.
// Insérée juste avant Contact (ou en fin de menu si Contact est masqué).
const SERVICES_ID = 'services';
const SERVICES_PATHS = ['/garde-a-domicile'];

function withServices(items: NavItem[]): NavItem[] {
  const services: NavItem = { id: SERVICES_ID, to: '/garde-a-domicile', label: 'Nos services', order: 0 };
  const at = items.findIndex(i => i.id === 'sys-contact');
  return at === -1 ? [...items, services] : [...items.slice(0, at), services, ...items.slice(at)];
}

function ServicesDesktop({ active }: { active: boolean }) {
  return (
    <div className="relative group">
      <button
        type="button"
        aria-haspopup="true"
        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-[15px] font-semibold whitespace-nowrap transition-all duration-200 cursor-default ${
          active ? 'bg-nv-green text-white shadow-sm' : 'text-gray-600 hover:text-forest hover:bg-nv-green-light'
        }`}
      >
        Nos services
        <span className="inline text-[10px] font-black uppercase tracking-wider bg-nv-amber text-white rounded-full px-1.5 py-0.5">Nouveau</span>
        <ChevronDown size={13} className="opacity-60 group-hover:rotate-180 transition-transform duration-200" />
      </button>
      <div className="absolute top-full left-0 hidden group-hover:block group-focus-within:block pt-2 z-50">
        <div className="bg-white rounded-2xl p-2 w-[340px] border border-gray-100" style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.12)' }}>
          <Link to="/garde-a-domicile" className="flex items-center gap-3 p-3 rounded-xl hover:bg-nv-green-light transition-colors">
            <span className="w-11 h-11 rounded-xl bg-nv-green text-white grid place-items-center flex-shrink-0"><Home size={20} /></span>
            <span className="flex flex-col">
              <span className="text-[15px] font-extrabold text-forest">Garde à domicile</span>
              <span className="text-[13px] text-muted">Visites pour chats &amp; NAC · dès 15&nbsp;€ / jour</span>
            </span>
          </Link>
          <div className="flex items-center gap-3 p-3 text-muted">
            <span className="w-11 h-11 rounded-xl bg-page grid place-items-center flex-shrink-0"><Home size={20} /></span>
            <span className="flex flex-col flex-1">
              <span className="text-[15px] font-bold text-forest">Pension</span>
              <span className="text-[13px]">Ouverture prochaine</span>
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider border-2 border-dashed border-[#C9C2B5] rounded-full px-2 py-0.5">Bientôt</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Navbar({ floatingDon = true }: { floatingDon?: boolean }) {
  const { pathname } = useLocation();
  const onServices = SERVICES_PATHS.some(p => pathname.startsWith(p));
  const [open, setOpen]             = useState(false);
  const [navItems, setNavItems]     = useState<NavItem[]>(buildNavItems);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const [scrolled, setScrolled]     = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setNavItems(buildNavItems()); }, []);
  useEffect(() => {
    const handler = () => setNavItems(buildNavItems());
    window.addEventListener('admin_pages_updated', handler);
    return () => window.removeEventListener('admin_pages_updated', handler);
  }, []);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-full text-[15px] font-semibold whitespace-nowrap transition-all duration-200 ${
      isActive
        ? 'bg-nv-green text-white shadow-sm'
        : 'text-gray-600 hover:text-forest hover:bg-nv-green-light'
    }`;

  return (
    <>
    <nav className="bg-white/95 backdrop-blur-xl border-b border-gray-200/60 sticky top-0 z-50" style={{ boxShadow: '0 1px 24px rgba(0,0,0,0.07)' }}>
      <div className="max-w-7xl xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── MOBILE header : 3 colonnes symétriques ── */}
        <div className="flex xl:hidden items-center h-[64px]">
          {/* Colonne gauche : spacer = même largeur que le burger */}
          <div className="w-10 flex-shrink-0" />
          {/* Colonne centre : logo centré */}
          <div className="flex-1 flex justify-center">
            <Link to="/" onClick={() => setOpen(false)}>
              <Logo className="[&_img]:h-8" />
            </Link>
          </div>
          {/* Colonne droite : burger */}
          <button
            className="w-10 flex-shrink-0 flex items-center justify-center rounded-lg text-muted hover:bg-nv-green-light transition-colors"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* ── DESKTOP header ── */}
        <div className="hidden xl:flex items-center justify-between h-[80px] gap-5">

          <Link to="/" onClick={() => setOpen(false)} className="flex-shrink-0">
            <Logo className="[&_img]:h-11" />
          </Link>

          {/* Desktop nav */}
          <div className="flex flex-1 justify-center items-center gap-1">
            {withServices(navItems).map(item =>
              item.id === SERVICES_ID ? (
                <ServicesDesktop key={item.id} active={onServices} />
              ) : item.children?.length ? (
                <div key={item.id} className="relative group">
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-1 px-3 py-2 rounded-full text-[15px] font-semibold whitespace-nowrap transition-all duration-200 ${
                        isActive ? 'bg-nv-green text-white shadow-sm' : 'text-gray-600 hover:text-forest hover:bg-nv-green-light'
                      }`
                    }
                  >
                    {item.label}
                    <ChevronDown size={13} className="opacity-60 group-hover:rotate-180 transition-transform duration-200" />
                  </NavLink>
                  <div className="absolute top-full left-0 hidden group-hover:block pt-2 z-50">
                    <div className="bg-white shadow-2xl rounded-2xl py-2 min-w-[210px] border border-gray-100" style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.12)' }}>
                      {item.children.map(child => (
                        <NavLink
                          key={child.id}
                          to={child.to}
                          className={({ isActive }) =>
                            `block px-5 py-2.5 text-[15px] font-medium transition-all duration-150 ${
                              isActive ? 'text-nv-green bg-nv-green-light font-semibold' : 'text-gray-600 hover:text-forest hover:bg-gray-50'
                            }`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink key={item.id} to={item.to} end={item.to === '/'} className={linkCls}>
                  {item.label}
                </NavLink>
              )
            )}
          </div>

          {/* Desktop — divider + btn-don */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="w-px h-6 bg-site-border" />
            <Link to="/faire-un-don" className="btn-don">
              Faire un don ♥
            </Link>
          </div>
        </div>
      </div>

      {/* ── Mobile menu déroulant ── */}
      {open && (
        <div className="xl:hidden border-t border-gray-200/60 bg-white max-h-[calc(100vh-64px)] overflow-y-auto">
          <div className="px-4 py-4 space-y-1">
            {withServices(navItems).map(item => (
              <div key={item.id}>
                {item.id === SERVICES_ID ? (
                  <>
                    <button
                      onClick={() => setMobileOpen(mobileOpen === item.id ? null : item.id)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-full text-sm font-semibold text-gray-600 hover:bg-nv-green-light/50 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        {item.label}
                        <span className="text-[10px] font-black uppercase tracking-wider bg-nv-amber text-white rounded-full px-1.5 py-0.5">Nouveau</span>
                      </span>
                      <ChevronDown
                        size={15}
                        className={`text-gray-400 transition-transform duration-150 ${mobileOpen === item.id ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {mobileOpen === item.id && (
                      <div className="ml-4 space-y-0.5 mt-0.5 mb-1">
                        <Link
                          to="/garde-a-domicile"
                          onClick={() => setOpen(false)}
                          className="block px-4 py-2.5 rounded-full text-sm text-gray-600 hover:bg-nv-green-light/40 transition-colors"
                        >
                          Garde à domicile
                        </Link>
                        <div className="flex items-center justify-between px-4 py-2.5 text-sm text-muted">
                          Pension
                          <span className="text-[10px] font-extrabold uppercase tracking-wider border-2 border-dashed border-[#C9C2B5] rounded-full px-2 py-0.5">Bientôt</span>
                        </div>
                      </div>
                    )}
                  </>
                ) : item.children?.length ? (
                  <>
                    <button
                      onClick={() => setMobileOpen(mobileOpen === item.id ? null : item.id)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-full text-sm font-semibold text-gray-600 hover:bg-nv-green-light/50 transition-colors"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={15}
                        className={`text-gray-400 transition-transform duration-150 ${mobileOpen === item.id ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {mobileOpen === item.id && (
                      <div className="ml-4 space-y-0.5 mt-0.5 mb-1">
                        <NavLink
                          to={item.to}
                          end={item.to === '/'}
                          onClick={() => setOpen(false)}
                          className={({ isActive }) =>
                            `block px-4 py-2.5 rounded-full text-sm transition-colors ${
                              isActive ? 'text-nv-green bg-nv-green-light font-semibold' : 'text-gray-600 hover:bg-nv-green-light/40'
                            }`
                          }
                        >
                          {item.label}
                        </NavLink>
                        {item.children.map(child => (
                          <NavLink
                            key={child.id}
                            to={child.to}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                              `block px-4 py-2.5 rounded-full text-sm transition-colors ${
                                isActive ? 'text-nv-green bg-nv-green-light font-semibold' : 'text-gray-600 hover:bg-nv-green-light/40'
                              }`
                            }
                          >
                            {child.label}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `block px-4 py-3 rounded-full text-sm font-semibold transition-colors ${
                        isActive ? 'text-nv-green bg-nv-green-light' : 'text-gray-600 hover:bg-nv-green-light/50'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                )}
              </div>
            ))}
            <div className="pt-3 border-t border-gray-100 mt-3">
              <Link to="/faire-un-don" onClick={() => setOpen(false)} className="btn-don w-full justify-center">
                Faire un don ♥
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
    {floatingDon && <Link
      to="/faire-un-don"
      className={`btn-don md:hidden fixed bottom-5 right-5 z-50 shadow-xl transition-all duration-300 ${scrolled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
      style={{ borderRadius: '9999px' }}
    >
      Faire un don ♥
    </Link>}
    </>
  );
}
