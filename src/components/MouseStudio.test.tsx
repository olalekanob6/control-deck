import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import MouseStudio from './MouseStudio';
import { mouseDefault, validMouse } from '../domain/configuration';

const button = (name: string) => screen.getByRole('button', { name });

it('edits from the diagram, preserves the physical label and restores only that button', async () => {
  const user = userEvent.setup();
  const { container } = render(<MouseStudio />);
  const back = container.querySelector('[data-mouse-button="4"]');
  expect(back).toBeInTheDocument();
  await user.click(back!);
  expect(button('Button 4, Back')).toHaveAttribute('aria-pressed', 'true');
  await user.click(button('Copy'));
  expect(screen.getByLabelText('Button action')).toHaveValue('Copy');
  expect(screen.getByRole('heading', { name: /Button 4.*Back/ })).toBeVisible();
  await user.click(button('Button 5, Forward'));
  await user.click(button('Paste'));
  await user.click(button('Button 4, Copy'));
  await user.click(button('Restore button'));
  expect(button('Button 4, Back')).toHaveAttribute('aria-pressed', 'true');
  expect(button('Button 5, Paste')).toBeVisible();
});

it('combines presets, typed DPI, fine steps and light swatches in one local save', async () => {
  const user = userEvent.setup();
  const onSave = vi.fn((_value: typeof mouseDefault) => true);
  render(<MouseStudio onSave={onSave} />);
  const field = screen.getByLabelText('Preview DPI');
  await user.click(button('2400 DPI'));
  expect(field).toHaveValue(2400);
  await user.click(button('Increase DPI'));
  expect(field).toHaveValue(2450);
  await user.clear(field);
  await user.type(field, '2350');
  await user.click(button('Decrease DPI'));
  await user.click(button('Amber'));
  expect(onSave).not.toHaveBeenCalled();
  await user.click(button('Save mouse settings'));
  expect(onSave).toHaveBeenCalledWith({ ...mouseDefault, dpi: 2300, lighting: 'Amber' });
  expect(validMouse(onSave.mock.calls[0]?.at(0))).toBe(true);
});

it('protects invalid input, supports undoing a reset and returning to the saved profile', async () => {
  const user = userEvent.setup();
  const onSave = vi.fn((_value: typeof mouseDefault) => true);
  const onDirty = vi.fn();
  render(<MouseStudio initial={{ ...mouseDefault, dpi: 1600 }} onSave={onSave} onDirty={onDirty} />);
  const field = screen.getByLabelText('Preview DPI');
  await user.clear(field);
  await user.type(field, '1501');
  expect(screen.getByRole('alert')).toHaveTextContent(/50/);
  expect(onDirty).toHaveBeenLastCalledWith(true);
  await user.click(button('Save mouse settings'));
  expect(onSave).not.toHaveBeenCalled();
  await user.click(button('2400 DPI'));
  await user.click(button('Reset preview'));
  expect(field).toHaveValue(800);
  await user.click(button('Undo reset'));
  expect(field).toHaveValue(2400);
  await user.click(button('Revert changes'));
  expect(field).toHaveValue(1600);
  expect(onDirty).toHaveBeenLastCalledWith(false);
});

it('accepts local DPI between 100 and 25600 in steps of 50 only', () => {
  for (const dpi of [100, 2350, 2400, 25600]) expect(validMouse({ ...mouseDefault, dpi })).toBe(true);
  for (const dpi of [0, 50, 1651, 200.5, 25650, NaN]) expect(validMouse({ ...mouseDefault, dpi })).toBe(false);
});

it('switches Blender views without losing the selected button or a pending action', async () => {
  const user = userEvent.setup();
  const { container } = render(<MouseStudio />);
  const drawing = () => container.querySelector('.ms-map image')?.getAttribute('href');
  expect(drawing()).toContain('g502-top');
  await user.click(button('Button 4, Back'));
  await user.click(button('Copy'));
  await user.click(button('Thumb side'));
  expect(drawing()).toContain('g502-side');
  expect(button('Button 4, Copy')).toHaveAttribute('aria-pressed', 'true');
  await user.click(container.querySelector('[data-mouse-button="6"]')!);
  await user.click(button('Top view'));
  expect(screen.getByLabelText('Button action')).toHaveValue('DPI shift');
  expect(button('Button 4, Copy')).toBeVisible();
});
