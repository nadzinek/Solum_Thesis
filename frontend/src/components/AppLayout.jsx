import { Link, NavLink, Outlet } from 'react-router-dom';
import { Logo } from './ui.jsx';
import { useRole } from '../lib/role.js';
import { useLive, linkBadge } from '../lib/live.js';

const NAV = [
  ['/overview', '01', 'Overview'],
  ['/history', '02', 'History'],
  ['/unit', '03', 'Unit'],
  ['/settings', '04', 'Settings'],
];

function Sidebar({ isAdmin }) {
  const link = linkBadge(useLive());
  const user = isAdmin ? { role: 'ADMIN', initial: 'A' } : { role: 'USER', initial: 'U' };
  return (
    <div className="flex min-h-full w-[248px] flex-col bg-forest px-3.5 pt-6 pb-5 text-paper">
      <div className="flex items-center gap-3 px-2">
        <Logo dark />
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold tracking-[0.08em]">SOLUM</span>
          <span className="font-mono text-[9px] tracking-[0.12em] text-sage">BIO-WASTE CONTROLLER</span>
        </div>
      </div>

      <nav aria-label="Main" className="mt-8 flex flex-auto flex-col">
        {NAV.map(([to, num, label]) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `flex min-h-11 items-center gap-3 border-l-2 px-2.5 text-sm no-underline focus-visible:outline-amber ${isActive ? 'border-amber bg-paper/12 font-bold text-paper' : 'border-transparent font-medium text-sage'}`}>
            <span className="w-[18px] font-mono text-[10.5px] text-amber">{num}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mx-2 mt-4 flex flex-col gap-1 border border-paper/22 px-3 py-2.5">
        <span className="font-mono text-[9.5px] tracking-[0.12em] text-sage">DEVICE · SOLUM-01</span>
        <span className="font-mono text-[11px] tracking-[0.08em]"><span className={link.dot === '#3E6B57' ? 'text-sage' : 'text-amber'}>●</span> {link.label}</span>
      </div>

      <div className="mx-2 mt-3.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-[34px] items-center justify-center rounded-full bg-paper/14 text-[13px] font-bold">{user.initial}</div>
          <span className="font-mono text-[10px] tracking-[0.1em] text-sage">{user.role} VIEW</span>
        </div>
        <div className="flex gap-3.5 text-[13px] font-medium">
          <Link to="/help" className="text-sage no-underline focus-visible:outline-amber">Help</Link>
          <Link to="/login" className="border-b border-paper/40 pb-px text-paper no-underline focus-visible:outline-amber">Logout</Link>
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const role = useRole();
  return (
    <div className="flex min-h-screen flex-wrap bg-paper text-ink">
      <div className="w-[248px] shrink-0 self-stretch bg-forest"><Sidebar isAdmin={role.isAdmin} /></div>
      <main className="flex min-w-0 flex-[1_1_640px] flex-col gap-6 px-[clamp(20px,3.5vw,48px)] pt-8 pb-10">
        <Outlet context={role} />
      </main>
    </div>
  );
}
