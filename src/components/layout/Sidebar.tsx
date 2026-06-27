'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Activity,
  Tag,
  BrainCircuit,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Tổng quan thiết bị' },
  { href: '/operator',  label: 'Operator',  icon: Activity,        desc: 'Giám sát vận hành' },
  { href: '/labeling',  label: 'Labeling',  icon: Tag,             desc: 'Gán nhãn chuyên gia' },
  { href: '/training',  label: 'Training',  icon: BrainCircuit,    desc: 'Huấn luyện mô hình' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">EA</div>
        <div>
          <div className="sidebar-logo-text">Edge AI</div>
          <div className="sidebar-logo-sub">Monitoring Platform</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-title">Navigation</div>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href}>
              <div className={`sidebar-nav-item${isActive ? ' active' : ''}`}>
                <Icon size={16} />
                <span>{label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        Edge AI Platform v1.0.0
      </div>
    </aside>
  );
}
