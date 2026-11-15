import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DeviceHub from './DeviceHub';

describe('DeviceHub illustrative profiles', () => {
  it('identifies the listed devices as examples and not connected or detected hardware', () => {
    render(<DeviceHub />);

    expect(screen.getByText(/browse illustrative profiles; no connected hardware is shown/i)).toBeInTheDocument();
    expect(screen.getByText('DEMO DATA · NOT DETECTED HARDWARE')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/illustrative demo profiles only\. no hardware is connected or detected/i);
    expect(screen.getByRole('heading', { name: 'Example device profiles' })).toBeInTheDocument();

    const profiles = screen.getByRole('list');
    expect(within(profiles).getAllByRole('button')).toHaveLength(3);
    expect(within(profiles).getAllByText('Demo profile')).toHaveLength(3);
    expect(within(profiles).getByText('Logitech G502 X (illustrative profile)')).toBeInTheDocument();
    expect(screen.getByText(/profiles shown are sample content for preview purposes/i)).toBeInTheDocument();
  });

  it('keeps profile selection available as an observable mock action', () => {
    const onSelect = vi.fn();
    render(<DeviceHub onSelect={onSelect} />);

    const profile = screen.getByRole('button', { name: 'Select example profile: Keychron Q1 Pro' });
    expect(profile).toHaveTextContent('Demo profile');
    expect(profile).toHaveTextContent('RGB lighting');

    profile.click();

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({
      id: 'keychron-q1-pro',
      name: 'Keychron Q1 Pro',
      status: 'Demo profile',
    }));
  });

  it('makes example-only capabilities explicit for the illustrative mouse profile', () => {
    render(<DeviceHub />);

    const mouseProfile = screen.getByRole('button', { name: 'Select example profile: Logitech G502 X (illustrative profile)' });
    expect(mouseProfile).toHaveTextContent('Example: RGB lighting');
    expect(mouseProfile).toHaveTextContent('Example: Macros');
    expect(mouseProfile).toHaveTextContent('Example: Polling rate');
  });
});
