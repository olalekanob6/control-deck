import type { ReactNode } from 'react';
import './AppShell.css';

export const APP_SECTIONS = ['Devices', 'Profiles', 'Macros', 'Library', 'Settings'] as const;
export type AppSection = (typeof APP_SECTIONS)[number];

export interface AppShellProps {
  activeSection?: AppSection;
  onSectionChange?: (section: AppSection) => void;
  children: ReactNode;
  deviceStatus?: string;
  connectionStatus?: string;
}

const sectionGlyph: Record<AppSection, string> = {
  Devices: '▦',
  Profiles: '◈',
  Macros: '⌘',
  Library: '▤',
  Settings: '⚙',
};

export function AppShell({
  activeSection = 'Devices',
  onSectionChange = () => {},
  children,
  deviceStatus = 'No device selected',
  connectionStatus = 'All systems ready',
}: AppShellProps) {
  return (
    <div className="cd-shell">
      <aside className="cd-sidebar" aria-label="Control Deck sidebar">
        <a className="cd-brand" href="#" aria-label="Control Deck home">
          <span className="cd-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="cd-brand-copy"><strong>CONTROL DECK</strong><small>PERIPHERAL STUDIO</small></span>
        </a>

        <div className="cd-nav-label">WORKSPACE</div>
        <nav className="cd-navigation" aria-label="Main navigation">
          {APP_SECTIONS.map((section) => (
            <button
              className={`cd-nav-item${activeSection === section ? ' is-active' : ''}`}
              type="button"
              key={section}
              aria-current={activeSection === section ? 'page' : undefined}
              onClick={() => onSectionChange(section)}
            >
              <span className="cd-nav-glyph" aria-hidden="true">{sectionGlyph[section]}</span>
              <span>{section}</span>
              {activeSection === section && <span className="cd-active-dot" aria-hidden="true" />}
            </button>
          ))}
        </nav>

        <div className="cd-sidebar-footer">
          <span className="cd-version">CONTROL DECK <span>·</span> v1.0</span>
          <span className="cd-footer-indicator" aria-hidden="true" />
          <span className="cd-footer-caption">LOCAL CONFIGURATION</span>
        </div>
      </aside>

      <div className="cd-main-column">
        <header className="cd-topbar">
          <div className="cd-breadcrumb"><span>STUDIO</span><span className="cd-crumb-slash">/</span><strong>{activeSection.toUpperCase()}</strong></div>
          <div className="cd-topbar-right"><span className="cd-build-tag">DESKTOP APP</span><span className="cd-avatar" aria-label="Local user">C</span></div>
        </header>
        <main className="cd-content" aria-label={activeSection}>{children}</main>
        <footer className="cd-statusbar" aria-label="Application status">
          <div className="cd-status-group"><span className="cd-status-light" aria-hidden="true" /><span>{connectionStatus}</span></div>
          <div className="cd-status-divider" aria-hidden="true" />
          <div className="cd-status-group cd-device-status"><span className="cd-device-glyph" aria-hidden="true">▦</span><span>{deviceStatus}</span></div>
          <span className="cd-status-spacer" />
          <span className="cd-status-location">CONFIGURATION SAVED LOCALLY</span>
        </footer>
      </div>
    </div>
  );
}

export default AppShell;
