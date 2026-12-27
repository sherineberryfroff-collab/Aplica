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
// zona segura comun de Instagram y TikTok (1080x1920): nada escrito por encima de 270 ni por debajo de 1500, y a partir de media altura dentro de 140-940 (botones a la derecha)
const ANCHO = 800, lienzo = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
const mide = (f, tx, esp) => { lienzo.font = `100px '${f}'`; return lienzo.measureText(tx).width + tx.length * esp * 100; };
// las dos fuentes van en la MISMA linea y entran a la vez (Sherine, 27/12/2026)
const Linea = ({a, b, n = 0, px = 150, ancho = ANCHO, ca = '#fff', cb = ACENTO, plano}) => { const S = 1.22, ini = n % 3 !== 1; // 0 y 2: caligrafia + serif · 1: serif + cursiva
  const fa = ini ? PIN : SER, fb = ini ? SER : ITA, ea = ini ? 0 : -0.055, w = (a ? mide(fa, a, ea) * (ini ? S : 1) + 26 : 0) + mide(fb, b, -0.055), p = Math.min(px, ancho / w * 100);
  return <div style={{display: 'inline-flex', alignItems: 'baseline', justifyContent: 'center', whiteSpace: 'nowrap', gap: p * (ini ? 0.24 : 0.24)}}>
    {a && <span style={{...(ini ? script(p * S) : serif(p)), color: ca, ...(plano && {textShadow: 'none', filter: 'none'})}}>{a}</span>}<span style={{...serif(p), fontFamily: fb, color: cb, ...(plano && {textShadow: 'none', filter: 'none'})}}>{b}</span></div>; };
const parte = (texto) => { const p = texto.split(' '), k = p.length > 3 ? p.length - 2 : p.length - 1; return [p.slice(0, k).join(' '), p.slice(k).join(' ')]; };
const Destaca = ({texto, n}) => { const [a, b] = parte(texto); return a ? <Linea a={a} b={b} n={n} px={136} /> : <Linea b={b} n={n % 2} px={156} />; };

// pinzas, clips y chinchetas de Sherine que sujetan las tarjetas: [{img, x, y (respecto al borde de arriba, x en %), alto, giro}]
const Sujeta = ({pinza = []}) => pinza.map((p, i) => <Img key={i} src={staticFile(`rec/${p.img}.png`)} style={{position: 'absolute', left: `${p.x ?? 50}%`, top: p.y ?? 0, height: p.alto, transform: `translate(-50%,-50%) rotate(${p.giro || 0}deg)`, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))', zIndex: 3}} />);
const Pieza = ({img, x, y, alto, giro = 0, e = 1, extra = '', sombra = true}) => <Img src={staticFile(`rec/${img}.png`)} style={{position: 'absolute', left: x, top: y, height: alto, transform: `translate(-50%,-50%) rotate(${giro + (1 - e) * 25}deg) scale(${e}) ${extra}`, filter: sombra ? 'drop-shadow(0 14px 18px rgba(0,0,0,.4))' : 'none'}} />;
// dibujos a mano en blanco: se mueven un poco a saltos, como dibujados fotograma a fotograma
const TRAZOS = {brillo: ['M50 6 C53 38 62 47 94 50 C62 53 53 62 50 94 C47 62 38 53 6 50 C38 47 47 38 50 6 Z', 1], estrella: ['M50 6 L62 38 L96 40 L69 60 L79 93 L50 74 L22 94 L31 61 L5 41 L39 38 Z', 1], asterisco: ['M50 12 L50 88 M16 32 L84 69 M84 31 L17 70'], flecha: ['M8 20 C20 70 50 86 88 72 M66 54 L90 71 L70 94'], olor: ['M24 90 C4 72 44 62 24 42 C8 26 34 20 28 6 M54 92 C34 74 74 62 54 42 C38 26 64 20 58 6 M84 90 C64 72 104 62 84 42 C68 26 94 20 88 6'], rayos: ['M14 58 L34 66 M30 20 L46 44 M66 8 L66 36']};
const Garabato = ({tipo, x, y, px = 80, giro = 0, color = '#fff', q = 9, d = 0}) => { const {t} = usar(); const [p, lleno] = TRAZOS[tipo], a = Math.floor(t * 7), o = interpolate(q - d, [0, 0.28], [0, 1], lim); if (o <= 0) return null;
  return <svg viewBox="0 0 100 100" style={{position: 'absolute', left: x - px / 2, top: y - px / 2, width: px, height: px, overflow: 'visible', transform: `rotate(${giro + (a % 2 ? 5 : -4)}deg) scale(${(lleno ? o : 1) * (a % 3 ? 1 : 1.06)})`, filter: 'drop-shadow(0 3px 7px rgba(0,0,0,.4))'}}><path d={p} pathLength={1} fill={lleno ? color : 'none'} stroke={color} strokeWidth={lleno ? 3 : 6.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={lleno ? 'none' : 1} strokeDashoffset={lleno ? 0 : 1 - o} /></svg>; };
const Garabatos = ({desde, hasta, lista}) => { const {t} = usar(); if (t < desde || t > hasta) return null; return lista.map((g, i) => <Garabato key={i} q={t - desde + (desde === 0 ? 1 : 0)} d={i * 0.06} {...g} />); };
const Etiqueta = ({children, px = 38, giro = -2, fondo = '#CFE3B4'}) => <span style={{display: 'inline-block', background: fondo, color: '#1c1c1a', fontFamily: POP, fontSize: px, letterSpacing: '-0.02em', lineHeight: 1, padding: `${px * 0.28}px ${px * 0.42}px ${px * 0.32}px`, transform: `rotate(${giro}deg)`, whiteSpace: 'nowrap'}}>[{children}]</span>;
const Rotulo = ({desde, hasta, x, y, texto}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const e = muelle(t - desde, fps, {damping: 11}); return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${e})`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,.35))'}}><Etiqueta px={50} giro={-5}>{texto}</Etiqueta></div>; };
const Polaroid = ({x, y, ancho, giro, e = 1, children, pinza}) => <div style={{position: 'absolute', left: x, top: y, width: ancho, background: '#fbf9f4', padding: ancho * 0.055, paddingBottom: ancho * 0.19, boxSizing: 'border-box', transform: `translate(-50%,-50%) rotate(${giro + (1 - e) * 20}deg) scale(${e})`, boxShadow: '0 16px 34px rgba(0,0,0,.38)'}}><div style={{height: ancho * 0.92, overflow: 'hidden', position: 'relative'}}>{children}</div><Sujeta pinza={pinza} /></div>;
// rombo de los Sims encima de cada persona en la cocina (coronillas sacadas con vlog/cabezas.py)
const Rombos = ({planos}) => { const {t, fps} = usar(); const p = planos.find((x) => t >= x.t - 0.001 && t < x.t + x.d - 0.001); if (!p) return null; const f = Math.round((t - p.t) * fps);
  return p.cab.map((c, i) => { const h = c[Math.min(f, c.length - 1)]; if (!h) return null; const alto = p.alto, a = c.findIndex(Boolean), b = c.findLastIndex(Boolean), o = Math.min(a < 3 ? 1 : (f - a + 1) / 5, b > c.length - 4 ? 1 : (b - f + 1) / 5, 1), g = Math.cos(t * 3.4 + i);
    return <Img key={i} src={staticFile('rec/n_rombo_hd.png')} style={{position: 'absolute', left: h[0], top: Math.max(alto / 2 + 40, h[1] - alto / 2 - 34 + Math.sin(t * 3 + i) * 8), height: alto, opacity: o, transform: `translate(-50%,-50%) scaleX(${0.7 + 0.3 * Math.abs(g)})`, filter: `brightness(${1 + 0.16 * g}) drop-shadow(0 0 16px rgba(140,230,60,.5))`}} />; }); };
const Chip = ({desde, dur, hora, lugar, icono, y = 300, e: k = 1, pinza}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps, {damping: 14}), s = interpolate(q, [dur - 0.18, dur], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - e) * 60}px) scale(${k * (0.8 + 0.2 * e) * (0.9 + 0.1 * s)})`}}><Sujeta pinza={pinza} /><Vidrio tono="rgba(17,17,17,.26)" radio={70} estilo={{position: 'relative', display: 'flex', alignItems: 'center', gap: 30, padding: '20px 54px 24px 40px', whiteSpace: 'nowrap'}}>
    <Icono nombre={icono} px={122} color="#fff" /><div style={{fontFamily: SER, letterSpacing: '-0.04em', color: '#fff'}}><div style={{fontSize: 118, lineHeight: 1}}>{hora}</div><div style={{fontFamily: ITA, letterSpacing: '-0.01em', fontSize: 50, lineHeight: 1.15, color: ACENTO, clipPath: `inset(-20% ${100 - interpolate(q, [0.15, 0.45], [0, 104], lim)}% -20% 0)`}}>{lugar}</div></div></Vidrio></div>; };

const Subs = ({planos}) => { const {t, fps} = usar(); const p = planos.find((x) => t >= x.t && t < x.t + x.d); if (!p || !p.pal.length) return null;
  const i = p.pal.findLastIndex((x) => t >= x[0] - 0.02); if (i < 0) return null; const [ini, tx] = p.pal[i]; if (i === p.pal.length - 1 && t > ini + 1.3) return null;
  const fuerte = tx.endsWith('*'), e = muelle(t - ini + 0.03, fps, {damping: 15, stiffness: 240}), n = planos.slice(0, planos.indexOf(p)).reduce((s, x) => s + x.pal.filter((y) => y[1].endsWith('*')).length, 0) + p.pal.slice(0, i).filter((y) => y[1].endsWith('*')).length;
  return <div style={{position: 'absolute', left: 40, right: 40, top: 1375, textAlign: 'center'}}><div style={{position: 'absolute', left: 0, right: 0, transform: `translateY(-50%) scale(${0.8 + 0.2 * e})`}}>
    {fuerte ? <Destaca texto={tx.replace('*', '')} n={n} /> : <div style={{fontFamily: POP, fontSize: 62, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.5)'}}>{tx}</div>}</div></div>; };

// titulo de portada: visible desde el fotograma 0
const Titulo = ({lineas: [arriba, medio, abajo], y, fin, baja, px = 210}) => { const {t} = usar(); if (t > fin) return null; const s = interpolate(t, [fin - 0.25, fin], [1, 0], lim);
  return <>{!baja && <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.28) 22%, transparent 42%)', opacity: s}} />}
    <div style={{position: 'absolute', left: 540, top: y, opacity: s, textAlign: 'center', color: BLANCO, transform: `translate(-50%,-50%) scale(${1 + 0.03 * t / fin})`}}><div style={{...chica(32), marginBottom: 26}}>{arriba}</div><Linea a={medio} b={abajo} px={px} ancho={ANCHO} /></div></>; };
// « mission durian »: collage con su durian de fondo, papel roto, polaroid, camara y pegatinas. Todo sale del material de Sherine
const PAPEL = 'polygon(' + Array.from({length: 26}, (_, i) => `${i * 4}% ${1.2 + 1.1 * Math.sin(i * 2.7) + 0.7 * Math.sin(i * 6.1)}%`).concat(Array.from({length: 40}, (_, i) => `${98.6 + 0.9 * Math.sin(i * 3.1)}% ${i * 2.5}%`), Array.from({length: 26}, (_, i) => `${100 - i * 4}% ${98.4 + 1.1 * Math.sin(i * 2.3) + 0.6 * Math.sin(i * 5.3)}%`), Array.from({length: 40}, (_, i) => `${1.2 + 0.9 * Math.sin(i * 2.9)}% ${100 - i * 2.5}%`)).join(',') + ')';
const Foto = ({desde, hasta, etiqueta, lineas: [medio, abajo], px = 200}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || t >= hasta) return null; const m = (k, d = 12) => muelle(q - k, fps, {damping: d, stiffness: 210}), e = m(0, 14);
  const durian = <Sequence from={Math.round(desde * fps)} layout="none"><OffthreadVideo muted src={staticFile('durian.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>;
  return <AbsoluteFill style={{overflow: 'hidden'}}><Img src={staticFile('pila.jpg')} style={{position: 'absolute', height: 1920, left: 540, transform: `translateX(-50%) scale(${1.04 + 0.05 * q})`, filter: 'brightness(.86)'}} />
    <div style={{position: 'absolute', left: 95, top: 300, width: 890, height: 1130, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.45))', transform: `rotate(${-2 + (1 - e) * -8}deg) scale(${0.7 + 0.3 * e})`}}><div style={{width: '100%', height: '100%', background: 'linear-gradient(160deg,#f7f3ea,#ece4d5)', clipPath: PAPEL}} /><Sujeta pinza={[{img: 'n_pinza_cromo', x: 50, y: 0, alto: 190}]} /></div>
    <Pieza img="durian_largo" x={890} y={760} alto={330} giro={14} e={m(0.12)} />
    <div style={{position: 'absolute', left: 540, top: 520, textAlign: 'center', transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * e})`}}><div style={{marginBottom: 18}}><Etiqueta>{etiqueta}</Etiqueta></div><Linea a={medio} b={abajo} px={px} ancho={750} ca="#1c1c1a" cb="#4A5A3C" plano /></div>
    <Polaroid x={215} y={870} ancho={330} giro={-9} e={m(0.08)} pinza={[{img: 'n_chincheta', x: 52, y: 8, alto: 96}]}>{durian}</Polaroid>
    <Img src={staticFile('sherine_color.png')} style={{position: 'absolute', left: 60, top: 600, width: 960, transformOrigin: '50% 100%', transform: `translateY(${(1 - e) * 160}px) scale(${0.9 + 0.1 * e + 0.015 * q})`, filter: 'drop-shadow(0 0 1px #fff) drop-shadow(0 16px 30px rgba(0,0,0,.45))'}} />
    <div style={{position: 'absolute', left: 860, top: 1395, width: 370, transform: `translate(-50%,-50%) rotate(${8 + (1 - m(0.16)) * 25}deg) scale(${m(0.16)})`, filter: 'drop-shadow(0 16px 22px rgba(0,0,0,.45))'}}><Img src={staticFile('rec/camara_02.png')} style={{width: '100%', display: 'block'}} /><div style={{position: 'absolute', left: '8%', top: '17%', width: '61%', height: '69%', overflow: 'hidden', borderRadius: 4}}>{durian}</div></div>
    <Pieza img="durian_medio" x={205} y={1365} alto={330} giro={-10} e={m(0.2)} />
    <Pieza img="n_estrella_p" x={925} y={1130} alto={120} giro={12} e={m(0.28)} />
    <Garabato tipo="brillo" x={150} y={640} px={78} q={q} d={0.3} color="#4A5A3C" /><Garabato tipo="estrella" x={960} y={1010} px={64} q={q} d={0.36} /><Garabato tipo="brillo" x={75} y={1090} px={84} q={q} d={0.4} /><Garabato tipo="asterisco" x={90} y={1560} px={64} q={q} d={0.44} />
    <AbsoluteFill style={{background: '#fff', opacity: interpolate(q, [0, 0.16], [0.85, 0], lim)}} /></AbsoluteFill>; };
// caos de trafico: planos reales que se amontonan cada vez mas rapido y tiemblan
const CAOS = [[1, 60, 210, 560, 640, -5], [2, 500, 560, 540, 600, 4], [3, 20, 900, 520, 640, 3], [4, 560, 130, 500, 560, 6], [5, 470, 1020, 580, 640, -4], [6, 30, 480, 420, 620, -8], [7, 300, 250, 600, 560, 2], [8, 250, 760, 500, 760, -3]];
const Caos = ({desde, hasta}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const T = hasta - desde, q = (t - desde) / T, fz = 3 + q * 13, g = Math.floor(t * 15), r = (k) => Math.sin(g * 12.9898 + k * 78.233);
  return <AbsoluteFill style={{transform: `translate(${r(1) * fz}px,${r(2) * fz}px) rotate(${r(3) * fz * 0.05}deg) scale(${1.02 + q * 0.06})`}}>{CAOS.map(([n, x, y, w, h, giro], i) => { const ini = desde + T * 0.86 * Math.pow(i / CAOS.length, 0.72), a = t - ini; if (a < 0) return null; const e = muelle(a, fps, {damping: 13, stiffness: 320});
    return <div key={n} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 44, overflow: 'hidden', boxShadow: '0 18px 50px rgba(0,0,0,.5)', transform: `translate(${r(n + 5) * fz * 0.6}px,${r(n + 9) * fz * 0.6}px) rotate(${giro + (1 - e) * 14}deg) scale(${1.5 - 0.5 * e})`, opacity: Math.min(1, a * 14)}}>
      <Sequence from={Math.round(ini * fps)} layout="none"><OffthreadVideo muted src={staticFile(`caos/${n}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + a * 0.22})`}} /></Sequence>
      <div style={{position: 'absolute', inset: 0, borderRadius: 44, boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.55)'}} /></div>; })}</AbsoluteFill>; };
// piezas recortadas de Sherine (pub/rec): anima 'cuelga' (suero), 'rombo' (gira sobre si), 'tiembla' o nada
const Objeto = ({desde, hasta, img, x, y, alto, giro = 0, k = 1, anima}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const q = t - desde, e = muelle(q, fps, {damping: 12, stiffness: 190}), s = interpolate(t, [hasta - 0.12, hasta], [1, 0], lim);
  if (anima === 'cuelga') { const b = Math.sin(q * 5.2 + k) * 7 * Math.exp(-q * 0.9) + Math.sin(t * 1.7 + k) * 1.2;
    return <div style={{position: 'absolute', left: x, top: y, transformOrigin: `0 ${-y - 200}px`, transform: `translateY(${(1 - e) * -900 - (1 - s) * 900}px) rotate(${b}deg)`, filter: 'drop-shadow(0 18px 26px rgba(0,0,0,.45))'}}><div style={{position: 'absolute', left: -2.5, top: -1200, width: 5, height: 1206, background: 'linear-gradient(90deg,#777,#ddd,#777)'}} /><Img src={staticFile(img)} style={{position: 'absolute', height: alto, transform: 'translateX(-50%)'}} /></div>; }
  const tr = anima === 'rombo' ? `translateY(${Math.sin(t * 3) * 10}px) scale(${e * s}) scaleX(${0.72 + 0.28 * Math.cos(t * 3.6)})` : anima === 'tiembla' ? `translate(${Math.sin(t * 80) * 11}px,${Math.cos(t * 67) * 9}px) rotate(${giro + Math.sin(t * 50) * 3}deg) scale(${(1.25 - 0.25 * e) * s + 0.12 * q})` : `translateY(${(1 - e) * 130}px) rotate(${giro + (1 - e) * 22 + Math.sin(t * 5 + k) * 2.2}deg) scale(${(0.5 + 0.5 * e) * s})`;
  return <Img src={staticFile(img)} style={{position: 'absolute', left: x, top: y, height: alto, transform: `translate(-50%,-50%) ${tr}`, filter: 'drop-shadow(0 14px 22px rgba(0,0,0,.38))'}} />; };
// palabra con las letras 3D
const Letras3D = ({desde, hasta, texto, x = 540, y, alto = 230, juego = 'pal'}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const q = t - desde;
  return <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', transform: 'translate(-50%,-50%)', filter: 'drop-shadow(0 16px 22px rgba(0,0,0,.4))'}}>{texto.split('').map((c, i) => { const e = muelle(q - i * 0.04, fps, {damping: 9, stiffness: 240}); return <Img key={i} src={staticFile(`rec/${juego}_${c}.png`)} style={{height: alto, margin: `0 ${-alto * 0.03}px`, transform: `translateY(${(1 - e) * -160 + Math.sin(t * 9 + i) * 6}px) rotate(${Math.sin(i * 2.4) * 6 + (1 - e) * 30}deg) scale(${e})`}} />; })}</div>; };
// lista de cristal: cada linea entra cuando ella la dice
const Lista = ({ini, fin, titulo, filas, y = 330, pinza}) => { const {t, fps} = usar(); if (t < ini || t > fin) return null; const e = muelle(t - ini, fps, {damping: 15}), s = interpolate(t, [fin - 0.15, fin], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,0) translateY(${(1 - e) * 60}px) scale(${(0.85 + 0.15 * e) * (0.92 + 0.08 * s)})`, opacity: s}}><Sujeta pinza={pinza} /><Vidrio tono="rgba(17,17,17,.26)" radio={56} estilo={{position: 'relative', padding: '52px 40px 26px', whiteSpace: 'nowrap', fontFamily: SER, letterSpacing: '-0.045em', color: '#fff', textAlign: 'center'}}>
    <div style={{...chica(30), textShadow: 'none', marginBottom: 6}}>{titulo}</div><div style={{display: 'flex', gap: 30, fontSize: 68, lineHeight: 1.1}}>{filas.map(([d, x], i) => { const q = muelle(t - d, fps, {damping: 12}); return <span key={i} style={{fontFamily: i % 2 ? ITA : SER, color: i === filas.length - 1 ? ACENTO : '#fff', opacity: Math.min(1, q * 1.4), transform: `scale(${0.6 + 0.4 * q})`}}>{x}</span>; })}</div></Vidrio></div>; };

const Lluvia = ({desde, hasta, texto, pinza}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || t > hasta) return null; const e = muelle(q, fps, {damping: 14}), s = interpolate(t, [hasta - 0.2, hasta], [1, 0], lim);
  return <>
    <div style={{position: 'absolute', left: 540, top: 350, transform: `translate(-50%,-50%) translateY(${Math.sin(t * 2.4) * 8}px) scale(${e * (0.85 + 0.15 * s)})`}}><Sujeta pinza={pinza} /><Vidrio tono="rgba(17,17,17,.26)" radio={90} estilo={{position: 'relative', padding: '14px 56px 18px 40px', display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap'}}><Icono nombre="lluvia" px={150} color="#fff" /><div style={{fontFamily: SER, letterSpacing: '-0.04em', fontSize: 84, lineHeight: 1.2, color: '#fff'}}>{texto.split('|').map((x, j) => <span key={j} style={j % 2 ? {fontFamily: ITA, color: ACENTO} : null}>{x}</span>)}</div></Vidrio></div></>; };

const Cartel = ({desde, dur, textos, pinza}) => { const {t, fps} = usar(); const q = t - desde; if (q < 0 || q > dur) return null; const e = muelle(q, fps, {damping: 14, stiffness: 220}), s = interpolate(q, [dur - 0.16, dur], [0, 1], lim);
  return <div style={{position: 'absolute', left: 540, top: 780, transform: `translate(-50%,-50%) translateY(${s * -1700 + (1 - e) * 500}px) scale(${0.8 + 0.2 * e})`}}>
    <Sujeta pinza={pinza} /><Vidrio tono="rgba(17,17,17,.26)" radio={76} estilo={{position: 'relative', width: 760, padding: '26px 30px 34px', textAlign: 'center', fontFamily: SER, letterSpacing: '-0.05em', color: '#fff'}}><div style={{fontSize: 146, lineHeight: 1.05}}>{textos[0]}</div>
      <div style={{margin: '14px 0 16px', height: 600, borderRadius: 50, overflow: 'hidden', position: 'relative'}}><Sequence from={Math.round(desde * fps)} layout="none"><OffthreadVideo muted src={staticFile('durian.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence><div style={{position: 'absolute', inset: 0, borderRadius: 50, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.35)'}} /></div>
      <div style={{fontFamily: ITA, fontSize: 92, lineHeight: 1, color: ACENTO}}>{textos[1]}</div><div style={{...chica(27), textShadow: 'none', letterSpacing: '0.08em', marginTop: 18}}>{textos[2]}</div></Vidrio></div>; };

// frase en una tarjeta de cristal
const Frase = ({desde, hasta, y, lineas, px = 84, color = '#fff', giro = 0, pinza}) => { const {t, fps} = usar(); if (t < desde || t > hasta) return null; const e = muelle(t - desde, fps, {damping: 14}), s = interpolate(t, [hasta - 0.15, hasta], [1, 0], lim);
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) translateY(${(1 - e) * 50}px) rotate(${giro}deg) scale(${(0.82 + 0.18 * e) * (0.9 + 0.1 * s)})`}}><Sujeta pinza={pinza} /><Vidrio tono="rgba(17,17,17,.26)" radio={60} estilo={{position: 'relative', padding: '18px 50px 26px', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: SER, letterSpacing: '-0.04em', fontSize: px, lineHeight: 1.1, color}}>{lineas.map((l, i) => <div key={i}>{l.split('|').map((x, j) => <span key={j} style={j % 2 ? {fontFamily: ITA, color: ACENTO} : null}>{x}</span>)}</div>)}</Vidrio></div>; };

const CAPAS = {titulo: Titulo, lista: Lista, chip: Chip, lluvia: Lluvia, cartel: Cartel, frase: Frase, foto: Foto, caos: Caos, objeto: Objeto, letras3d: Letras3D, rombos: Rombos, etiqueta: Rotulo, garabatos: Garabatos};
// base: montaje con color hecho por vlog/montar.py (ya lleva cortes, zooms y barridos). capas y tiempos: vlog/capas.py
export const Vlog = ({planos, capas = [], base, acento = BUTTER}) => { const {t} = usar();
  const v = {position: 'absolute', width: 1080, height: 1920};
  return <AbsoluteFill style={{background: NEGRO, '--acento': acento}}>
    <OffthreadVideo muted src={staticFile(base)} style={v} />
    {capas.map(({tipo, ...p}, i) => { const C = CAPAS[tipo]; return <C key={i} {...p} />; })}
    <Subs planos={planos} />
  </AbsoluteFill>; };
