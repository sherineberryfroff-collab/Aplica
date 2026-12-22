import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Icono} from './iconos.jsx';

const FPS = 30, ORO = '#E8C547', ARENA = '#D8C3A5', HUESO = '#F4F1EC', NEGRO = '#111111';
const TIT = 'Archivo Black', ITA = 'Playfair';
const espera = delayRender('fuentes');
Promise.all([
  new FontFace(TIT, `url(${staticFile('ArchivoBlack-Regular.ttf')})`).load(),
  new FontFace(ITA, `url(${staticFile('PlayfairDisplay-Italic.ttf')})`).load(),
]).then((f) => { f.forEach((x) => document.fonts.add(x)); continueRender(espera); });

const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const SOMBRA = '0 4px 28px rgba(0,0,0,.75), 0 2px 6px rgba(0,0,0,.55)';
const activo = (evs, tipo, t) => evs.find((e) => e.tipo === tipo && t >= e.desde && t < e.hasta);
// 0→1 al entrar, 1→0 al salir
const presencia = (e, t, ent = 0.35, sal = 0.3) => Math.min(
  interpolate(t, [e.desde, e.desde + ent], [0, 1], {...lim, easing: Easing.out(Easing.cubic)}),
  interpolate(t, [e.hasta - sal, e.hasta], [1, 0], {...lim, easing: Easing.in(Easing.cubic)}));
const rebote = (t, desde, damping = 9) => spring({frame: Math.max(0, (t - desde) * FPS), fps: FPS, config: {damping, stiffness: 170, mass: 0.7}});

const Particulas = ({t, desde, x, y, n = 18, semilla}) => {
  const p = interpolate(t, [desde, desde + 0.9], [0, 1], {...lim, easing: Easing.out(Easing.quad)});
  if (t < desde || p >= 1) return null;
  return <>{Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + random(semilla + i) * 0.5, d = (120 + random(semilla + 'd' + i) * 150) * p, r = 5 + random(semilla + 'r' + i) * 9;
    return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * d - r / 2, top: y + Math.sin(a) * d + 60 * p * p - r / 2, width: r, height: r, borderRadius: '50%', background: i % 3 ? ORO : HUESO, opacity: 1 - p}} />;
  })}</>;
};

const Luces = ({t, fuerza = 1}) => <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.32 * fuerza}}>
  {[0, 1, 2, 3].map((i) => {
    const x = 540 + Math.sin(t * 0.22 + i * 1.9) * 560, y = 300 + i * 420 + Math.cos(t * 0.27 + i) * 130, s = 420 + i * 70;
    return <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, background: `radial-gradient(circle, rgba(232,180,80,.5), rgba(232,180,80,0) 68%)`}} />;
  })}
</AbsoluteFill>;

const Barra = ({t, capitulos}) => {
  const c = capitulos.findIndex((k) => t >= k.desde && t < k.hasta);
  if (c < 0) return null;
  const op = Math.min(interpolate(t, [capitulos[0].desde, capitulos[0].desde + 0.4], [0, 1], lim), interpolate(t, [capitulos.at(-1).hasta - 0.3, capitulos.at(-1).hasta], [1, 0], lim));
  return <div style={{position: 'absolute', top: 232, left: 110, right: 110, display: 'flex', gap: 12, opacity: op}}>
    {capitulos.map((k, i) => <div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: 'rgba(244,241,236,.35)', overflow: 'hidden', boxShadow: '0 1px 8px rgba(0,0,0,.35)'}}>
      <div style={{height: '100%', borderRadius: 4, background: ORO, width: `${interpolate(t, [k.desde, k.hasta], [0, 100], lim)}%`}} /></div>)}
  </div>;
};

const Gancho = ({e, t}) => {
  const vis = Math.floor(interpolate(t, [e.desde + 0.1, e.desde + 0.1 + e.texto.length * 0.045], [0, e.texto.length], lim));
  const op = e.desde === 0 ? interpolate(t, [e.hasta - 0.3, e.hasta], [1, 0], lim) : presencia(e, t);
  let n = 0;
  return <div style={{position: 'absolute', top: 290, width: 1080, textAlign: 'center', opacity: op, textShadow: SOMBRA}}>
    <div style={{font: `italic 62px ${ITA}`, color: ORO}}>{e.sobre}</div>
    <div style={{fontFamily: TIT, fontSize: 92, lineHeight: 1.04, color: HUESO, textTransform: 'uppercase', marginTop: 4}}>
      {e.texto.split('\n').map((l, i) => <div key={i}>{[...l].map((c, j) => { const ok = n++ < vis; return <span key={j} style={{opacity: ok ? 1 : 0}}>{c}</span>; })}</div>)}
    </div>
  </div>;
};

const Capitulo = ({e, t}) => {
  const p = presencia(e, t), r = rebote(t, e.desde, 14);
  return <div style={{position: 'absolute', top: 275, width: 1080, textAlign: 'center', opacity: p, perspective: 900, textShadow: SOMBRA}}>
    <div style={{transform: `rotateX(${(1 - r) * -70}deg) translateY(${(1 - r) * 40}px)`}}>
      <div style={{font: `italic 58px ${ITA}`, color: ORO}}>{e.sobre}</div>
      <div style={{fontFamily: TIT, fontSize: 96, lineHeight: 1.02, color: HUESO, textTransform: 'uppercase'}}>{e.texto}</div>
    </div>
  </div>;
};

const Grande = ({e, t}) => {
  const ls = e.texto.split('\n');
  return <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: presencia(e, t, 0.12, 0.15), perspective: 1000}}>
    {e.sobre && <div style={{font: `italic 76px ${ITA}`, color: ORO, textShadow: SOMBRA, marginBottom: 10}}>{e.sobre}</div>}
    {ls.map((l, i) => { const r = rebote(t, e.desde + i * 0.16, 11);
      return <div key={i} style={{fontFamily: TIT, fontSize: Math.min(150, 1230 / l.length), lineHeight: 1.05, color: i === ls.length - 1 ? ORO : HUESO, textTransform: 'uppercase', whiteSpace: 'nowrap',
        textShadow: '0 2px 0 #8a6f1c, 0 4px 0 #6f5914, 0 7px 0 #4e3f10, 0 16px 34px rgba(0,0,0,.7)', transform: `rotateY(${(1 - r) * 50 - 4}deg) rotateX(${(1 - r) * 25}deg) scale(${0.6 + 0.4 * r})`, opacity: Math.min(1, r * 2)}}>{l}</div>; })}
  </AbsoluteFill>;
};

const IconoEv = ({e, t, i}) => {
  const r = rebote(t, e.desde), sal = interpolate(t, [e.hasta - 0.2, e.hasta], [1, 0], lim), x = e.x ?? 540, y = e.y ?? 430;
  return <>
    <Particulas t={t} desde={e.desde + 0.08} x={x} y={y} semilla={'ic' + i} />
    <div style={{position: 'absolute', left: x - 300, top: y - 90, width: 600, textAlign: 'center', transform: `scale(${r * sal})`}}>
      <div style={{width: 172, height: 172, margin: '0 auto', borderRadius: 48, background: 'rgba(17,17,17,.8)', border: `3px solid ${ORO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 44px rgba(0,0,0,.45)', transform: `rotate(${(1 - r) * -25}deg)`}}>
        <Icono nombre={e.icono} px={106} color={ORO} /></div>
      {e.texto && <div style={{font: `italic 54px ${ITA}`, color: HUESO, textShadow: SOMBRA, marginTop: 8, whiteSpace: 'nowrap'}}>{e.texto}</div>}
    </div>
  </>;
};

const Tarjeta = ({e, t}) => {
  const p = presencia(e, t, 0.4, 0.35), fin = e.llega ?? e.desde + 1.4;
  const v = interpolate(t, [e.cuenta_desde ?? e.desde + 0.2, fin], [0, e.valor], {...lim, easing: Easing.out(Easing.cubic)});
  const extra = e.extra && t >= e.extra_desde ? rebote(t, e.extra_desde, 11) : 0;
  return <div style={{position: 'absolute', top: 268, width: 1080, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * -40}px)`}}>
    <div style={{font: `italic 52px ${ITA}`, color: ARENA}}>{e.sobre}</div>
    <div style={{fontFamily: TIT, fontSize: 150, lineHeight: 1.05, color: ORO, fontVariantNumeric: 'tabular-nums'}}>{Math.round(v).toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}</div>
    <div style={{font: `italic 58px ${ITA}`, color: HUESO}}>{e.unidad}
      {e.extra && <span style={{display: 'inline-block', marginLeft: 24, padding: '2px 28px 8px', borderRadius: 40, background: ORO, color: NEGRO, transform: `scale(${extra})`}}>{e.extra}</span>}</div>
  </div>;
};

const Subtitulos = ({t, grupos, baja}) => {
  const g = grupos.find((k) => t >= k.a && t < k.b);
  if (!g) return null;
  return <div style={{position: 'absolute', top: 1330 + 130 * baja, left: 60, right: 60, textAlign: 'center', font: `italic 80px ${ITA}`, lineHeight: 1.15, textShadow: SOMBRA}}>
    {g.palabras.map((w, i) => { const p = interpolate(t, [w.a, w.a + 0.13], [0, 1], lim);
      return <span key={i} style={{display: 'inline-block', marginRight: i < g.palabras.length - 1 ? 20 : 0, whiteSpace: 'nowrap', color: w.clave ? ORO : HUESO, opacity: p, transform: `translateY(${(1 - p) * 16}px)`}}>{w.t}</span>; })}
  </div>;
};

export const Reel = ({video, duracion, eventos, capitulos, grupos, cortes}) => {
  const f = useCurrentFrame(), t = f / FPS;
  // cámara: un encuadre por corte + avance lento + zoom en frases clave
  const marcas = [0, ...cortes, duracion], n = marcas.findLastIndex((m) => t >= m - 0.001);
  const ini = marcas[Math.min(n, marcas.length - 2)], fin = marcas[Math.min(n, marcas.length - 2) + 1];
  let esc = (n % 2 ? 1.07 : 1.0) + 0.035 * interpolate(t, [ini, fin], [0, 1], lim);
  const zo = activo(eventos, 'zoom', t); if (zo) esc += 0.09 * presencia(zo, t, 0.18, 0.18);
  const tar = activo(eventos, 'tarjeta', t), k = tar ? presencia(tar, t, 0.4, 0.35) : 0;
  const gr = activo(eventos, 'grande', t), b = gr ? presencia(gr, t, 0.12, 0.15) : 0;
  // panorámica rápida centrada en el corte
  const pan = eventos.find((e) => e.tipo === 'panoramica' && Math.abs(t - e.desde) < 0.2);
  let px = 0, mov = 0;
  if (pan) { const d = t - pan.desde; px = d < 0 ? -interpolate(d, [-0.2, 0], [0, 1], {easing: Easing.in(Easing.cubic)}) * 900 : interpolate(d, [0, 0.2], [1, 0], {easing: Easing.out(Easing.cubic)}) * 900; mov = Math.abs(px) / 900; }
  const luz = eventos.find((e) => e.tipo === 'luz' && t > e.desde - 0.25 && t < e.desde + 0.45);
  const fl = [b * 18 + mov * 14].map((v) => (v > 0.3 ? `blur(${v}px)` : ''))[0];
  const oculta = gr || eventos.some((e) => e.sin_subs && t >= e.desde && t < e.hasta);
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 22%, #3a3222, #14120d 70%)', overflow: 'hidden'}}>
    {k > 0 && <Luces t={t} fuerza={1.8} />}
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${k * 300}px) scale(${1 - 0.34 * k})`, borderRadius: 70 * k, overflow: 'hidden', boxShadow: k ? `0 0 0 ${4 * k}px ${ORO}, 0 40px 90px rgba(0,0,0,.6)` : 'none'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${px}px) scale(${esc + b * 0.05 + mov * 0.1})`, transformOrigin: '50% 42%', filter: `contrast(1.05) saturate(.9) sepia(.07) brightness(${1 - 0.4 * b}) ${fl}`}}>
        {mov > 0 && <OffthreadVideo muted src={staticFile(video)} style={{position: 'absolute', width: 1080, height: 1920, left: px < 0 ? 1080 : -1080, transform: 'scaleX(-1)'}} />}
        <OffthreadVideo muted src={staticFile(video)} style={{width: 1080, height: 1920}} />
      </div>
    </div>
    {k === 0 && <Luces t={t} fuerza={0.55} />}
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.42), rgba(0,0,0,0) 32%)', opacity: 1 - k}} />
    <Barra t={t} capitulos={capitulos} />
    {eventos.map((e, i) => { if (t < e.desde || t >= e.hasta) return null; const q = {key: i, e, t, i};
      return e.tipo === 'gancho' ? <Gancho {...q} /> : e.tipo === 'capitulo' ? <Capitulo {...q} /> : e.tipo === 'grande' ? <Grande {...q} /> : e.tipo === 'icono' ? <IconoEv {...q} /> : e.tipo === 'tarjeta' ? <Tarjeta {...q} /> : null; })}
    {!oculta && <Subtitulos t={t} grupos={grupos} baja={k} />}
    {luz && <AbsoluteFill style={{mixBlendMode: 'screen', opacity: interpolate(t, [luz.desde - 0.25, luz.desde, luz.desde + 0.45], [0, 1, 0], lim),
      background: `radial-gradient(ellipse 900px 1700px at ${interpolate(t, [luz.desde - 0.25, luz.desde + 0.45], [-150, 1250])}px 900px, rgba(255,214,120,.95), rgba(232,140,50,.6) 45%, rgba(180,60,20,0) 75%)`}} />}
    <Img src={staticFile(`grano${f % 4}.png`)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: 0.1, mixBlendMode: 'overlay'}} />
  </AbsoluteFill>;
};
