import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import MouseStudio from './MouseStudio';
import KeyboardStudio from './KeyboardStudio';
import { spanishTkl } from '../domain/spanishTkl';
import matrix from '../../electron/iso.json';

afterEach(() => vi.unstubAllGlobals());

it('shares the ISO positions of all 88 physical keycaps with the writer', () => {
  expect(matrix.map(row=>row.filter(Boolean))).toEqual(spanishTkl.map(row=>row.map(k=>k.code)));
});

it('keeps edits and save local, reviews one setting and can undo the completed operation', async () => {
  const apply = vi.fn().mockResolvedValueOnce({status:'reported',token:'abc'}).mockResolvedValue({status:'cancelled'});
  vi.stubGlobal('controlDeck',{apply});
  const user = userEvent.setup();
  const view = render(<MouseStudio/>);
  await user.click(screen.getByRole('button',{name:'1600 DPI'}));
  await user.click(screen.getByRole('button',{name:'Save mouse settings'}));
  expect(apply).not.toHaveBeenCalled();
  await user.click(screen.getByRole('button',{name:'Review DPI'}));
  expect(apply).toHaveBeenCalledWith({kind:'dpi',value:1600});
  await screen.findByRole('button',{name:'Undo device change'});
  view.unmount();
  render(<MouseStudio/>);
  await user.click(await screen.findByRole('button',{name:'Undo device change'}));
  expect(apply).toHaveBeenLastCalledWith({kind:'undo',token:'abc'});
  expect(await screen.findByText(/Cancelled/)).toBeVisible();
});

it('sends the explicitly selected VIA layer and ISO key, never the demo layer number', async () => {
  const apply = vi.fn().mockResolvedValue({status:'cancelled'});
  vi.stubGlobal('controlDeck',{apply});
  const user = userEvent.setup();
  render(<KeyboardStudio/>);
  await user.click(screen.getByRole('button',{name:'Ñ'}));
  await user.type(screen.getByLabelText('Key or shortcut'),'C');
  await user.selectOptions(screen.getByLabelText('VIA layer'),'3');
  await user.click(screen.getByRole('button',{name:'Review key'}));
  expect(apply).toHaveBeenCalledWith({kind:'key',key:'Ñ',layer:3,value:'C'});
});
