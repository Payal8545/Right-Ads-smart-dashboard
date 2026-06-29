import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/upload', label: 'Upload Data', icon: '📁' },
  { to: '/cleaner', label: 'Data Cleaner', icon: '🧹' },
  { to: '/analytics', label: 'Analytics', icon: '📈' },
  { to: '/insights', label: 'Insights', icon: '💡' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-[220px] bg-navy-darkest border-r border-border flex flex-col z-50">
      <div className="px-5 py-5 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent-teal/15 border border-accent-teal/40 flex items-center justify-center text-sm">
            ⚡
          </div>
          <div>
            <h1 className="font-display font-bold text-accent-teal text-lg tracking-tight leading-none">
              Right Ads
            </h1>
            <p className="text-text-secondary text-[10px] mt-1 tracking-widest uppercase">
              Smart Dashboard
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              isActive ? 'nav-item-active' : 'nav-item hover:bg-[rgba(0,229,176,0.04)]'
            }
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-border flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-navy-card border border-border flex items-center justify-center text-accent-teal font-display font-bold text-sm">
          RA
        </div>
        <div>
          <p className="text-text-primary text-sm font-medium">Right Ads Team</p>
          <p className="text-text-secondary text-xs">Digital Marketing</p>
        </div>
      </div>
    </aside>
  );
}
