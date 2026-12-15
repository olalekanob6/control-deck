import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DeviceHub from './DeviceHub';

describe('DeviceHub illustrative profiles', () => {
  it('identifies the listed devices as examples and not connected or detected hardware', () => {
    render(<DeviceHub />);

    expect(screen.getByText(/choose a device to edit its local profile/i)).toBeInTheDocument();
    expect(screen.getByText('LOCAL PREVIEW')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/illustrative demo profiles only\. changes stay local/i);
    expect(screen.getByRole('heading', { name: 'Example device profiles' })).toBeInTheDocument();

    const profiles = screen.getByRole('list');
    expect(within(profiles).getAllByRole('button')).toHaveLength(3);
    expect(within(profiles).getAllByText('Demo profile')).toHaveLength(3);
    expect(within(profiles).getByText('Logitech G502 HERO')).toBeInTheDocument();
    expect(screen.getByText(/800 DPI/)).toBeVisible();
  });

  it('keeps profile selection available as an observable mock action', () => {
    const onSelect = vi.fn();
    render(<DeviceHub onSelect={onSelect} />);

    const profile = screen.getByRole('button', { name: 'Select example profile: Keychron C3 Pro 8K' });
    expect(profile).toHaveTextContent('Demo profile');
    expect(profile).toHaveTextContent('RGB lighting');
    expect(profile).toHaveTextContent('USB wired');
    expect(profile).toHaveTextContent('TKL');
    expect(profile).not.toHaveTextContent('Wireless');

    profile.click();

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({
      id: 'keychron-c3-pro-8k',
      name: 'Keychron C3 Pro 8K',
      status: 'Demo profile',
    }));
  });

  it('makes example-only capabilities explicit for the illustrative mouse profile', () => {
    render(<DeviceHub />);

    const mouseProfile = screen.getByRole('button', { name: 'Select example profile: Logitech G502 HERO' });
    expect(mouseProfile).toHaveTextContent('Example: RGB lighting');
    expect(mouseProfile).toHaveTextContent('Example: DPI');
    expect(mouseProfile).toHaveTextContent('Example: 11 buttons');
  });
});
