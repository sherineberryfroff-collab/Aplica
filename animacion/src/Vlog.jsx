// Vlog: formato animado de Sherine. Titulos sin contorno e incrustaciones Liquid Glass (26/12/2026) sobre base.mp4 (ya cortada y encuadrada por vlog/base.py)
import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, continueRender, delayRender, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vidrio} from './Berry.jsx';
import {Icono} from './iconos.jsx';
const MANO = 'Caveat Brush V', POP = 'Poppins V', BLANCO = '#F4F1EC', NEGRO = '#111111', SOL = '#E8C547', SELVA = '#4A5A3C', ARENA = '#D8C3A5';
const espera = delayRender('fuentes');
Promise.all([[MANO, 'CaveatBrush-Regular.ttf'], [POP, 'Poppins-Bold.ttf']].map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load()))
  .then((l) => { l.forEach((x) => document.fonts.add(x)); continueRender(espera); });
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const usar = () => { const f = useCurrentFrame(), {fps} = useVideoConfig(); return {t: f / fps, fps, f}; };
const muelle = (t, fps, o = {}) => t < 0 ? 0 : spring({frame: t * fps, fps, config: {damping: 11, stiffness: 190, mass: 0.7, ...o}});
// temblor de dibujo a mano: cambia 7 veces por segundo
const boil = (t, k = 0) => { const n = Math.floor(t * 7) + k * 13; return [Math.sin(n * 12.9) * 1.6, Math.sin(n * 7.3) * 1.2]; };
const Capa = ({x, y, giro = 0, e = 1, k = 0, op = 1, children}) => { const {t} = usar(); const [r, d] = boil(t, k);
  return <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `translate(-50%,-50%) translate(${d}px,${-d}px) rotate(${giro + r}deg) scale(${e})`}}>{children}</div>; };
const Trazo = ({d, p = 1, color = BLANCO, g = 9, borde = null}) => <>
  {borde && <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={borde} strokeWidth={g + 9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.01 ? 0.85 : 0} />}
  <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={g} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.01 ? 1 : 0} /></>;
const Svg = ({w, h, children}) => <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible', display: 'block'}}>{children}</svg>;
const contorno = () => ({textShadow: '0 6px 30px rgba(0,0,0,.5), 0 2px 7px rgba(0,0,0,.38)'});
const Letras = ({texto, desde, px, color = BLANCO, borde = 16, paso = 0.03}) => { const {t, fps} = usar(); let i = 0;
  return <div style={{fontFamily: MANO, fontSize: px, lineHeight: 0.92, color, textAlign: 'center', whiteSpace: 'nowrap', ...contorno(borde)}}>
    {texto.split('').map((c, j) => { const e = desde < 0 ? 1 : muelle(t - desde - i++ * paso, fps); return <span key={j} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - e) * 60}px) rotate(${(1 - e) * -18 + Math.sin(j * 5) * 2.5}deg) scale(${e})`}}>{c}</span>; })}</div>; };

// casilla de cristal con un icono de linea que se mueve
const Casilla = ({lado = 236, children}) => <Vidrio tono="rgba(17,17,17,.26)" radio={66} estilo={{position: 'relative', width: lado, height: lado, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</Vidrio>;
const lin = {fill: 'none', stroke: '#fff', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round'};
const Dib = ({px = 150, children}) => <svg width={px} height={px} viewBox="0 0 24 24" {...lin} style={{filter: 'drop-shadow(0 2px 8px rgba(0,0,0,.35))', overflow: 'visible'}}>{children}</svg>;
const Taza = ({t}) => <Dib><path d="M4 10h12.500v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16.500 11.500h1.800a2.700 2.700 0 0 1 0 5.400h-1.900" />{[7, 10.2, 13.4].map((x, i) => <path key={i} d={`M${x} 7.300q-1.200-1.300 0-2.600q1.200-1.300 0-2.600`} pathLength={1} strokeDasharray="0.6 1" strokeDashoffset={1.2 - ((t * 1.3 + i * 0.3) % 1.6)} />)}</Dib>;
const Lata = ({t}) => <Dib><path d="M7.500 2.500h9l1.500 3v13l-1.500 3h-9l-1.500-3v-13zM6 5.500h12M6 18.500h12" /><path d="M13 8l-3.400 4.600h2.600l-1.200 3.600 3.600-4.900H12z" fill={SOL} stroke={SOL} opacity={0.75 + 0.25 * Math.sin(t * 16)} /></Dib>;
const KWay = () => <Dib><path d="M8.500 6.200Q12 .8 15.500 6.200L20 8.500 21.500 16l-3 .7-1-3.700v8.200h-11V13l-1 3.700-3-.7L4 8.500z" /><path d="M9.300 6.600Q12 3.800 14.700 6.600Q12 9.200 9.300 6.600zM12 8.800v12.400M8.500 16.500h1.800M13.700 16.500h1.800" /></Dib>;

const Chip = ({desde, dur, hora, lugar, icono, y = 300}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps, {damping: 14}), s = interpolate(q, [dur - 0.18, dur], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - e) * 60}px) scale(${(0.8 + 0.2 * e) * (0.9 + 0.1 * s)})`}}><Vidrio tono="rgba(17,17,17,.26)" radio={70} estilo={{position: 'relative', display: 'flex', alignItems: 'center', gap: 30, padding: '20px 54px 24px 40px', whiteSpace: 'nowrap'}}>
    <Icono nombre={icono} px={122} color="#fff" /><div style={{fontFamily: MANO, color: '#fff'}}><div style={{fontSize: 128, lineHeight: 0.92}}>{hora}</div><div style={{fontSize: 58, lineHeight: 1, color: SOL, clipPath: `inset(-20% ${100 - interpolate(q, [0.15, 0.45], [0, 104], lim)}% -20% 0)`}}>{lugar}</div></div></Vidrio></div>; };

const Subs = ({planos}) => { const {t, fps} = usar(); const p = planos.find((x) => t >= x.t && t < x.t + x.d); if (!p || !p.pal.length) return null;
  const i = p.pal.findLastIndex((x) => t >= x[0] - 0.02); if (i < 0) return null; const [ini, tx] = p.pal[i]; if (i === p.pal.length - 1 && t > ini + 1.3) return null;
  const fuerte = tx.endsWith('*'), e = muelle(t - ini + 0.03, fps, {damping: 13, stiffness: 260});
  return <div style={{position: 'absolute', left: 60, right: 60, top: fuerte ? 1290 : 1330, textAlign: 'center'}}><div style={{display: 'inline-block', transform: `scale(${0.7 + 0.3 * e}) rotate(${fuerte ? -3 : 0}deg)`,
    ...(fuerte ? {fontFamily: MANO, fontSize: 142, lineHeight: 0.95, color: SOL, ...contorno(18)} : {fontFamily: POP, fontSize: 64, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.5)'})}}>{tx.replace('*', '')}</div></div>; };

const Gancho = ({d}) => { const {t} = usar(); if (t > d) return null; const [a] = boil(t, 1);
  return <><Capa x={540} y={360} giro={-4} k={1}><Letras texto="le fruit qui" desde={-1} px={150} /></Capa>
    <Capa x={540} y={530} giro={-4} k={1} e={1 + 0.05 * Math.sin(t * 14)}><Letras texto="PUE" desde={-1} px={300} color={SOL} borde={26} /></Capa>
    <Capa x={540} y={735} giro={-4} k={1}><Letras texto="le plus au monde" desde={-1} px={136} /></Capa>
    {[[190, 1000], [450, 940], [860, 1010]].map(([x, y], i) => <Capa key={i} x={x} y={y + a} k={i}><Svg w={80} h={170}><Trazo g={10} color={SOL} d="M40 165 q-40 -38 0 -76 q40 -38 0 -80" p={interpolate(t, [0.05 + i * 0.1, 0.5 + i * 0.1], [0.35, 1], lim)} /></Svg></Capa>)}</>; };

const Foto = ({p}) => { const {t, fps} = usar(); const q = t - p.t; if (q < 0 || q >= p.d) return null; const e = muelle(q, fps, {damping: 12});
  return <AbsoluteFill><AbsoluteFill style={{backdropFilter: 'blur(26px) brightness(.72) saturate(1.1)'}} />
    <Vidrio tono="rgba(17,17,17,.26)" radio={80} estilo={{position: 'absolute', left: 90, top: 200, width: 900, height: 1180, transform: `scale(${0.85 + 0.15 * e})`}} />
    <Capa x={540} y={340} giro={-3} k={2}><Letras texto="mission" desde={p.t + 0.02} px={140} /></Capa><Capa x={540} y={500} giro={-3} k={2}><Letras texto="durian" desde={p.t + 0.14} px={270} color={SOL} /></Capa>
    <Img src={staticFile('sherine_limpia.png')} style={{position: 'absolute', left: 30, top: 545, width: 1020, transformOrigin: '50% 100%', transform: `translateY(${(1 - e) * 160}px) scale(${0.9 + 0.1 * e})`, filter: 'drop-shadow(0 16px 34px rgba(0,0,0,.45))'}} />
    <AbsoluteFill style={{background: '#fff', opacity: interpolate(q, [0, 0.14], [0.85, 0], lim)}} /></AbsoluteFill>; };

const Lluvia = ({desde, hasta}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || t > hasta) return null; const e = muelle(q, fps, {damping: 14}), s = interpolate(t, [hasta - 0.2, hasta], [1, 0], lim);
  return <><svg width={1080} height={1920} style={{position: 'absolute', opacity: s}}>{Array.from({length: 46}, (_, i) => { const l = 50 + (i % 4) * 26, x = (i * 197) % 1080, v = 1700 + (i % 5) * 220, y = 260 + ((q * v + i * 331) % 1800); return <path key={i} d={`M${x} ${y} l${-l * 0.14} ${l}`} stroke="#fff" strokeWidth={2.5 + (i % 3)} strokeLinecap="round" opacity={(0.35 + (i % 3) * 0.2) * interpolate(q, [0, 0.25], [0, 1], lim)} />; })}</svg>
    <div style={{position: 'absolute', left: 540, top: 250, transform: `translate(-50%,-50%) translateY(${Math.sin(t * 2.4) * 8}px) scale(${e * (0.85 + 0.15 * s)})`}}><Vidrio tono="rgba(17,17,17,.26)" radio={90} estilo={{position: 'relative', padding: '14px 56px 18px 40px', display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap'}}><Icono nombre="lluvia" px={150} color="#fff" /><div style={{fontFamily: MANO, fontSize: 104, color: '#fff'}}>il va pleuvoir</div></Vidrio></div></>; };

const Cartel = ({desde, dur}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps, {damping: 14, stiffness: 220}), s = interpolate(q, [dur - 0.16, dur], [0, 1], lim);
  return <div style={{position: 'absolute', left: 160, top: 190, transform: `translateY(${s * -1500 + (1 - e) * 500}px) rotate(${-3 + (1 - e) * 10}deg) scale(${0.8 + 0.2 * e})`}}>
    <Vidrio tono="rgba(17,17,17,.26)" radio={76} estilo={{position: 'relative', width: 760, padding: '26px 30px 34px', textAlign: 'center', fontFamily: MANO, color: '#fff'}}><div style={{fontSize: 150, lineHeight: 1}}>recherché</div>
      <div style={{margin: '14px 0 16px', height: 600, borderRadius: 50, overflow: 'hidden', position: 'relative'}}><Sequence from={Math.round(desde * fps)} layout="none"><OffthreadVideo muted src={staticFile('durian.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence><div style={{position: 'absolute', inset: 0, borderRadius: 50, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.35)'}} /></div>
      <div style={{fontSize: 96, lineHeight: 1, color: SOL}}>le durian</div><div style={{fontSize: 54, lineHeight: 1.2}}>signe particulier : il pue</div></Vidrio></div>; };

// frase en una tarjeta de cristal
const Frase = ({desde, hasta, y, lineas, px = 84, color = '#fff', giro = 0}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const e = muelle(t - desde, fps, {damping: 14}), s = interpolate(t, [hasta - 0.15, hasta], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - e) * 50}px) rotate(${giro}deg) scale(${(0.82 + 0.18 * e) * (0.9 + 0.1 * s)})`}}><Vidrio tono="rgba(17,17,17,.26)" radio={60} estilo={{position: 'relative', padding: '18px 50px 26px', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: MANO, fontSize: px, lineHeight: 1.02, color}}>{lineas.map((l, i) => <div key={i}>{l}</div>)}</Vidrio></div>; };

const Nota = ({desde, hasta, x, y, texto, px = 92, giro = -4, color = BLANCO, flecha, k = 5}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const q = t - desde, s = interpolate(t, [hasta - 0.15, hasta], [1, 0], lim);
  return <>{flecha && <svg width={1080} height={1920} style={{position: 'absolute', opacity: s}}><Trazo d={flecha[0]} p={interpolate(q, [0.15, 0.45], [0, 1], lim)} g={11} color={SOL} /><Trazo d={flecha[1]} p={interpolate(q, [0.42, 0.55], [0, 1], lim)} g={11} color={SOL} /></svg>}
    <Capa x={x} y={y} giro={giro} k={k} e={s}>{texto.split('\n').map((l, i) => <Letras key={i} texto={l} desde={desde + i * 0.18} px={px} color={color} paso={0.015} />)}</Capa></>; };

const Tut = ({desde, hasta}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; return <>{[[300, 520, 0, 150, -12], [760, 690, 0.16, 190, 8], [380, 900, 0.34, 170, -6], [770, 1080, 0.5, 130, 12], [560, 330, 0.62, 210, 4]].map(([x, y, r, px, g], i) => { const q = t - desde - r; if (q < 0) return null;
    return <Capa key={i} x={x + Math.sin(t * 70 + i) * 7} y={y} giro={g} k={i} e={muelle(q, fps, {damping: 8, stiffness: 300})}><div style={{fontFamily: MANO, fontSize: px, color: i % 2 ? SOL : BLANCO, ...contorno(20)}}>tuuut</div></Capa>; })}</>; };
const Pegatina = ({desde, hasta, x, y, giro, k, children}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const e = muelle(t - desde, fps) * interpolate(t, [hasta - 0.14, hasta], [1, 0], lim);
  return <Capa x={x} y={y} giro={giro + (1 - e) * 24} e={e} k={k}><Casilla>{children}</Casilla></Capa>; };

// limpio: solo cortes, zooms y barridos, sin nada escrito ni encima (para el color)
export const Vlog = ({planos, limpio, base = 'base.mp4'}) => { const {t, fps} = usar(); const P = Object.fromEntries(planos.map((x) => [x.id, x])), en = (id, r) => P[id] ? P[id].t + r : 1e9;
  // cambios de lugar: barrido rapido de camara (5 fotogramas a cada lado)
  let v = 0; for (const id of ['moto1', 'servie', 'super', 'trafic', 'grab', 'kway', 'saca', 'casa', ...(P.saca ? [] : ['huele'])]) if (P[id]) { const q = (t - P[id].t) * 30; if (Math.abs(q) < 5) v = Math.max(v, 1 - Math.abs(q) / 5) * 1; if (Math.abs(q) < 5) v = (q < 0 ? 1 : -1) * Math.abs(v); }
  const a = Math.abs(v), m = P.pluie && !limpio ? muelle(t - en('pluie', 1.15), fps, {damping: 14}) * interpolate(t, [en('super', -0.3), en('super', -0.12)], [1, 0], lim) : 0, sacude = P.klaxon && !limpio && t > en('klaxon', 1.5) && t < en('klaxon', 2.5) ? 1 : 0;
  return <AbsoluteFill style={{background: NEGRO}}>
    <svg width="0" height="0" style={{position: 'absolute'}}><filter id="barrido" x="-20%" width="140%"><feGaussianBlur stdDeviation={`${a * 70} 0`} /></filter></svg>
    {m > 0 && <OffthreadVideo muted src={staticFile(base)} style={{position: 'absolute', width: 1080, height: 1920, transform: 'scale(1.25)', filter: 'blur(34px) brightness(.62)'}} />}
    <OffthreadVideo muted src={staticFile(base)} style={{position: 'absolute', width: 1080, height: 1920, borderRadius: m * 60, boxShadow: m > 0 ? `0 0 0 ${m * 3}px rgba(255,255,255,.7), 0 30px 70px rgba(0,0,0,.45)` : 'none', transform: m > 0 ? `translateY(${m * 110}px) rotate(${m * -1.5}deg) scale(${1 - m * 0.19})` : a ? `translateX(${-v * 90}px) scale(${1 + a * 0.22})` : sacude ? `translate(${Math.sin(t * 90) * 9}px,${Math.cos(t * 77) * 7}px) scale(1.03)` : 'none', filter: a ? 'url(#barrido)' : 'none'}} />
    {!limpio && <>
    <Pegatina desde={en('cafe', 0.34)} hasta={en('dire', 0)} x={180} y={420} giro={-6} k={1}><Taza t={t} /></Pegatina>
    <Pegatina desde={en('cafe', 1.24)} hasta={en('dire', 0)} x={900} y={420} giro={6} k={2}><Lata t={t} /></Pegatina>
    <Lluvia desde={en('pluie', 1.2)} hasta={en('super', -0.1)} />
    <Chip desde={en('moto1', 0.1)} dur={2.05} hora="16h06" lugar="en route !" icono="scooter" y={1420} />
    <Chip desde={en('super', 0.1)} dur={1.65} hora="16h22" lugar="le supermarché" icono="caddie" y={330} />
    <Cartel desde={en('cherche', 2.3)} dur={1.16} />
    <Nota desde={en('trouve', 0.1)} hasta={en('sent', 0)} x={540} y={400} texto="trouvé !" px={270} color={SOL} />
    <Frase desde={en('sent', 0.12)} hasta={en('saca', -0.02)} y={330} lineas={['il les sent un par un']} />
    <Frase desde={en('sent', 1.35)} hasta={en('saca', -0.02)} y={1400} lineas={['celui qui pue le plus,', "c'est le bon"]} giro={-2} />
    <Frase desde={en('saca', 0.1)} hasta={en('huele', 0)} y={330} lineas={['le voilà']} px={150} />
    <Tut desde={en('klaxon', 1.5)} hasta={en('klaxon', 2.6)} />
    <Pegatina desde={en('kway', 1.5)} hasta={en('besoin', 0)} x={910} y={250} giro={6} k={3}><KWay /></Pegatina>
    <Chip desde={en('casa', 0.1)} dur={1.5} hora="17h02" lugar="à la maison" icono="casa" y={300} />
    <Nota desde={en('fin', 0.9)} hasta={1e9} x={540} y={270} texto="bon… on goûte ?" px={150} k={6} />
    <Gancho d={P.gancho ? P.gancho.d : 0} />
    {P.foto && <Foto p={P.foto} />}
    <Subs planos={planos} /></>}
  </AbsoluteFill>; };
