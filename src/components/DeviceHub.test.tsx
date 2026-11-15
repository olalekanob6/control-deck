import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DeviceHub from './DeviceHub';

describe('DeviceHub', () => {
  it('clearly separates example profiles from actual disconnected hardware', () => {
    render(<DeviceHub />);
    expect(screen.getByRole('heading', { name: 'Example device profiles' })).toBeInTheDocument();
    expect(screen.getByText(/illustrative demo profiles/i)).toBeInTheDocument();
    expect(screen.getByText(/no hardware is connected or detected/i)).toBeInTheDocument();
    expect(screen.getAllByText('Demo profile')).toHaveLength(3);
  });

  it('makes choosing the first sample profile explicit', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<DeviceHub onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: /select example profile: Keychron Q1 Pro/i }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'keychron-q1-pro', status: 'Demo profile' }));
  });
});
