'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
  {
    section: 'Main',
    links: [
      { href: '/', label: 'Dashboard', icon: '📊' },
      { href: '/submit', label: 'Submit Record', icon: '📝' },
      { href: '/history', label: 'Sales History', icon: '📋' },
    ],
  },
  {
    section: 'Admin',
    links: [
      { href: '/admin', label: 'Admin Panel', icon: '⚙️' },
      { href: '/admin/farmers', label: 'Manage Farmers', icon: '👨‍🌾' },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="mobile-header">
        <h1>🌿 Agri Ledger</h1>
        <button className="hamburger-btn" onClick={() => setIsOpen(true)}>
          ☰
        </button>
      </div>

      {/* Overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">🌿</div>
          <div className="sidebar-brand">
            <h1>Agri Ledger</h1>
            <p>Farm Management System</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div key={section.section}>
              <div className="sidebar-section-label">{section.section}</div>
              {section.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`sidebar-link ${pathname === link.href ? 'active' : ''}`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="icon">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">JM</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">John Manager</div>
              <div className="sidebar-user-role">Worker / Admin</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
