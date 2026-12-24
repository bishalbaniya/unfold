const paths = {
  arrow: 'M2 12h19m-8-8 8 8-8 8',
  expand: 'M10 10 2 2m0 7V2h7m5 8 8-8m-7 0h7v7m-8 5 8 8m0-7v7h-7m-5-8-8 8m7 0H2v-7',
  unfold: 'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zm7-2v16m6-14v16',
  menu: 'M2 7h20M2 12h20M2 17h20',
  grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  plus: 'M3 12h18M12 3v18', minus: 'M3 12h18',
  fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  close:'M4 4l16 16M4 20 20 4',
  pan:'M12 1v22M1 12h22M8 5l4-4 4 4M8 19l4 4 4-4M5 8l-4 4 4 4m14-8 4 4-4 4',
};

export function Icon({name, size=19}: {name: keyof typeof paths; size?: number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d={paths[name]}/></svg>;
}

export function Brand(){
  return <div className="brand"><div className="flex items-center gap-2.5">
    <svg width="36" height="28" viewBox="0 0 36 28" fill="currentColor" aria-hidden><path d="M0 7 11 1v20L0 27zM12.6 1 23 7v20l-10.4-6zM24.6 7 36 1v20l-11.4 6z"/></svg>
    <strong>UNFOLD<span>.</span></strong></div>
    <small>There’s more than meets the eye.</small></div>;
}
