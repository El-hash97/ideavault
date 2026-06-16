'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Plus, Lightbulb } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/idea/new', label: 'Tambah Ide', icon: Plus },
  ];

  return (
    <aside className="sidebar flex flex-col h-full w-64 fixed left-0 top-0 bottom-0 z-30 select-none">
      <div className="flex items-center gap-3 px-6 py-6" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'linear-gradient(135deg, #4f6ef7, #6c5ce7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 15px rgba(79,110,247,0.3)',
          flexShrink: 0,
        }}>
          <Lightbulb size={18} color="white" />
        </div>
        <div>
          <p style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em', lineHeight: 1 }} className="gradient-text">
            IdeaVault
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Innovation Log</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 10,
                fontSize: 14, fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(79,110,247,0.08)' : 'transparent',
                border: `1px solid ${isActive ? 'rgba(79,110,247,0.15)' : 'transparent'}`,
                transition: 'all 0.2s',
                textDecoration: 'none',
              }}
              className="hover:bg-gray-50"
            >
              <Icon size={16} />
              {label}
              {href === '/idea/new' && (
                <span style={{
                  marginLeft: 'auto',
                  background: 'linear-gradient(135deg, #4f6ef7, #6c5ce7)',
                  color: 'white', fontSize: 11, fontWeight: 700,
                  padding: '1px 7px', borderRadius: 20,
                }}>+</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
          IdeaVault v1.0 • {new Date().getFullYear()}
        </p>
      </div>
    </aside>
  );
}
