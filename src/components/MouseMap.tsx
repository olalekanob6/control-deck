import { useState } from 'react';
import { mouseDefault } from '../domain/configuration';
import { MouseRender } from './DeviceDiagrams';
import projection from '../assets/g502/projection.json';

type View = keyof typeof projection;
type Pin = typeof projection.top.pins[number];

// The render and projected button outlines share the same 600 x 420 canvas.
// Only label positions are laid out by hand. Keep each side in spatial order.
const left = [8, 9, 7, 6, 5, 4];
const right = [1, 2, 10, 3, 11];

function label(view: View, { button, at: [x, y] }: Pin) {
  if (view === 'side') {
    const above = button === 7 || button === 8;
    const cx = above ? (button === 8 ? 140 : 345) : [485, 300, 115][button - 4];
    const cy = above ? 42 : 378;
    const offset = above ? 1 : -1;
    return {
      center: [cx, cy],
      line: `M${cx} ${cy} v${offset * 37} L${x} ${y - offset * 22} V${y - offset * 5}`,
    };
  }
  const west = left.includes(button);
  const cy = west ? 38 + left.indexOf(button) * 68 : 40 + right.indexOf(button) * 85;
  const direction = west ? -1 : 1;
  return {
    center: [west ? 72 : 528, cy],
    line: `M${west ? 141 : 459} ${cy} H${west ? 163 : 437} L${x + direction * 16} ${y} H${x + direction * 5}`,
  };
}

interface Props {
  assignments: string[];
  selected: number;
  select: (index: number) => void;
}

export default function MouseMap({ assignments, selected, select }: Props) {
  const [view, setView] = useState<View>('top');
  const [hover, setHover] = useState<number>();
  const controls = projection[view].pins.map(pin => ({ ...pin, ...label(view, pin), index: pin.button - 1 }));
  const highlight = (index: number) => ({
    'data-selected': selected === index, 'data-hover': hover === index,
  });
  const pointer = (index: number) => ({
    onClick: () => select(index),
    onPointerEnter: () => setHover(index),
    onPointerLeave: () => setHover(undefined),
  });

  return <>
    <div className="ms-line">
      <h2 id="ms-buttons">Button assignments</h2>
      <div className="ms-view" role="group" aria-label="Mouse view">
        {(['top', 'side'] as const).map(item =>
          <button key={item} type="button" aria-pressed={view === item}
            onClick={() => { setHover(undefined); setView(item); }}>
            {item === 'top' ? 'Top view' : 'Thumb side'}
          </button>)}
      </div>
    </div>
    <p>{view === 'top' ? 'Choose a button on the mouse or select its label.'
      : controls.some(pin => pin.index === selected)
        ? 'Select a thumb or DPI button. Top view shows all 11 controls.'
        : `Button ${selected + 1} is in Top view. Select a side button to edit it.`}</p>
    <div className="ms-map" data-view={view} role="group" aria-label="Mouse buttons">
      <svg viewBox="0 0 600 420" aria-hidden="true">
        <MouseRender view={view} />
        {controls.map(({ button, index, path }) =>
          <g key={button} data-mouse-button={button} className="ms-target" {...highlight(index)} {...pointer(index)}>
            <path className="ms-part" d={path} />
          </g>)}
        {controls.map(({ index, line }) =>
          <path key={index} className="ms-leader" d={line} {...highlight(index)} />)}
        {controls.map(({ index, at: [x, y] }) =>
          <g key={index} data-pin={index+1} className="ms-target" {...highlight(index)} {...pointer(index)}>
            <circle cx={x} cy={y} r="11" fill="transparent"/>
            <circle className="ms-pin" cx={x} cy={y} r="5"/>
          </g>)}
      </svg>
      {controls.map(({ index, button, center: [x, y] }) => {
        const action = assignments[index];
        const changed = action !== mouseDefault.assignments[index];
        return <button type="button" className="ms-callout" key={button}
          style={{ top: `${y / 420 * 100}%`, left: `${x / 600 * 100}%` }}
          title={`Button ${button} · ${mouseDefault.assignments[index]} → ${action}`}
          aria-pressed={selected === index} aria-label={`Button ${button}, ${action}`}
          {...highlight(index)} {...pointer(index)} onFocus={() => setHover(index)} onBlur={() => setHover(undefined)}>
          <span>{button}</span><b>{action}</b>{changed && <i aria-label="Remapped" />}
        </button>;
      })}
    </div>
  </>;
}
