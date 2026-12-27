// Vlog: formato animado de Sherine. Titulos sin contorno e incrustaciones Liquid Glass (26/12/2026) sobre base.mp4 (ya cortada y encuadrada por vlog/base.py)
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, continueRender, delayRender, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vidrio} from './Berry.jsx';
import {Icono} from './iconos.jsx';
const POP = 'Poppins V', BLANCO = '#F4F1EC', NEGRO = '#111111', BUTTER = '#F8E7A6', PASTEL = '#CFE3B4', ACENTO = 'var(--acento)', SELVA = '#4A5A3C';
const espera = delayRender('fuentes');
Promise.all([[POP, 'Poppins-Bold.ttf'], ['Pinyon V', 'Pinyon.woff2'], ['Playfair V', 'Playfair-Bold.woff2'], ['Playfair VI', 'Playfair-BoldItalic.woff2']].map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load()))
  .then((l) => { l.forEach((x) => document.fonts.add(x)); continueRender(espera); });
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const usar = () => { const f = useCurrentFrame(), {fps} = useVideoConfig(); return {t: f / fps, fps, f}; };
const muelle = (t, fps, o = {}) => t < 0 ? 0 : spring({frame: t * fps, fps, config: {damping: 11, stiffness: 190, mass: 0.7, ...o}});
const contorno = () => ({textShadow: '0 6px 30px rgba(0,0,0,.5), 0 2px 7px rgba(0,0,0,.38)'});
// combinaciones de fuentes (referencia de Sherine, 27/12/2026): serif grande y apretada, caligrafia encima, linea pequena de palo seco
const PIN = 'Pinyon V', SER = 'Playfair V', ITA = 'Playfair VI';
const Entra = ({desde, k = 0, children, estilo}) => { const {t, fps} = usar(); const e = desde < 0 ? 1 : muelle(t - desde - k * 0.07, fps, {damping: 16, stiffness: 170});
  return <div style={{opacity: Math.min(1, e * 1.3), transform: `translateY(${(1 - e) * 46}px)`, ...estilo}}>{children}</div>; };
const serif = (px) => ({fontFamily: SER, fontSize: px, letterSpacing: '-0.055em', lineHeight: 0.86, whiteSpace: 'nowrap', ...contorno()});
const script = (px) => ({fontFamily: PIN, fontSize: px, lineHeight: 0.8, whiteSpace: 'nowrap', WebkitTextStroke: `${px * 0.011}px currentColor`, ...contorno()});
const chica = (px) => ({fontFamily: POP, fontSize: px, letterSpacing: '0.16em', lineHeight: 1, textTransform: 'uppercase', whiteSpace: 'nowrap', ...contorno()});
// arriba: palo seco · medio: caligrafia · abajo: serif
const Pareja = ({arriba, medio, abajo, px = 260, pm = 1, desde = -1, corre = 0.1}) => <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', color: BLANCO}}>
  {arriba && <Entra desde={desde} estilo={{marginBottom: px * 0.06}}><div style={chica(Math.max(30, px * 0.15))}>{arriba}</div></Entra>}
  <Entra desde={desde} k={1} estilo={{zIndex: 2, marginLeft: px * corre * 2, marginBottom: -px * 0.13}}><div style={{...script(px * 0.98 * pm), color: BLANCO}}>{medio}</div></Entra>
  <Entra desde={desde} k={2}><div style={{...serif(px), color: ACENTO}}>{abajo}</div></Entra></div>;
// palabra destacada dentro de los subtitulos: tres combinaciones que se turnan
const Destaca = ({texto, n}) => { const p = texto.split(' '), px = texto.length > 14 ? 118 : 146;
  if (p.length > 1) { const u = p.pop(), r = p.join(' ');
    return n % 2 ? <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center'}}><div style={{...script(px * 0.98), color: '#fff', marginBottom: -px * 0.16, marginRight: px * 0.5, zIndex: 2}}>{r}</div><div style={{...serif(px * 1.12), color: ACENTO}}>{u}</div></div>
      : <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center'}}><div style={{...serif(px * 0.74), color: '#fff'}}>{r}</div><div style={{...serif(px * 1.1), fontFamily: ITA, color: ACENTO, marginTop: -px * 0.06}}>{u}</div></div>; }
  return n % 2 ? <div style={{...script(px * 1.35), color: ACENTO}}>{texto}</div> : <div style={{...serif(px * 1.12), color: ACENTO}}><span style={{...script(px * 1.7), fontSize: px * 1.7, lineHeight: 0.4, marginRight: -px * 0.06, letterSpacing: 0, textShadow: 'inherit'}}>{texto[0]}</span>{texto.slice(1)}</div>; };

const Chip = ({desde, dur, hora, lugar, icono, y = 300, e: k = 1}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps, {damping: 14}), s = interpolate(q, [dur - 0.18, dur], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - e) * 60}px) scale(${k * (0.8 + 0.2 * e) * (0.9 + 0.1 * s)})`}}><Vidrio tono="rgba(17,17,17,.26)" radio={70} estilo={{position: 'relative', display: 'flex', alignItems: 'center', gap: 30, padding: '20px 54px 24px 40px', whiteSpace: 'nowrap'}}>
    <Icono nombre={icono} px={122} color="#fff" /><div style={{fontFamily: SER, letterSpacing: '-0.04em', color: '#fff'}}><div style={{fontSize: 118, lineHeight: 1}}>{hora}</div><div style={{fontFamily: ITA, letterSpacing: '-0.01em', fontSize: 50, lineHeight: 1.15, color: ACENTO, clipPath: `inset(-20% ${100 - interpolate(q, [0.15, 0.45], [0, 104], lim)}% -20% 0)`}}>{lugar}</div></div></Vidrio></div>; };

const Subs = ({planos, baja = 0}) => { const {t, fps} = usar(); const p = planos.find((x) => t >= x.t && t < x.t + x.d); if (!p || !p.pal.length) return null;
  const i = p.pal.findLastIndex((x) => t >= x[0] - 0.02); if (i < 0) return null; const [ini, tx] = p.pal[i]; if (i === p.pal.length - 1 && t > ini + 1.3) return null;
  const fuerte = tx.endsWith('*'), e = muelle(t - ini + 0.03, fps, {damping: 15, stiffness: 240}), n = planos.slice(0, planos.indexOf(p)).reduce((s, x) => s + x.pal.filter((y) => y[1].endsWith('*')).length, 0) + p.pal.slice(0, i).filter((y) => y[1].endsWith('*')).length;
  return <div style={{position: 'absolute', left: 40, right: 40, top: 1370 + (t < baja ? 135 : 0), textAlign: 'center'}}><div style={{position: 'absolute', left: 0, right: 0, transform: `translateY(-50%) scale(${0.8 + 0.2 * e})`}}>
    {fuerte ? <Destaca texto={tx.replace('*', '')} n={n} /> : <div style={{fontFamily: POP, fontSize: 62, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.5)'}}>{tx}</div>}</div></div>; };

// titulo de portada: visible desde el fotograma 0
const Titulo = ({lineas: [arriba, medio, abajo], y, fin, baja, px = 260, pm, corre}) => { const {t} = usar(); if (t > fin) return null; const s = interpolate(t, [fin - 0.25, fin], [1, 0], lim);
  return <>{!baja && <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.28) 22%, transparent 42%)', opacity: s}} />}
    <div style={{position: 'absolute', left: 540, top: y, opacity: s, transform: `translate(-50%,-50%) scale(${1 + 0.035 * t / fin})`}}><Pareja arriba={arriba} medio={medio} abajo={abajo} px={px} pm={pm} corre={corre} /></div></>; };
// foto congelada con « mission durian »
const Foto = ({desde, hasta, lineas: [arriba, medio, abajo], px = 250}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || t >= hasta) return null; const e = muelle(q, fps, {damping: 14});
  return <AbsoluteFill><AbsoluteFill style={{backdropFilter: 'blur(26px) brightness(.62) saturate(1.05)'}} />
    <Vidrio tono="rgba(17,17,17,.26)" radio={80} estilo={{position: 'absolute', left: 90, top: 215, width: 900, height: 1180, transform: `scale(${0.88 + 0.12 * e})`}} />
    <div style={{position: 'absolute', left: 540, top: 470, transform: 'translate(-50%,-50%)'}}><Pareja arriba={arriba} medio={medio} abajo={abajo} px={px} desde={desde + 0.03} /></div>
    <Img src={staticFile('sherine_color.png')} style={{position: 'absolute', left: 30, top: 600, width: 1020, transformOrigin: '50% 100%', transform: `translateY(${(1 - e) * 160}px) scale(${0.9 + 0.1 * e + 0.02 * q})`, filter: 'drop-shadow(0 16px 34px rgba(0,0,0,.45))'}} />
    <AbsoluteFill style={{background: '#fff', opacity: interpolate(q, [0, 0.16], [0.85, 0], lim)}} /></AbsoluteFill>; };
// caos de trafico: planos reales que se amontonan cada vez mas rapido y tiemblan
const CAOS = [[1, 60, 210, 560, 640, -5], [2, 500, 560, 540, 600, 4], [3, 20, 900, 520, 640, 3], [4, 560, 130, 500, 560, 6], [5, 470, 1020, 580, 640, -4], [6, 30, 480, 420, 620, -8], [7, 300, 250, 600, 560, 2], [8, 250, 760, 500, 760, -3]];
const Caos = ({desde, hasta}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const T = hasta - desde, q = (t - desde) / T, fz = 3 + q * 13, g = Math.floor(t * 15), r = (k) => Math.sin(g * 12.9898 + k * 78.233);
  return <AbsoluteFill style={{transform: `translate(${r(1) * fz}px,${r(2) * fz}px) rotate(${r(3) * fz * 0.05}deg) scale(${1.02 + q * 0.06})`}}>{CAOS.map(([n, x, y, w, h, giro], i) => { const ini = desde + T * 0.86 * Math.pow(i / CAOS.length, 0.72), a = t - ini; if (a < 0) return null; const e = muelle(a, fps, {damping: 13, stiffness: 320});
    return <div key={n} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 44, overflow: 'hidden', boxShadow: '0 18px 50px rgba(0,0,0,.5)', transform: `translate(${r(n + 5) * fz * 0.6}px,${r(n + 9) * fz * 0.6}px) rotate(${giro + (1 - e) * 14}deg) scale(${1.5 - 0.5 * e})`, opacity: Math.min(1, a * 14)}}>
      <Sequence from={Math.round(ini * fps)} layout="none"><OffthreadVideo muted src={staticFile(`caos/${n}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + a * 0.22})`}} /></Sequence>
      <div style={{position: 'absolute', inset: 0, borderRadius: 44, boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.55)'}} /></div>; })}</AbsoluteFill>; };
// objeto real recortado (cafe, lata)
const Objeto = ({desde, hasta, img, x, y, alto, giro, k = 1}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const e = muelle(t - desde, fps, {damping: 11, stiffness: 170}), s = interpolate(t, [hasta - 0.14, hasta], [1, 0], lim);
  return <Img src={staticFile(img)} style={{position: 'absolute', left: x, top: y, height: alto, transform: `translate(-50%,-50%) translateY(${(1 - e) * 320 + Math.sin(t * 2.6 + k) * 9}px) rotate(${giro + (1 - e) * 30 + Math.sin(t * 2 + k) * 2}deg) scale(${(0.6 + 0.4 * e) * s})`, filter: 'drop-shadow(0 24px 30px rgba(0,0,0,.5))'}} />; };
// lista de cristal: cada linea entra cuando ella la dice
const Lista = ({ini, fin, titulo, filas, y = 330}) => { const {t, fps} = usar(); if (t < ini || t > fin) return null; const e = muelle(t - ini, fps, {damping: 15}), s = interpolate(t, [fin - 0.15, fin], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,0) translateY(${(1 - e) * 60}px) scale(${(0.85 + 0.15 * e) * (0.92 + 0.08 * s)})`, opacity: s}}><Vidrio tono="rgba(17,17,17,.26)" radio={70} estilo={{position: 'relative', width: 700, padding: '30px 50px 40px', fontFamily: SER, letterSpacing: '-0.045em', color: '#fff', textAlign: 'center'}}>
    <div style={{...chica(34), textShadow: 'none', marginBottom: 12}}>{titulo}</div>{filas.map(([d, x], i) => { const q = muelle(t - d, fps, {damping: 12}); return <div key={i} style={{fontSize: 112, lineHeight: 1.0, fontFamily: i % 2 ? ITA : SER, color: i === filas.length - 1 ? ACENTO : '#fff', opacity: Math.min(1, q * 1.4), transform: `scale(${0.6 + 0.4 * q})`}}>{x}</div>; })}</Vidrio></div>; };

const Lluvia = ({desde, hasta, texto}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || t > hasta) return null; const e = muelle(q, fps, {damping: 14}), s = interpolate(t, [hasta - 0.2, hasta], [1, 0], lim);
  return <>
    <div style={{position: 'absolute', left: 540, top: 205, transform: `translate(-50%,-50%) translateY(${Math.sin(t * 2.4) * 8}px) scale(${e * (0.85 + 0.15 * s)})`}}><Vidrio tono="rgba(17,17,17,.26)" radio={90} estilo={{position: 'relative', padding: '14px 56px 18px 40px', display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap'}}><Icono nombre="lluvia" px={150} color="#fff" /><div style={{fontFamily: SER, letterSpacing: '-0.04em', fontSize: 84, lineHeight: 1.2, color: '#fff'}}>{texto.split('|').map((x, j) => <span key={j} style={j % 2 ? {fontFamily: ITA, color: ACENTO} : null}>{x}</span>)}</div></Vidrio></div></>; };

const Cartel = ({desde, dur, textos}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps, {damping: 14, stiffness: 220}), s = interpolate(q, [dur - 0.16, dur], [0, 1], lim);
  return <div style={{position: 'absolute', left: 160, top: 190, transform: `translateY(${s * -1500 + (1 - e) * 500}px) rotate(${-3 + (1 - e) * 10}deg) scale(${0.8 + 0.2 * e})`}}>
    <Vidrio tono="rgba(17,17,17,.26)" radio={76} estilo={{position: 'relative', width: 760, padding: '26px 30px 34px', textAlign: 'center', fontFamily: SER, letterSpacing: '-0.05em', color: '#fff'}}><div style={{fontSize: 146, lineHeight: 1.05}}>{textos[0]}</div>
      <div style={{margin: '14px 0 16px', height: 600, borderRadius: 50, overflow: 'hidden', position: 'relative'}}><Sequence from={Math.round(desde * fps)} layout="none"><OffthreadVideo muted src={staticFile('durian.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence><div style={{position: 'absolute', inset: 0, borderRadius: 50, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.35)'}} /></div>
      <div style={{fontFamily: ITA, fontSize: 92, lineHeight: 1, color: ACENTO}}>{textos[1]}</div><div style={{...chica(27), textShadow: 'none', letterSpacing: '0.08em', marginTop: 18}}>{textos[2]}</div></Vidrio></div>; };

// frase en una tarjeta de cristal
const Frase = ({desde, hasta, y, lineas, px = 84, color = '#fff', giro = 0}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const e = muelle(t - desde, fps, {damping: 14}), s = interpolate(t, [hasta - 0.15, hasta], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - e) * 50}px) rotate(${giro}deg) scale(${(0.82 + 0.18 * e) * (0.9 + 0.1 * s)})`}}><Vidrio tono="rgba(17,17,17,.26)" radio={60} estilo={{position: 'relative', padding: '18px 50px 26px', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: SER, letterSpacing: '-0.04em', fontSize: px, lineHeight: 1.1, color}}>{lineas.map((l, i) => <div key={i}>{l.split('|').map((x, j) => <span key={j} style={j % 2 ? {fontFamily: ITA, color: ACENTO} : null}>{x}</span>)}</div>)}</Vidrio></div>; };

const CAPAS = {titulo: Titulo, lista: Lista, chip: Chip, lluvia: Lluvia, cartel: Cartel, frase: Frase, foto: Foto, caos: Caos, objeto: Objeto};
// base: montaje con color hecho por vlog/montar.py (ya lleva cortes, zooms y barridos). capas y tiempos: vlog/capas.py
export const Vlog = ({planos, capas = [], base, acento = BUTTER}) => { const {t} = usar();
  const ti = capas.find((c) => c.tipo === 'titulo'), v = {position: 'absolute', width: 1080, height: 1920};
  return <AbsoluteFill style={{background: NEGRO, '--acento': acento}}>
    <OffthreadVideo muted src={staticFile(base)} style={v} />
    {capas.map(({tipo, ...p}, i) => { const C = CAPAS[tipo]; return <C key={i} {...p} />; })}
    <Subs planos={planos} baja={ti && ti.baja ? ti.fin : 0} />
  </AbsoluteFill>; };
