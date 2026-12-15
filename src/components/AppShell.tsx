import type { ReactNode } from 'react';
import './AppShell.css';

export const APP_SECTIONS = ['Devices', 'Profiles', 'Macros', 'Library', 'Settings'] as const;
export type AppSection = (typeof APP_SECTIONS)[number];

export interface AppShellProps {
  profileName?: string;
  reduceMotion?: boolean;
  activeSection?: AppSection;
  onSectionChange?: (section: AppSection) => void;
  children: ReactNode;
  deviceStatus?: string;
  connectionStatus?: string;
}

const sectionGlyph: Record<AppSection, string> = {
  Devices: 'M2 5h14v11H2z M6 20h6 M9 16v4 M19 9a2 2 0 0 1 4 0v8a2 2 0 0 1-4 0z',
  Profiles: 'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  Macros: 'M9 9H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6a3 3 0 1 1 3 3z',
  Library: 'M3 4v16 M8 4v16 M13 5l4-1 4 15-4 1z',
  Settings: 'M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
};

export function AppShell({
  profileName,
  reduceMotion,
  activeSection = 'Devices',
  onSectionChange = () => {},
  children,
  deviceStatus = 'No device selected',
  connectionStatus = 'All systems ready',
}: AppShellProps) {
  return (
    <div className="cd-shell" data-reduce-motion={reduceMotion}>
      <aside className="cd-sidebar" aria-label="Control Deck sidebar">
        <a className="cd-brand" href="#" onClick={(event) => {
          event.preventDefault();
          onSectionChange('Devices');
        }} aria-label="Control Deck home">
          <span className="cd-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="cd-brand-copy"><strong>Control Deck</strong></span>
        </a>

        <div className="cd-nav-label">WORKSPACE</div>
        <nav className="cd-navigation" aria-label="Main navigation">
          {APP_SECTIONS.map((section) => (
            <button
              className={`cd-nav-item${activeSection === section ? ' is-active' : ''}`}
              type="button"
              key={section}
              aria-label={section} title={section}
              aria-current={activeSection === section ? 'page' : undefined}
              onClick={() => onSectionChange(section)}
            >
              <svg className="cd-nav-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={sectionGlyph[section]} /></svg>
              <span>{section}</span>
              {activeSection === section && <span className="cd-active-dot" aria-hidden="true" />}
            </button>
          ))}
        </nav>

        <div className="cd-sidebar-footer">
          <span className="cd-version">CONTROL DECK <span>·</span> v0.1.0</span>
          <span className="cd-footer-indicator" aria-hidden="true" />
          <span className="cd-footer-caption">LOCAL CONFIGURATION</span>
        </div>
      </aside>

      <div className="cd-main-column">
        <header className="cd-topbar">
          <div className="cd-breadcrumb"><span>Studio</span><span className="cd-crumb-slash">/</span><strong>{activeSection}</strong></div>
          <div className="cd-topbar-right"><span className="cd-build-tag">ACTIVE PROFILE</span><strong>{profileName}</strong></div>
        </header>
        <main className="cd-content" aria-label={activeSection}>{children}</main>
        <footer className="cd-statusbar" aria-label="Application status">
          <div className="cd-status-group"><span className="cd-status-light" aria-hidden="true" /><span>{connectionStatus}</span></div>
          <div className="cd-status-divider" aria-hidden="true" />
          <div className="cd-status-group cd-device-status"><span className="cd-device-glyph" aria-hidden="true">▦</span><span>{deviceStatus}</span></div>
          <span className="cd-status-spacer" />
          <span className="cd-status-location">LOCAL DEMO</span>
        </footer>
      </div>
    </div>
  );
}

export default AppShell;
