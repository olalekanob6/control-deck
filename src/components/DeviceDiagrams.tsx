import top from '../assets/g502/g502-top.webp';
import side from '../assets/g502/g502-side.webp';
import projection from '../assets/g502/projection.json';
import { useId } from 'react';
import { spanishTkl } from '../domain/spanishTkl';

// These diagrams reflect the selected profile, never a physical device reading.
export function KeyboardDiagram() {
  const id = useId();
  return <svg viewBox="0 0 640 248" aria-hidden="true">
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor="#50606b"/><stop offset="1" stopColor="#222b34"/>
      </linearGradient>
    </defs>
    <rect x="7" y="13" width="626" height="230" rx="14" fill="#060b10"/>
    <rect x="7" y="6" width="626" height="230" rx="14" fill="#121a20" stroke="#64717b" strokeWidth="2"/>
    <rect x="16" y="15" width="608" height="212" rx="8" fill="currentColor" opacity=".22"/>
    {spanishTkl.map((row, i) => row.map(key => {
      const w = key.width * 8 - 3;
      const h = key.code === 'Intro' ? 65 : 31;
      const accent = ['Esc','Intro','Space'].includes(key.code);
      return <g key={key.code} transform={`translate(${26+(key.start-1)*8} ${21+i*34})`}>
        <rect width={w} height={h} rx="4" fill="#0b1014"/>
        <rect x="1" y="1" width={w-2} height={h-5} rx="3" fill={accent ? 'currentColor' : `url(#${id})`} stroke="#85929a" strokeOpacity=".4"/>
        <text x={w/2} y={h/2+1} fontSize={key.label.length > 3 ? 8 : 10} textAnchor="middle" fill={accent ? '#172734' : '#effaff'}>{key.label}</text>
      </g>;
    }))}
    <rect x="525" y="137" width="80" height="3" rx="1.5" fill="currentColor"/>
  </svg>;
}

export function MouseRender({ view }: { view: keyof typeof projection }) {
  return <g className="ms-body">
    <image href={view === 'top' ? top : side} width="600" height="420" />
    <g fill="currentColor">
      {projection[view].leds.map(path => <path key={path} d={path} />)}
    </g>
  </g>;
}

export function MouseDiagram() {
  return <svg viewBox="0 0 600 420" aria-hidden="true"><MouseRender view="top" /></svg>;
}
