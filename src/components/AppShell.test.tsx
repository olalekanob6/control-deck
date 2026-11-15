import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AppShell, { APP_SECTIONS } from './AppShell';

describe('AppShell navigation', () => {
  it('exposes a labeled main navigation with each workspace section', () => {
    render(<AppShell>Workspace content</AppShell>);

    const navigation = screen.getByRole('navigation', { name: 'Main navigation' });
    for (const section of APP_SECTIONS) {
      expect(within(navigation).getByRole('button', { name: section })).toBeInTheDocument();
    }
  });

  it('marks only the active section as the current page', () => {
    render(<AppShell activeSection="Macros">Macro workspace</AppShell>);

    const navigation = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(within(navigation).getByRole('button', { name: 'Macros' })).toHaveAttribute('aria-current', 'page');
    for (const section of APP_SECTIONS.filter((item) => item !== 'Macros')) {
      expect(within(navigation).getByRole('button', { name: section })).not.toHaveAttribute('aria-current');
    }
  });

  it('provides a main landmark named by the active workspace section', () => {
    render(<AppShell activeSection="Profiles">Profile workspace</AppShell>);

    expect(screen.getByRole('main', { name: 'Profiles' })).toHaveTextContent('Profile workspace');
  });

  it('reports the selected section when a navigation button is activated', async () => {
    const onSectionChange = vi.fn();
    const user = userEvent.setup();
    render(<AppShell onSectionChange={onSectionChange}>Workspace content</AppShell>);

    await user.click(screen.getByRole('button', { name: 'Settings' }));

    expect(onSectionChange).toHaveBeenCalledWith('Settings');
  });
});
