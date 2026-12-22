import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icono} from './iconos.jsx';
// Estilo "berry": profundidad (cosas detrás de Sherine), tarjetas crema, letra a mano, cámara tranquila.
const FPS = 30, HUESO = '#F4F1EC', ARENA = '#D8C3A5', SELVA = '#4A5A3C', SOL = '#E8C547', NEGRO = '#111111';
const SERIF = 'BSerif', MANO = 'BMano', SUB = 'BSub';
const h = delayRender('fuentes berry');
Promise.all([[SERIF, 'DMSerifDisplay-Italic.ttf'], [MANO, 'CaveatBrush-Regular.ttf'], [SUB, 'Inter-SemiBold.ttf']].map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load()))
  .then((l) => { l.forEach((x) => document.fonts.add(x)); continueRender(h); });
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const suave = Easing.bezier(0.22, 1, 0.36, 1);
const va = (t, a, d = 0.45, de = 0, hasta = 1) => interpolate(t, [a, a + d], [de, hasta], {...lim, easing: suave});
const muelle = (t, a, d = 15) => spring({frame: Math.max(0, (t - a) * FPS), fps: FPS, config: {damping: d, stiffness: 150, mass: 0.7}});
const pres = (e, t, i = 0.45, o = 0.25) => Math.min(va(t, e.desde, i), interpolate(t, [e.hasta - o, e.hasta], [1, 0], lim));

// texto que se escribe de izquierda a derecha, como a mano
const Mano = ({t, a, d = 0.6, px = 80, color = HUESO, children, estilo}) => (
  <div style={{fontFamily: MANO, fontSize: px, lineHeight: 1.05, color, whiteSpace: 'nowrap', clipPath: `inset(-20% ${100 - 104 * interpolate(t, [a, a + d], [0, 1], lim)}% -20% -4%)`, ...estilo}}>{children}</div>);
const Trazo = ({t, a, d = 0.35, camino, w, h: alto, color = SOL, g = 7, estilo}) => (
  <svg width={w} height={alto} viewBox={`0 0 ${w} ${alto}`} style={{position: 'absolute', overflow: 'visible', ...estilo}}>
    <path d={camino} fill="none" stroke={color} strokeWidth={g} strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - interpolate(t, [a, a + d], [0, 1], lim)} opacity={t > a ? 1 : 0} /></svg>);
const Tarjeta = ({p, w = 800, top = 235, giro = 0, children, estilo}) => (
  <div style={{position: 'absolute', left: (1080 - w) / 2, top, width: w, background: HUESO, borderRadius: 34, boxShadow: '0 22px 60px rgba(20,16,8,.38)', color: NEGRO, padding: '26px 40px', boxSizing: 'border-box',
    opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 70}px) scale(${0.94 + 0.06 * p}) rotate(${giro}deg)`, ...estilo}}>{children}</div>);

const Detras = ({e, t}) => { const p = e.desde === 0 ? interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim) : pres(e, t, 0.6);
  return <div style={{position: 'absolute', top: e.top ?? 250, width: 1080, textAlign: 'center', fontFamily: SERIF, fontSize: e.px ?? 480, lineHeight: 0.9, color: e.color ?? HUESO, opacity: p, transform: `translateY(${e.desde === 0 ? (1 - va(t, 0, 0.7, 0.55)) * 200 : (1 - p) * 200}px)`, textShadow: '0 10px 50px rgba(0,0,0,.35)', whiteSpace: 'nowrap'}}>{e.texto}</div>; };

const Fichas = ({e, t}) => <>{e.fichas.map((f, i) => { const r = muelle(t, e.desde + i * 0.13, 13), o = interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim);
  return <div key={i} style={{position: 'absolute', left: f.x - 92, top: f.y - 100, width: 184, height: 200, borderRadius: 28, background: HUESO, boxShadow: '0 16px 40px rgba(20,16,8,.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: o * Math.min(1, r * 2),
    transform: `translate(${(540 - f.x) * (1 - r)}px, ${(900 - f.y) * (1 - r)}px) rotate(${f.giro * r + Math.sin(t * 1.6 + i) * 1.2}deg) scale(${0.5 + 0.5 * r})`}}>
    <Icono nombre={f.icono} px={92} color={SELVA} /><div style={{fontFamily: MANO, fontSize: 40, color: NEGRO, lineHeight: 1}}>{f.texto}</div></div>; })}</>;

const Lista = ({e, t}) => { const p = pres(e, t);
  return <Tarjeta p={p} w={840} giro={-1.2}>
    {e.nota && <div style={{position: 'absolute', right: 40, bottom: 30, transform: 'rotate(-4deg)'}}><Mano t={t} a={e.nota_desde} d={0.4} px={56} color={NEGRO}>{e.nota}</Mano>
      <Trazo t={t} a={e.nota_desde + 0.4} w={260} h={24} g={7} camino="M4 14 C80 2 170 6 256 12" estilo={{left: 0, top: 58}} /></div>}
    <Mano t={t} a={e.desde + 0.1} px={58} color={SELVA}>{e.titulo}</Mano>
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '6px 20px', marginTop: 8}}>
      {e.filas.map((f, i) => { const act = i === e.activa, hecho = i < e.activa, q = va(t, e.desde + 0.12 + i * 0.06, 0.35), marca = e.todas ? e.desde + 0.3 + i * 0.14 : i === e.activa - 1 ? e.desde + 0.35 : -9;
        return <div key={i} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 16, fontFamily: SUB, fontSize: 40, height: 62, opacity: q * (act || e.todas ? 1 : 0.55)}}>
          <div style={{position: 'relative', width: 34, height: 34, borderRadius: 9, border: `3px solid ${SELVA}`, background: hecho && t > marca ? SELVA : 'transparent'}}>
            {hecho && <Trazo t={t} a={marca} d={0.2} w={34} h={34} camino="M7 18 L14 25 L28 9" color={HUESO} g={5} estilo={{left: 0, top: 0}} />}</div>
          <span style={{position: 'relative'}}>{f}{act && <Trazo t={t} a={e.desde + 0.6} d={0.45} w={260} h={74} g={5} color={SOL} camino="M18 40 C10 8 90 2 160 6 C250 10 262 40 235 58 C190 76 60 74 24 56 C8 46 20 22 60 10" estilo={{left: '50%', top: -12, transform: `translateX(-50%) scaleX(${(f.length * 23 + 70) / 260})`}} />}</span>
        </div>; })}
    </div></Tarjeta>; };

const Buscador = ({e, t}) => { const p = pres(e, t), n = Math.floor(interpolate(t, [e.desde + 0.25, e.desde + 0.25 + e.texto.length * 0.05], [0, e.texto.length], lim));
  return <Tarjeta p={p} w={820} top={330} estilo={{borderRadius: 60, display: 'flex', alignItems: 'center', gap: 24, height: 118, padding: '0 40px'}}>
    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke={SELVA} strokeWidth="2.4" strokeLinecap="round"><circle cx="10.500" cy="10.500" r="6.500" /><path d="M15.500 15.500L21 21" /></svg>
    <span style={{fontFamily: SUB, fontSize: 48}}>{e.texto.slice(0, n)}<span style={{opacity: Math.floor(t * 2.5) % 2 ? 0 : 1, color: SOL}}>|</span></span></Tarjeta>; };

const Opciones = ({e, t}) => <>{e.opciones.map((o, i) => { const r = muelle(t, e.desde + i * 0.16, 14), sal = interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim), bien = i === e.buena, m = e.elige + (bien ? 0.35 : i * 0.14);
  return <div key={i} style={{position: 'absolute', left: 540 + (i - 1) * 280 - 125, top: 245, width: 250, height: 290, borderRadius: 30, background: HUESO, boxShadow: '0 18px 46px rgba(20,16,8,.38)', opacity: sal * Math.min(1, r * 2) * (!bien ? 1 - 0.45 * va(t, m, 0.2) : 1),
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - r) * 160}px) rotate(${(i - 1) * 5}deg) scale(${bien ? 1 + 0.1 * muelle(t, m, 10) : 1})`}}>
    <Icono nombre="visa" px={120} color={SELVA} /><div style={{fontFamily: MANO, fontSize: 46, color: NEGRO}}>{o}</div>
    {!bien && <Trazo t={t} a={m} d={0.25} w={250} h={290} g={9} color="#B4472E" camino="M48 60 L205 230 M205 60 L48 230" estilo={{left: 0, top: 0}} />}
    {bien && <Trazo t={t} a={m} d={0.3} w={250} h={290} g={9} color={SOL} camino="M40 150 C20 40 200 10 226 110 C250 230 100 290 48 210 C30 180 34 130 60 96" estilo={{left: 0, top: 0}} />}
  </div>; })}</>;

const Validez = ({e, t}) => { const p = pres(e, t), v = va(t, e.llena, 0.9);
  return <Tarjeta p={p} w={820} giro={1} estilo={{display: 'flex', alignItems: 'center', gap: 34, height: 250}}>
    <Icono nombre={e.icono} px={150} color={SELVA} />
    <div style={{flex: 1}}><div style={{fontFamily: SUB, fontSize: 40}}>{e.titulo}</div>
      <div style={{display: 'flex', gap: 9, margin: '16px 0 10px'}}>{Array.from({length: e.total}, (_, i) => <div key={i} style={{flex: 1, height: 30, borderRadius: 9, background: ARENA, overflow: 'hidden'}}><div style={{height: '100%', background: SELVA, width: `${interpolate(v * e.total, [i, i + 1], [0, 100], lim)}%`}} /></div>)}</div>
      <Mano t={t} a={e.llena + 0.4} d={0.4} px={58} color={NEGRO}>{e.nota}</Mano></div></Tarjeta>; };

const Escrito = ({e, t}) => { const o = interpolate(t, [e.hasta - 0.15, e.hasta], [1, 0], lim), an = e.ancho ?? 640;
  return <div style={{position: 'absolute', top: e.top ?? 330, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o, transform: `rotate(${e.giro ?? -3}deg)`, filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.6))'}}>
    <Mano t={t} a={e.desde === 0 ? -9 : e.desde} d={e.dura ?? 0.5} px={e.px ?? 130}>{e.texto}</Mano>
    {e.subraya && <Trazo t={t} a={e.desde + (e.dura ?? 0.5)} d={0.25} w={an} h={30} camino={`M6 18 C${an * 0.3} 4 ${an * 0.6} 8 ${an - 8} 14`} g={9} estilo={{top: (e.px ?? 130) * 1.05, left: (1080 - an) / 2}} />}</div>; };

// pantalla crema con el vídeo pequeño, como una foto pegada
const Papel = ({e, t}) => { const v = interpolate(t, [e.cuenta, e.llega], [0, e.valor ?? 1], {...lim, easing: Easing.out(Easing.cubic)});
  return <><div style={{position: 'absolute', top: 300, width: 1080, textAlign: 'center'}}>
    <Mano t={t} a={e.desde + 0.25} px={74} color={SELVA} estilo={{display: 'inline-block'}}>{e.sobre}</Mano>
    <div style={{fontFamily: SERIF, fontSize: 190, lineHeight: 1.02, color: NEGRO, opacity: va(t, e.cuenta - 0.1, 0.2)}}>{e.texto ?? Math.round(v).toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}</div>
    <div style={{fontFamily: SUB, fontSize: 46, color: NEGRO, opacity: va(t, e.llega, 0.3)}}>{e.unidad}</div></div></>; };

// nota a mano que se escribe encima de la foto
const Nota = ({e, t}) => (<div style={{position: 'absolute', left: 700, top: 1435, transform: 'rotate(-6deg)'}}><Mano t={t} a={e.nota_desde} d={0.35} px={120} color={NEGRO}>{e.nota}</Mano>
      <Trazo t={t} a={e.nota_desde + 0.35} w={300} h={30} camino="M6 18 C90 4 180 8 290 14" g={9} estilo={{top: 126, left: 0}} /></div>);

const Mitad = ({e, t}) => { const p = va(t, e.desde + 0.2, 0.5);
  return <><div style={{position: 'absolute', top: 270, width: 1080, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 60}px)`, fontFamily: SERIF, fontSize: 150, lineHeight: 1, color: NEGRO}}>{e.titulo}</div>
    <div style={{position: 'absolute', top: 460, left: 200, width: 680, display: 'flex', flexDirection: 'column', gap: 18}}>{e.filas.map((f, i) => { const q = va(t, f.a, 0.4);
      return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 28, padding: '20px 30px', fontFamily: SUB, fontSize: 44, color: NEGRO, boxShadow: '0 10px 30px rgba(60,48,20,.14)', opacity: q, transform: `translateY(${(1 - q) * 50}px)`}}>
        <div style={{position: 'relative', width: 46, height: 46, borderRadius: 12, background: SELVA}}><Trazo t={t} a={f.a + 0.15} d={0.2} w={46} h={46} camino="M11 24 L20 33 L36 13" color={HUESO} g={6} estilo={{left: 0, top: 0}} /></div>{f.texto}</div>; })}</div></>; };

// tira pequeña de progreso: recuerda por qué punto vamos sin robar atención
const Pasos = ({e, t}) => { const p = pres(e, t, 0.35);
  return <div style={{position: 'absolute', top: 330, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: p, transform: `translateY(${(1 - p) * -30}px)`, filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.45))'}}>
    <div style={{display: 'flex', gap: 14}}>{[0, 1, 2, 3, 4].map((i) => { const hecho = i < e.activa, act = i === e.activa, m = i === e.activa - 1 ? e.desde + 0.15 : -9;
      return <div key={i} style={{position: 'relative', width: act ? 92 : 52, height: 52, borderRadius: 26, background: hecho ? SELVA : act ? HUESO : 'rgba(244,241,236,.35)', color: NEGRO, fontFamily: SERIF, fontSize: 40, lineHeight: '48px', textAlign: 'center'}}>
        {act && i + 1}{hecho && <Trazo t={t} a={m} d={0.2} w={52} h={52} camino="M14 27 L23 36 L39 16" color={HUESO} g={6} estilo={{left: 0, top: 0}} />}</div>; })}</div>
    <Mano t={t} a={e.desde + 0.2} d={0.45} px={96}>{e.texto}</Mano></div>; };

const Calendario = ({e, t}) => { const p = pres(e, t);
  return <Tarjeta p={p} w={760} top={270} giro={1.2}>
    <div style={{display: 'flex', gap: 12, position: 'relative'}}>{e.dias.map((d, i) => { const ult = i === e.dias.length - 1;
      return <div key={i} style={{flex: 1, height: 116, borderRadius: 18, background: ult ? SELVA : '#fff', color: ult ? HUESO : NEGRO, fontFamily: SUB, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ult ? <Icono nombre="avion" px={62} color={HUESO} /> : d}</div>; })}
      <Trazo t={t} a={e.elige} d={0.5} w={416} h={150} g={8} color={SOL} camino="M30 40 C80 -8 330 -6 398 40 C430 90 380 146 210 144 C60 146 -10 110 14 56 C22 38 60 16 120 8" estilo={{left: 128, top: -16}} /></div>
    <Mano t={t} a={e.elige + 0.3} d={0.45} px={62} color={NEGRO} estilo={{marginTop: 16, textAlign: 'center'}}>{e.nota}</Mano></Tarjeta>; };

// marca con la que colabora: nombre en texto (sin logo) + nota a mano
const Marca = ({e, t}) => { const p = pres(e, t);
  return <Tarjeta p={p} w={700} top={300} giro={e.giro ?? -1.5} estilo={{display: 'flex', alignItems: 'center', gap: 32, height: 220}}>
    <Icono nombre={e.icono} px={130} color={SELVA} />
    <div><div style={{fontFamily: SUB, fontSize: 36, color: SELVA}}>{e.sobre}</div><div style={{fontFamily: SERIF, fontSize: 84, lineHeight: 1}}>{e.texto}</div>
      <Mano t={t} a={e.nota_desde} d={0.4} px={56} color={NEGRO} estilo={{marginTop: 6}}>{e.nota}</Mano></div></Tarjeta>; };

// llamada a comentar: frase a mano + campo de comentario que se escribe solo
const Comentario = ({e, t}) => { const p = pres(e, t), n = Math.floor(interpolate(t, [e.escribe, e.escribe + e.texto.length * 0.045], [0, e.texto.length], lim));
  return <><div style={{position: 'absolute', top: 262, width: 1080, display: 'flex', justifyContent: 'center', opacity: p, transform: 'rotate(-2deg)', filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.6))'}}><Mano t={t} a={e.desde + 0.1} d={0.5} px={96}>{e.sobre}</Mano></div>
    <Tarjeta p={p} w={800} top={392} estilo={{borderRadius: 60, display: 'flex', alignItems: 'center', gap: 24, height: 118, padding: '0 40px'}}>
      <Icono nombre="bocadillo" px={64} color={SELVA} />
      <span style={{fontFamily: SUB, fontSize: 46}}>{e.texto.slice(0, n)}<span style={{opacity: Math.floor(t * 2.5) % 2 ? 0 : 1, color: SOL}}>|</span></span></Tarjeta></>; };

const Etapas = ({e, t}) => { const o = interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim), n = e.etapas.length;
  return <div style={{position: 'absolute', top: 300, left: 0, width: 1080, height: 260, opacity: o}}>
    {e.etapas.map((s, i) => { const x = 210 + i * 330, r = muelle(t, s.a, 13);
      return <React.Fragment key={i}>
        {i > 0 && <Trazo t={t} a={s.a - 0.25} d={0.3} w={150} h={40} g={7} color={HUESO} camino="M4 26 C40 0 100 0 146 22" estilo={{left: x - 240, top: 70, filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.5))'}} />}
        <div style={{position: 'absolute', left: x - 80, top: 10, width: 160, height: 160, borderRadius: 80, background: HUESO, boxShadow: '0 14px 36px rgba(20,16,8,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, r * 2), transform: `scale(${0.5 + 0.5 * r})`}}><Icono nombre={s.icono} px={92} color={SELVA} /></div>
        <Mano t={t} a={s.a + 0.1} d={0.3} px={60} estilo={{position: 'absolute', left: x - 160, top: 184, width: 320, textAlign: 'center', filter: 'drop-shadow(0 3px 10px rgba(0,0,0,.7))'}}>{s.texto}</Mano>
      </React.Fragment>; })}</div>; };

const Subs = ({t, grupos, y, oscuro}) => { const g = grupos.find((k) => t >= k.a && t < k.b); if (!g) return null;
  return <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: SUB, fontSize: 52, letterSpacing: '-0.02em', textShadow: oscuro ? 'none' : '0 2px 16px rgba(0,0,0,.75), 0 1px 3px rgba(0,0,0,.6)'}}>
    {g.palabras.map((w, i) => <span key={i} style={{color: oscuro ? NEGRO : w.clave ? SOL : '#fff', opacity: interpolate(t, [g.a, g.a + 0.12], [0, 1], lim)}}>{w.t}{i < g.palabras.length - 1 ? ' ' : ''}</span>)}</div>; };

const CAPA = {detras: Detras, fichas: Fichas};
const FRENTE = {lista: Lista, buscador: Buscador, opciones: Opciones, validez: Validez, escrito: Escrito, papel: Papel, mitad: Mitad, pasos: Pasos, calendario: Calendario, comentario: Comentario, marca: Marca, etapas: Etapas};
export const Berry = ({video, eventos, grupos, cortes = [], serie}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
  const ev = (k) => eventos.find((e) => e.tipo === k && t >= e.desde && t < e.hasta);
  const pa = ev('papel'), mi = ev('mitad'), noche = ev('noche');
  const k = pa ? Math.min(va(t, pa.desde, 0.6), interpolate(t, [pa.hasta - 0.3, pa.hasta], [1, pa.sigue ? 1 : 0], lim)) : 0;
  const s = mi ? Math.min(mi.sigue_de ? 1 : va(t, mi.desde, 0.5), 1) : 0;
  const de = mi && mi.sigue_de ? va(t, mi.desde, 0.5) : 1;
  // ventana del vídeo: completa → foto pequeña → mitad de abajo
  const P = {x: 230, y: 690, w: 620, h: 750}, M = {x: 0, y: 960, w: 1080, h: 960}, mez = (a, b, q) => a + (b - a) * q;
  let V = {x: 0, y: 0, w: 1080, h: 1920}, foco = 0;
  if (k) V = {x: P.x * k, y: P.y * k, w: mez(1080, P.w, k), h: mez(1920, P.h, k)}, foco = k;
  if (mi) V = {x: mez(P.x, M.x, de), y: mez(P.y, M.y, de), w: mez(P.w, M.w, de), h: mez(P.h, M.h, de)}, foco = 1;
  const esc = Math.max(V.w / 1080, V.h / 1920) * (mi ? mez(1.0, 1.0, de) : 1), dy = foco * -(k && !mi ? 0.27 : mez(0.27, 0.245, de)) * 1920 * esc;
  const plano = {position: 'absolute', left: (V.w - 1080 * esc) / 2, top: dy, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${esc})`};
  const n = noche ? pres(noche, t, 0.3) : 0, detras = eventos.filter((e) => CAPA[e.tipo] && t >= e.desde && t < e.hasta);
  const hay = (detras.length > 0 || n > 0) && !foco;
  // en cada corte, encuadre un poco más cerca o más lejos: el salto parece hecho a propósito
  const cerca = !foco && cortes.filter((c) => t >= c - 0.001).length % 2 ? 1.06 : 1;
  const aire = {position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '50% 44%', transform: `scale(${cerca})`};
  return <AbsoluteFill style={{background: HUESO, overflow: 'hidden'}}>
    {(pa || mi) && eventos.map((e, i) => (e === pa || e === mi) ? React.createElement(FRENTE[e.tipo], {key: i, e, t}) : null)}
    <div style={{position: 'absolute', left: V.x, top: V.y, width: V.w, height: V.h, overflow: 'hidden', borderRadius: foco && !(mi && de === 1) ? 26 : 0, transform: `rotate(${pa ? -2 * k : -2 * (1 - de) * (mi ? 1 : 0)}deg)`, boxShadow: foco ? '0 26px 70px rgba(60,48,20,.35)' : 'none'}}>
      <div style={plano}><OffthreadVideo muted src={staticFile(video)} style={aire} />
        {!foco && <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.28), rgba(0,0,0,0) 34%)'}} />}
        {n > 0 && <AbsoluteFill style={{background: '#12170d', opacity: 0.74 * n}} />}
        {!foco && detras.map((e, i) => React.createElement(CAPA[e.tipo], {key: i, e, t}))}
        {hay && <Img src={staticFile(`rec/p${String(f).padStart(5, '0')}.webp`)} style={aire} />}
      </div></div>
    {eventos.map((e, i) => FRENTE[e.tipo] && e !== pa && e !== mi && t >= e.desde && t < e.hasta ? React.createElement(FRENTE[e.tipo], {key: i, e, t}) : null)}
    {serie && <div style={{position: 'absolute', top: 1250, left: 70, fontFamily: SERIF, fontSize: 46, color: HUESO, textShadow: '0 2px 14px rgba(0,0,0,.7)', opacity: interpolate(t, [serie.hasta - 0.4, serie.hasta], [1, 0], lim)}}>{serie.texto}</div>}
    {pa && pa.nota && <Nota e={pa} t={t} />}
    {!eventos.some((e) => e.sin_subs && t >= e.desde && t < e.hasta) && <Subs t={t} grupos={grupos} y={mez(mez(1400, 1580, k), 872, mi ? de : 0)} oscuro={(k > 0.6 || !!mi)} />}
    <Img src={staticFile(`grano${Math.floor(t * 30 + 0.001) % 4}.png`)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: 0.07, mixBlendMode: 'overlay'}} />
  </AbsoluteFill>;
};
