/*
  Christmas mode switches itself on from 1 Dec to 6 Jan. Plain module (no
  "use client") so the server layout can inline the boot snippet.
*/

export const FESTIVE_KEY = "festive";

export function inSeason(d = new Date()) {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

/** Runs before first paint: a saved choice wins, else the date decides. Keep in sync with inSeason(). */
export const festiveBoot = `var f=localStorage.getItem('${FESTIVE_KEY}'),d=new Date(),m=d.getMonth();if(f==='on'||(f!=='off'&&(m===11||(m===0&&d.getDate()<=6))))document.documentElement.dataset.festive='xmas';`;
