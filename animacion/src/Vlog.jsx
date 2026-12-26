// Vlog: formato animado de Sherine. Capas dibujadas a mano sobre base.mp4 (ya cortada y encuadrada por vlog/base.py)
import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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
const Trazo = ({d, p = 1, color = BLANCO, g = 9, borde = NEGRO}) => <>
  {borde && <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={borde} strokeWidth={g + 9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.01 ? 0.85 : 0} />}
  <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={g} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.01 ? 1 : 0} /></>;
const Svg = ({w, h, children}) => <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible', display: 'block'}}>{children}</svg>;
const contorno = (n, c = NEGRO) => ({WebkitTextStroke: `${n}px ${c}`, paintOrder: 'stroke fill'});
const Letras = ({texto, desde, px, color = BLANCO, borde = 16, paso = 0.03}) => { const {t, fps} = usar(); let i = 0;
  return <div style={{fontFamily: MANO, fontSize: px, lineHeight: 0.92, color, textAlign: 'center', whiteSpace: 'nowrap', ...contorno(borde)}}>
    {texto.split('').map((c, j) => { const e = desde < 0 ? 1 : muelle(t - desde - i++ * paso, fps); return <span key={j} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - e) * 60}px) rotate(${(1 - e) * -18 + Math.sin(j * 5) * 2.5}deg) scale(${e})`}}>{c}</span>; })}</div>; };

const Taza = () => <Svg w={230} h={240}><path d="M30 80 H170 L156 215 Q100 235 46 215 Z" fill={BLANCO} stroke={NEGRO} strokeWidth="10" strokeLinejoin="round" /><path d="M168 105 Q225 105 210 150 Q200 180 161 176" fill="none" stroke={NEGRO} strokeWidth="26" strokeLinecap="round" /><path d="M168 105 Q225 105 210 150 Q200 180 161 176" fill="none" stroke={BLANCO} strokeWidth="9" strokeLinecap="round" /><ellipse cx="100" cy="82" rx="68" ry="16" fill="#5b3a26" stroke={NEGRO} strokeWidth="8" /></Svg>;
const Vapor = ({t}) => <Svg w={140} h={90}>{[20, 65, 110].map((x, i) => <Trazo key={i} g={7} d={`M${x} 85 q-18 -20 0 -40 q18 -20 0 -40`} p={(t * 1.4 + i * 0.25) % 1} />)}</Svg>;
const Lata = () => <Svg w={150} h={270}><path d="M28 34 L122 34 L138 62 V226 L122 250 H28 L12 226 V62 Z" fill={SOL} stroke={NEGRO} strokeWidth="10" strokeLinejoin="round" /><path d="M12 150 L138 95 V226 L122 250 H28 L12 226 Z" fill={SELVA} stroke="none" opacity=".95" /><path d="M28 34 L122 34 L138 62 V226 L122 250 H28 L12 226 V62 Z" fill="none" stroke={NEGRO} strokeWidth="10" strokeLinejoin="round" /><path d="M84 88 L48 158 H76 L62 212 L106 132 H78 Z" fill={BLANCO} stroke={NEGRO} strokeWidth="7" strokeLinejoin="round" /></Svg>;
const KWay = () => <Svg w={250} h={270}><path d="M88 60 Q125 0 162 60 L215 95 L238 190 L200 200 L190 150 V252 H60 V150 L50 200 L12 190 L35 95 Z" fill={SOL} stroke={NEGRO} strokeWidth="10" strokeLinejoin="round" /><path d="M96 68 Q125 30 154 68 Q125 96 96 68 Z" fill={NEGRO} /><path d="M125 92 V250" stroke={NEGRO} strokeWidth="6" /><path d="M75 195 h32 M143 195 h32" stroke={NEGRO} strokeWidth="6" strokeLinecap="round" /></Svg>;

const Chip = ({desde, dur, hora, lugar, y = 300}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps), s = interpolate(q, [dur - 0.2, dur], [1, 0], lim);
  return <Capa x={540} y={y} giro={-4} e={e * s} k={3}><div style={{textAlign: 'center'}}><div style={{fontFamily: MANO, fontSize: 176, lineHeight: 0.9, color: BLANCO, ...contorno(20)}}>{hora}</div>
    <div style={{display: 'inline-block', marginTop: 4, background: SOL, color: NEGRO, fontFamily: MANO, fontSize: 62, padding: '2px 30px 8px', transform: 'rotate(2deg)', clipPath: `inset(0 ${100 - interpolate(q, [0.15, 0.4], [0, 100], lim)}% 0 0)`}}>{lugar}</div></div></Capa>; };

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

const Foto = ({p}) => { const {t, fps} = usar(); const q = t - p.t; if (q < 0 || q >= p.d) return null; const e = muelle(q, fps, {damping: 10});
  return <AbsoluteFill style={{background: SELVA}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 18}, (_, i) => { const a = (i / 18) * Math.PI * 2 + q * 0.35, b = a + 0.17; return <path key={i} d={`M540 1000 L${540 + 1600 * Math.cos(a)} ${1000 + 1600 * Math.sin(a)} L${540 + 1600 * Math.cos(b)} ${1000 + 1600 * Math.sin(b)} Z`} fill={ARENA} opacity=".28" />; })}</svg>
    <Img src={staticFile('sherine.png')} style={{position: 'absolute', left: 40, top: 480, width: 1000, transformOrigin: '50% 100%', transform: `rotate(${-3 * e}deg) scale(${0.86 + 0.14 * e})`, filter: 'drop-shadow(0 14px 26px rgba(0,0,0,.4))'}} />
    <Capa x={540} y={330} giro={-4} k={2}><Letras texto="mission" desde={p.t + 0.02} px={150} /></Capa><Capa x={540} y={480} giro={-4} k={2}><Letras texto="durian" desde={p.t + 0.16} px={250} color={SOL} borde={24} /></Capa>
    <AbsoluteFill style={{background: '#fff', opacity: interpolate(q, [0, 0.14], [0.9, 0], lim)}} /></AbsoluteFill>; };

const Lluvia = ({desde, hasta}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || t > hasta) return null; const e = muelle(q, fps) * interpolate(t, [hasta - 0.25, hasta], [1, 0], lim);
  return <><Capa x={540} y={300} e={e * 1.15} k={4}><Svg w={620} h={250}><path d="M110 215 Q20 205 40 135 Q55 85 125 98 Q150 25 245 38 Q320 -15 395 50 Q490 25 515 105 Q600 110 590 170 Q580 220 510 215 Z" fill={BLANCO} stroke={NEGRO} strokeWidth="13" strokeLinejoin="round" /><path d="M175 160 q35 28 70 0 M330 125 q45 32 90 0" fill="none" stroke={NEGRO} strokeWidth="9" strokeLinecap="round" /></Svg></Capa>
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: e > 0.6 ? 1 : 0}}>{Array.from({length: 26}, (_, i) => { const x = 150 + ((i * 197) % 780), v = 1500 + (i % 5) * 160, y = 440 + ((q * v + i * 331) % 1300); return <g key={i} opacity={interpolate(y, [440, 520, 1500, 1680], [0, 1, 1, 0], lim)}><path d={`M${x} ${y} l-9 62`} stroke={NEGRO} strokeWidth="15" strokeLinecap="round" opacity=".55" /><path d={`M${x} ${y} l-9 62`} stroke={BLANCO} strokeWidth="8" strokeLinecap="round" /></g>; })}</svg></>; };

const Cartel = ({desde, dur}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps, {damping: 12, stiffness: 240}), s = interpolate(q, [dur - 0.18, dur], [0, 1], lim);
  return <><AbsoluteFill style={{background: 'rgba(17,17,17,.38)', opacity: Math.min(1, q * 8) * (1 - s)}} /><div style={{position: 'absolute', left: 190, top: 300, transform: `translateY(${s * -1700}px) rotate(${-5 + (1 - e) * 22}deg) scale(${1.7 - 0.7 * e})`, opacity: Math.min(1, q * 12)}}>
    <div style={{width: 700, background: ARENA, padding: '34px 44px 40px', boxSizing: 'border-box', textAlign: 'center', boxShadow: '0 26px 60px rgba(0,0,0,.45)', fontFamily: MANO, color: NEGRO}}><div style={{fontSize: 150, lineHeight: 0.95}}>recherché</div>
      <Img src={staticFile('durian.jpg')} style={{width: 612, height: 520, objectFit: 'cover', border: `8px solid ${NEGRO}`, boxSizing: 'border-box'}} /><div style={{fontSize: 92, lineHeight: 1.1, marginTop: 12}}>le durian</div><div style={{fontSize: 56, lineHeight: 1}}>signe particulier : il pue</div></div>
    <div style={{position: 'absolute', left: 250, top: -34, width: 200, height: 66, background: 'rgba(232,197,71,.88)', transform: 'rotate(3deg)'}} /></div></>; };

const Nota = ({desde, hasta, x, y, texto, px = 92, giro = -4, color = BLANCO, flecha, k = 5}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const q = t - desde, s = interpolate(t, [hasta - 0.15, hasta], [1, 0], lim);
  return <>{flecha && <svg width={1080} height={1920} style={{position: 'absolute', opacity: s}}><Trazo d={flecha[0]} p={interpolate(q, [0.15, 0.45], [0, 1], lim)} g={11} color={SOL} /><Trazo d={flecha[1]} p={interpolate(q, [0.42, 0.55], [0, 1], lim)} g={11} color={SOL} /></svg>}
    <Capa x={x} y={y} giro={giro} k={k} e={s}>{texto.split('\n').map((l, i) => <Letras key={i} texto={l} desde={desde + i * 0.18} px={px} color={color} paso={0.015} />)}</Capa></>; };

const Tut = ({desde, hasta}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; return <>{[[300, 520, 0, 150, -12], [760, 690, 0.16, 190, 8], [380, 900, 0.34, 170, -6], [770, 1080, 0.5, 130, 12], [560, 330, 0.62, 210, 4]].map(([x, y, r, px, g], i) => { const q = t - desde - r; if (q < 0) return null;
    return <Capa key={i} x={x + Math.sin(t * 70 + i) * 7} y={y} giro={g} k={i} e={muelle(q, fps, {damping: 8, stiffness: 300})}><div style={{fontFamily: MANO, fontSize: px, color: i % 2 ? SOL : BLANCO, ...contorno(20)}}>tuuut</div></Capa>; })}</>; };
const Pegatina = ({desde, hasta, x, y, giro, k, children}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const e = muelle(t - desde, fps) * interpolate(t, [hasta - 0.14, hasta], [1, 0], lim);
  return <Capa x={x} y={y} giro={giro + (1 - e) * 60} e={e * 1.25} k={k}><div style={{filter: 'drop-shadow(0 0 0 #fff) drop-shadow(0 8px 12px rgba(0,0,0,.35))'}}>{children}</div></Capa>; };

export const Vlog = ({planos, audio}) => { const {t, fps} = usar(); const P = Object.fromEntries(planos.map((x) => [x.id, x])), en = (id, r) => P[id] ? P[id].t + r : 1e9;
  // cambios de lugar: barrido rapido de camara (5 fotogramas a cada lado)
  let v = 0; for (const id of ['moto1', 'servie', 'super', 'trafic', 'grab', 'kway']) if (P[id]) { const q = (t - P[id].t) * 30; if (Math.abs(q) < 5) v = Math.max(v, 1 - Math.abs(q) / 5) * 1; if (Math.abs(q) < 5) v = (q < 0 ? 1 : -1) * Math.abs(v); }
  const a = Math.abs(v), m = P.pluie ? muelle(t - en('pluie', 1.15), fps, {damping: 14}) * interpolate(t, [en('super', -0.3), en('super', -0.12)], [1, 0], lim) : 0, sacude = P.klaxon && t > en('klaxon', 1.5) && t < en('klaxon', 2.5) ? 1 : 0;
  return <AbsoluteFill style={{background: m > 0 ? SELVA : NEGRO}}>
    <svg width="0" height="0" style={{position: 'absolute'}}><filter id="barrido" x="-20%" width="140%"><feGaussianBlur stdDeviation={`${a * 70} 0`} /></filter></svg>
    <OffthreadVideo muted src={staticFile('base.mp4')} style={{position: 'absolute', width: 1080, height: 1920, borderRadius: m * 60, boxShadow: m > 0 ? `0 0 0 ${m * 14}px ${BLANCO}, 0 30px 70px rgba(0,0,0,.45)` : 'none', transform: m > 0 ? `translateY(${m * 110}px) rotate(${m * -2}deg) scale(${1 - m * 0.2})` : a ? `translateX(${-v * 90}px) scale(${1 + a * 0.22})` : sacude ? `translate(${Math.sin(t * 90) * 9}px,${Math.cos(t * 77) * 7}px) scale(1.03)` : 'none', filter: a ? 'url(#barrido)' : 'none'}} />
    <Pegatina desde={en('cafe', 0.34)} hasta={en('dire', 0)} x={205} y={560} giro={-10} k={1}><div style={{position: 'absolute', left: 32, top: -86}}><Vapor t={t} /></div><Taza /></Pegatina>
    <Pegatina desde={en('cafe', 1.24)} hasta={en('dire', 0)} x={885} y={600} giro={12} k={2}><Lata /></Pegatina>
    <Lluvia desde={en('pluie', 1.2)} hasta={en('super', -0.12)} />
    <Chip desde={en('moto1', 0.12)} dur={1.95} hora="16h06" lugar="en route !" y={1400} />
    <Chip desde={en('super', 0.12)} dur={1.6} hora="16h22" lugar="le supermarché" />
    <Cartel desde={en('cherche', 2.3)} dur={1.16} />
    <Nota desde={en('trouve', 0.12)} hasta={en('sent', 0)} x={540} y={380} texto="trouvé !" px={230} color={SOL} />
    <Nota desde={en('sent', 0.15)} hasta={en('trafic', -0.1)} x={560} y={330} texto={'il les sent un par un'} px={112} flecha={['M860 400 Q960 470 850 590', 'M905 560 L848 592 L842 528']} />
    <Nota desde={en('sent', 1.35)} hasta={en('trafic', -0.1)} x={540} y={1330} texto={'celui qui pue le plus,\nc\'est le bon'} px={112} color={SOL} giro={-3} k={7} />
    <Tut desde={en('klaxon', 1.5)} hasta={en('klaxon', 2.6)} />
    <Pegatina desde={en('kway', 1.5)} hasta={en('besoin', 0)} x={880} y={400} giro={10} k={3}><KWay /></Pegatina>
    <Gancho d={P.gancho ? P.gancho.d : 0} />
    {P.foto && <Foto p={P.foto} />}
    <Subs planos={planos} />
  </AbsoluteFill>; };
