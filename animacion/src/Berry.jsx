import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icono} from './iconos.jsx';
// Estilo "berry": profundidad (cosas detrás de Sherine), tarjetas crema, letra a mano, cámara tranquila.
const FPS = 30, HUESO = '#F4F1EC', ARENA = '#D8C3A5', SELVA = '#4A5A3C', SOL = '#E8C547', NEGRO = '#111111';
const SERIF = 'BSerif', MANO = 'BMano', SUB = 'BSub', POP = 'BPop';
const h = delayRender('fuentes berry');
Promise.all([[SERIF, 'DMSerifDisplay-Italic.ttf'], [MANO, 'CaveatBrush-Regular.ttf'], [SUB, 'Inter-SemiBold.ttf'], [POP, 'Poppins-Bold.ttf']].map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load()))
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
// --- Liquid Glass: cristal que desenfoca y dobla el vídeo de detrás, con borde brillante ---
const Tema = React.createContext(false);
const PAPEL = {'--tinta': NEGRO, '--verde': SELVA, '--celda': '#fff', '--arena': ARENA};
const CRISTAL = {'--tinta': '#fff', '--verde': '#fff', '--celda': 'rgba(255,255,255,.16)', '--arena': 'rgba(255,255,255,.34)'};
// mapa de la lente: neutro en el centro y con desplazamiento cerca del borde (rojo = x, verde = y)
const lente = (w, alto, radio) => { const b = Math.min(46, alto * 0.22);
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${alto}"><defs><linearGradient id="x"><stop offset="0" stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset="1" stop-color="#000"/></linearGradient><filter id="d" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${b * 0.42}"/></filter></defs><rect width="${w}" height="${alto}" fill="#000"/><rect width="${w}" height="${alto}" fill="url(#x)"/><rect width="${w}" height="${alto}" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="${b * 0.6}" y="${b * 0.6}" width="${w - b * 1.2}" height="${alto - b * 1.2}" rx="${Math.max(4, radio - b * 0.5)}" fill="rgb(128,128,0)" filter="url(#d)"/></svg>`); };
let nLente = 0;
export const Vidrio = ({radio = 44, estilo, children, desenfoque = 5, tono}) => {
  const ref = useRef(null), [id] = useState(() => `lente${nLente++}`), [m, pon] = useState(null), [espera] = useState(() => delayRender('lente'));
  useLayoutEffect(() => { const w = ref.current.offsetWidth, alto = ref.current.offsetHeight, src = lente(w, alto, radio), im = new Image();
    im.onload = () => { pon({w, alto, src}); requestAnimationFrame(() => continueRender(espera)); }; im.onerror = () => continueRender(espera); im.src = src; }, []);
  const filtro = `${m ? `url(#${id}) ` : ''}blur(${desenfoque}px) saturate(1.25) brightness(.97)`;
  return <div ref={ref} style={{...CRISTAL, color: 'var(--tinta)', borderRadius: radio, boxSizing: 'border-box', ...estilo, background: `linear-gradient(155deg, rgba(255,255,255,.3), rgba(255,255,255,.05) 40%, rgba(255,255,255,.16))${tono ? `, linear-gradient(${tono},${tono})` : ''}`, backdropFilter: filtro,
    boxShadow: '0 24px 60px rgba(10,8,4,.34), 0 2px 8px rgba(10,8,4,.18), inset 0 0 34px rgba(255,255,255,.14), inset 0 -14px 30px rgba(255,255,255,.07)', textShadow: '0 1px 12px rgba(0,0,0,.5)'}}>
    {m && <svg width="0" height="0" style={{position: 'absolute'}}><filter id={id} x="0" y="0" width={m.w} height={m.alto} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
      <feImage href={m.src} x="0" y="0" width={m.w} height={m.alto} preserveAspectRatio="none" result="mapa" /><feDisplacementMap in="SourceGraphic" in2="mapa" scale="130" xChannelSelector="R" yChannelSelector="G" /></filter></svg>}
    <div style={{position: 'absolute', inset: 0, borderRadius: radio, padding: 2.5, background: 'linear-gradient(140deg, rgba(255,255,255,.95), rgba(255,255,255,.18) 32%, rgba(255,255,255,.1) 62%, rgba(255,255,255,.75))', WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude'}} />
    {children}</div>; };

// Vídeo dentro de una tarjeta de cristal, con el mismo marco que las ventanas. relleno: {archivo, inicio, ritmo, foco, oscuro, borroso}
const Relleno = ({e, radio, texto}) => { const v = e.relleno;
  return <div style={{position: 'absolute', inset: 9, borderRadius: radio - 9, overflow: 'hidden'}}>
    <Plano e={v} desde={e.desde} hasta={e.hasta} estilo={{objectPosition: v.foco ?? '50% 50%', filter: `blur(${v.borroso ?? 0}px) brightness(${v.oscuro ?? 1})`, transform: `scale(${v.borroso ? 1.08 : 1})`}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: radio - 9, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.28)'}} />
    {texto && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '60px 0 14px', textAlign: 'center', background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.66))', fontFamily: SUB, fontSize: 34, color: '#fff'}}>{texto}</div>}</div>; };

const Tarjeta = ({p, w = 800, ...resto}) => { const cristal = React.useContext(Tema);
  if (!cristal) return <TarjetaPapel p={p} w={w} {...resto} />;
  const {top = 235, e, t, children, estilo} = resto, ent = va(t, e.desde, 0.4);
  return <Vidrio radio={estilo?.borderRadius ?? 66} estilo={{position: 'absolute', left: (1080 - w) / 2, top, width: w, padding: '30px 44px', ...estilo, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - ent) * 26}px)`}}>{e.relleno && <Relleno e={e} radio={estilo?.borderRadius ?? 66} />}{children}</Vidrio>; };
const TarjetaPapel = ({p, w = 800, top = 235, giro = 0, children, estilo}) => (
  <div style={{position: 'absolute', left: (1080 - w) / 2, top, width: w, background: HUESO, borderRadius: 34, boxShadow: '0 22px 60px rgba(20,16,8,.38)', ...PAPEL, color: NEGRO, padding: '26px 40px', boxSizing: 'border-box',
    opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 70}px) scale(${0.94 + 0.06 * p}) rotate(${giro}deg)`, ...estilo}}>{children}</div>);

// Letras que dejan ver: el texto dibujado en un lienzo sirve de máscara (e.look: 'cristal' = el plano de detrás, 'dentro' = un vídeo suyo) y otro da el borde de luz
const useLetras = (e) => { const px = e.px ?? 480, alto = Math.ceil(px * 1.5), [r, pon] = useState(null), [espera] = useState(() => (e.look && e.look !== 'luz' ? delayRender('letras') : null));
  useLayoutEffect(() => { if (espera === null) return;
    document.fonts.load(`${px}px ${SERIF}`).then(() => { const lienzo = (pinta) => { const c = document.createElement('canvas'); c.width = 2160; c.height = alto * 2; const g = c.getContext('2d'); g.scale(2, 2); g.font = `${px}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; pinta(g); return c.toDataURL(); };
      const x = 540, y = px * 0.98;
      const mascara = lienzo((g) => g.fillText(e.texto, x, y));
      const borde = lienzo((g) => { const d = g.createLinearGradient(0, y - px * 0.8, 0, y + px * 0.25); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.5, 'rgba(255,255,255,.72)'); d.addColorStop(1, 'rgba(255,255,255,.95)');
        g.strokeStyle = d; g.lineWidth = e.filo ?? 7; g.strokeText(e.texto, x, y); g.globalCompositeOperation = 'destination-in'; g.fillText(e.texto, x, y); });
      const sombra = lienzo((g) => { g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 44; g.shadowOffsetY = 12; g.fillText(e.texto, x, y); g.shadowColor = 'transparent'; g.globalCompositeOperation = 'destination-out'; g.fillText(e.texto, x, y); });
      Promise.all([mascara, borde, sombra].map((src) => { const im = new Image(); im.src = src; return im.decode(); })).then(() => { pon({mascara, borde, sombra, alto}); requestAnimationFrame(() => continueRender(espera)); }); }); }, []);
  return r; };
const Luz = ({e, p}) => { const [a, b, c] = e.luz ?? ['255,122,60', '255,190,92', '232,84,110'], y = (e.top ?? 250) + (e.px ?? 480) * 0.2, f = e.fuerza ?? 1;
  return <><AbsoluteFill style={{opacity: p * f, mixBlendMode: 'soft-light', background: `radial-gradient(900px 640px at 50% ${y}px, rgb(${a}), rgba(${a},0) 100%)`}} />
    <AbsoluteFill style={{opacity: p * f, background: `radial-gradient(620px 380px at 26% ${y - 60}px, rgba(${b},.62), rgba(${b},0) 100%), radial-gradient(680px 420px at 78% ${y + 20}px, rgba(${c},.56), rgba(${c},0) 100%), radial-gradient(820px 460px at 52% ${y}px, rgba(${a},.5), rgba(${a},0) 100%)`}} /></>; };
const Detras = ({e, t}) => { const L = useLetras(e), letras = e.look === 'cristal' || e.look === 'dentro';
  if (!letras) return <>{e.look === 'luz' && <Luz e={e} p={e.desde <= 0 ? interpolate(t, [e.hasta - 0.4, e.hasta], [1, 0], lim) : pres(e, t)} />}<Titulo e={e} t={t} /></>;
  if (!L) return null;
  const p = pres(e, t, 0.6), caja = {position: 'absolute', left: 0, top: 0, width: 1080, height: L.alto, opacity: p}, mascara = {WebkitMaskImage: `url(${L.mascara})`, WebkitMaskSize: '1080px 100%'};
  return <div style={{position: 'absolute', left: 0, top: (e.top ?? 250) - (e.px ?? 480) * 0.2, width: 1080, height: L.alto, transform: p === 1 ? undefined : `translateY(${(1 - p) * 200}px)`}}>
    <Img src={L.sombra} style={caja} />
    {e.look === 'dentro' ? <div style={{...caja, ...mascara, overflow: 'hidden'}}><Plano e={e.relleno} desde={Math.max(0, e.desde)} hasta={e.hasta} estilo={{objectPosition: e.relleno.foco ?? '50% 50%', filter: e.relleno.filtro}} /></div>
      : <div style={{...caja, ...mascara, backdropFilter: e.filtro ?? 'blur(7px) saturate(1.9) brightness(1.5)', background: e.tinte ?? 'linear-gradient(100deg, rgba(255,150,80,.42), rgba(232,197,71,.34) 45%, rgba(120,190,110,.42))'}} />}
    <Img src={L.borde} style={caja} /></div>; };
const Titulo = ({e, t}) => { const p = e.desde === 0 ? interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim) : pres(e, t, 0.6);
  return <div style={{position: 'absolute', top: e.top ?? 250, width: 1080, textAlign: 'center', fontFamily: SERIF, fontSize: e.px ?? 480, lineHeight: 0.9, color: e.color ?? HUESO, opacity: p, transform: `translateY(${e.desde === 0 ? (1 - va(t, 0, 0.7, 0.55)) * 200 : (1 - p) * 200}px)`, textShadow: '0 10px 50px rgba(0,0,0,.35)', whiteSpace: 'nowrap'}}>{e.texto}</div>; };

const Pieza = ({radio, estilo, children}) => { const cristal = React.useContext(Tema);
  return cristal ? <Vidrio radio={radio} estilo={{...estilo, borderRadius: radio}} desenfoque={4}>{children}</Vidrio> : <div style={{...PAPEL, ...estilo}}>{children}</div>; };
const Fichas = ({e, t}) => <>{e.fichas.map((f, i) => { const r = muelle(t, e.desde + i * 0.13, 13), o = interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim);
  return <Pieza key={i} radio={46} estilo={{position: 'absolute', left: f.x - 92, top: f.y - 100, width: 184, height: 200, borderRadius: 28, background: HUESO, boxShadow: '0 16px 40px rgba(20,16,8,.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: o * Math.min(1, r * 2),
    transform: `translate(${(540 - f.x) * (1 - r)}px, ${(900 - f.y) * (1 - r)}px) rotate(${f.relleno ? 0 : f.giro * r}deg) scale(${0.5 + 0.5 * r})`}}>
    {f.relleno ? <Relleno e={{...e, relleno: f.relleno}} radio={46} texto={f.texto} /> : <><Icono nombre={f.icono} px={92} color="var(--verde)" /><div style={{fontFamily: MANO, fontSize: 40, color: 'var(--tinta)', lineHeight: 1}}>{f.texto}</div></>}</Pieza>; })}</>;

const Lista = ({e, t}) => { const p = pres(e, t);
  return <Tarjeta p={p} e={e} t={t} w={840} giro={-1.2}>
    {e.nota && <div style={{position: 'absolute', right: 40, bottom: 30, transform: 'rotate(-4deg)'}}><Mano t={t} a={e.nota_desde} d={0.4} px={56} color="var(--tinta)">{e.nota}</Mano>
      <Trazo t={t} a={e.nota_desde + 0.4} w={260} h={24} g={7} camino="M4 14 C80 2 170 6 256 12" estilo={{left: 0, top: 58}} /></div>}
    <Mano t={t} a={e.desde + 0.1} px={58} color="var(--verde)">{e.titulo}</Mano>
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '6px 20px', marginTop: 8}}>
      {e.filas.map((f, i) => { const act = i === e.activa, hecho = i < e.activa, q = va(t, e.desde + 0.12 + i * 0.06, 0.35), marca = e.todas ? e.desde + 0.3 + i * 0.14 : i === e.activa - 1 ? e.desde + 0.35 : -9;
        return <div key={i} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 16, fontFamily: SUB, fontSize: 40, height: 62, opacity: q * (act || e.todas ? 1 : 0.55)}}>
          <div style={{position: 'relative', width: 34, height: 34, borderRadius: 9, border: `3px solid var(--verde)`, background: hecho && t > marca ? SELVA : 'transparent'}}>
            {hecho && <Trazo t={t} a={marca} d={0.2} w={34} h={34} camino="M7 18 L14 25 L28 9" color={HUESO} g={5} estilo={{left: 0, top: 0}} />}</div>
          <span style={{position: 'relative'}}>{f}{act && <Trazo t={t} a={e.desde + 0.6} d={0.45} w={260} h={74} g={5} color={SOL} camino="M18 40 C10 8 90 2 160 6 C250 10 262 40 235 58 C190 76 60 74 24 56 C8 46 20 22 60 10" estilo={{left: '50%', top: -12, transform: `translateX(-50%) scaleX(${(f.length * 23 + 70) / 260})`}} />}</span>
        </div>; })}
    </div></Tarjeta>; };

const Buscador = ({e, t}) => { const p = pres(e, t), n = Math.floor(interpolate(t, [e.desde + 0.25, e.desde + 0.25 + e.texto.length * 0.05], [0, e.texto.length], lim));
  return <Tarjeta p={p} e={e} t={t} w={820} top={330} estilo={{borderRadius: 60, display: 'flex', alignItems: 'center', gap: 24, height: 118, padding: '0 40px'}}>
    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="var(--verde)" strokeWidth="2.4" strokeLinecap="round"><circle cx="10.500" cy="10.500" r="6.500" /><path d="M15.500 15.500L21 21" /></svg>
    <span style={{fontFamily: SUB, fontSize: 48}}>{e.texto.slice(0, n)}<span style={{opacity: Math.floor(t * 2.5) % 2 ? 0 : 1, color: SOL}}>|</span></span></Tarjeta>; };

const Opciones = ({e, t}) => <>{e.opciones.map((o, i) => { const r = muelle(t, e.desde + i * 0.16, 14), sal = interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim), bien = i === e.buena, m = e.elige + (bien ? 0.35 : i * 0.14);
  return <div key={i} style={{position: 'absolute', left: 540 + (i - 1) * 280 - 125, top: 245, width: 250, height: 290, borderRadius: 30, background: HUESO, boxShadow: '0 18px 46px rgba(20,16,8,.38)', opacity: sal * Math.min(1, r * 2) * (!bien ? 1 - 0.45 * va(t, m, 0.2) : 1),
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - r) * 160}px) rotate(${(i - 1) * 5}deg) scale(${bien ? 1 + 0.1 * muelle(t, m, 10) : 1})`}}>
    <Icono nombre="visa" px={120} color="var(--verde)" /><div style={{fontFamily: MANO, fontSize: 46, color: "var(--tinta)"}}>{o}</div>
    {!bien && <Trazo t={t} a={m} d={0.25} w={250} h={290} g={9} color="#B4472E" camino="M48 60 L205 230 M205 60 L48 230" estilo={{left: 0, top: 0}} />}
    {bien && <Trazo t={t} a={m} d={0.3} w={250} h={290} g={9} color={SOL} camino="M40 150 C20 40 200 10 226 110 C250 230 100 290 48 210 C30 180 34 130 60 96" estilo={{left: 0, top: 0}} />}
  </div>; })}</>;

const Validez = ({e, t}) => { const p = pres(e, t), v = va(t, e.llena, 0.9);
  return <Tarjeta p={p} e={e} t={t} w={820} giro={1} estilo={{display: 'flex', alignItems: 'center', gap: 34, height: 250}}>
    <Icono nombre={e.icono} px={150} color="var(--verde)" />
    <div style={{flex: 1}}><div style={{fontFamily: SUB, fontSize: 40}}>{e.titulo}</div>
      <div style={{display: 'flex', gap: 9, margin: '16px 0 10px'}}>{Array.from({length: e.total}, (_, i) => <div key={i} style={{flex: 1, height: 30, borderRadius: 9, background: "var(--arena)", overflow: 'hidden'}}><div style={{height: '100%', background: SELVA, width: `${interpolate(v * e.total, [i, i + 1], [0, 100], lim)}%`}} /></div>)}</div>
      <Mano t={t} a={e.llena + 0.4} d={0.4} px={58} color="var(--tinta)">{e.nota}</Mano></div></Tarjeta>; };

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
      return <div key={i} style={{position: 'relative', width: act ? 92 : 52, height: 52, borderRadius: 26, background: hecho ? SELVA : act ? HUESO : 'rgba(244,241,236,.35)', color: "var(--tinta)", fontFamily: SERIF, fontSize: 40, lineHeight: '48px', textAlign: 'center'}}>
        {act && i + 1}{hecho && <Trazo t={t} a={m} d={0.2} w={52} h={52} camino="M14 27 L23 36 L39 16" color={HUESO} g={6} estilo={{left: 0, top: 0}} />}</div>; })}</div>
    <Mano t={t} a={e.desde + 0.2} d={0.45} px={96}>{e.texto}</Mano></div>; };

const Calendario = ({e, t}) => { const p = pres(e, t);
  return <Tarjeta p={p} e={e} t={t} w={760} top={270} giro={1.2}>
    <div style={{display: 'flex', gap: 12, position: 'relative'}}>{e.dias.map((d, i) => { const ult = i === e.dias.length - 1;
      return <div key={i} style={{flex: 1, height: 116, borderRadius: 18, background: ult ? SELVA : 'var(--celda)', color: ult ? HUESO : NEGRO, fontFamily: SUB, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ult ? <Icono nombre="avion" px={62} color={HUESO} /> : d}</div>; })}
      <Trazo t={t} a={e.elige} d={0.5} w={416} h={150} g={8} color={SOL} camino="M30 40 C80 -8 330 -6 398 40 C430 90 380 146 210 144 C60 146 -10 110 14 56 C22 38 60 16 120 8" estilo={{left: 128, top: -16}} /></div>
    <Mano t={t} a={e.elige + 0.3} d={0.45} px={62} color="var(--tinta)" estilo={{marginTop: 16, textAlign: 'center'}}>{e.nota}</Mano></Tarjeta>; };

// marca con la que colabora: nombre en texto (sin logo) + nota a mano
const Marca = ({e, t}) => { const p = pres(e, t);
  return <Tarjeta p={p} e={e} t={t} w={700} top={e.top ?? 300} giro={e.giro ?? -1.5} estilo={{display: 'flex', alignItems: 'center', gap: 32, height: e.alto ?? 220}}>
    <Icono nombre={e.icono} px={130} color="var(--verde)" />
    <div><div style={{fontFamily: SUB, fontSize: 36, color: "var(--verde)"}}>{e.sobre}</div><div style={{fontFamily: SERIF, fontSize: 84, lineHeight: 1}}>{e.texto}</div>
      <Mano t={t} a={e.nota_desde} d={0.4} px={56} color="var(--tinta)" estilo={{marginTop: 6}}>{e.nota}</Mano></div></Tarjeta>; };

// llamada a comentar: frase a mano + campo de comentario que se escribe solo
const Comentario = ({e, t}) => { const p = pres(e, t), n = Math.floor(interpolate(t, [e.escribe, e.escribe + e.texto.length * 0.045], [0, e.texto.length], lim));
  return <><div style={{position: 'absolute', top: 262, width: 1080, display: 'flex', justifyContent: 'center', opacity: p, transform: 'rotate(-2deg)', filter: 'drop-shadow(0 4px 14px rgba(0,0,0,.6))'}}><Mano t={t} a={e.desde + 0.1} d={0.5} px={96}>{e.sobre}</Mano></div>
    <Tarjeta p={p} e={e} t={t} w={800} top={392} estilo={{borderRadius: 60, display: 'flex', alignItems: 'center', gap: 24, height: 118, padding: '0 40px'}}>
      <Icono nombre="bocadillo" px={64} color="var(--verde)" />
      <span style={{fontFamily: SUB, fontSize: 46}}>{e.texto.slice(0, n)}<span style={{opacity: Math.floor(t * 2.5) % 2 ? 0 : 1, color: SOL}}>|</span></span></Tarjeta></>; };

// meses del año: se marcan los de una temporada y luego se rodean los peores
const Meses = ({e, t}) => { const p = pres(e, t), n = e.meses.length, w = 800 / n;
  return <Tarjeta p={p} e={e} t={t} w={880} top={262} giro={-1}>
    <Mano t={t} a={e.desde + 0.1} px={62} color="var(--verde)" estilo={{position: 'relative'}}>{e.titulo}</Mano>
    <div style={{display: 'flex', position: 'relative', marginTop: 10}}>{e.meses.map((d, i) => { const q = va(t, e.desde + 0.25 + i * 0.13, 0.35);
      return <div key={i} style={{width: w, padding: 6, boxSizing: 'border-box'}}><div style={{height: 104, borderRadius: 18, background: 'var(--celda)', color: "var(--tinta)", fontFamily: SUB, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: `${100 * q}%`, background: "var(--arena)"}} /><span style={{position: 'relative'}}>{d}</span></div></div>; })}
      <Trazo t={t} a={e.elige} d={0.5} w={w * 3 + 16} h={140} g={8} color={SOL} camino={`M30 36 C80 -6 ${w * 3 - 80} -4 ${w * 3 - 8} 36 C${w * 3 + 24} 84 ${w * 3 - 30} 134 ${w * 1.5} 134 C60 136 -8 104 14 54 C22 36 60 14 120 8`} estilo={{left: w - 8, top: -12}} /></div>
    <Mano t={t} a={e.elige + 0.3} d={0.45} px={62} color="var(--tinta)" estilo={{position: 'relative', marginTop: 12, textAlign: 'center'}}>{e.nota}</Mano></Tarjeta>; };

// el tiempo del día: icono, grados que suben y una nota a mano
const Meteo = ({e, t}) => { const p = pres(e, t), v = interpolate(t, [e.cuenta, e.llega], [e.de ?? 20, e.valor], {...lim, easing: Easing.out(Easing.cubic)});
  return <Tarjeta p={p} e={e} t={t} w={760} top={270} giro={1} estilo={{display: 'flex', alignItems: 'center', gap: 40, height: 270}}>
    <Icono nombre={e.icono} px={176} color="var(--verde)" />
    <div><div style={{fontFamily: SUB, fontSize: 38, color: "var(--verde)"}}>{e.sobre}</div>
      <div style={{fontFamily: SERIF, fontSize: 124, lineHeight: 1, opacity: va(t, e.cuenta - 0.05, 0.2)}}>{Math.round(v)}°</div>
      <Mano t={t} a={e.nota_desde} d={0.4} px={58} color="var(--tinta)">{e.nota}</Mano></div></Tarjeta>; };

const Etapas = ({e, t}) => { const o = interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim), n = e.etapas.length;
  return <div style={{position: 'absolute', top: e.top ?? 300, left: 0, width: 1080, height: 260}}>
    {e.etapas.map((s, i) => { const x = 210 + i * 330, r = muelle(t, s.a, 13);
      return <React.Fragment key={i}>
        {i > 0 && <Trazo t={t} a={s.a - 0.25} d={0.3} w={150} h={40} g={7} color={HUESO} camino="M4 26 C40 0 100 0 146 22" estilo={{left: x - 240, top: 70, opacity: o, filter: 'drop-shadow(0 3px 8px rgba(0,0,0,.5))'}} />}
        <Pieza radio={80} estilo={{position: 'absolute', left: x - 80, top: 10, width: 160, height: 160, borderRadius: 80, background: HUESO, boxShadow: '0 14px 36px rgba(20,16,8,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * Math.min(1, r * 2), transform: `scale(${0.5 + 0.5 * r})`}}><Icono nombre={s.icono} px={92} color="var(--verde)" /></Pieza>
        <Mano t={t} a={s.a + 0.1} d={0.3} px={60} estilo={{position: 'absolute', left: x - 160, top: 184, width: 320, opacity: o, textAlign: 'center', filter: 'drop-shadow(0 3px 10px rgba(0,0,0,.7))'}}>{s.texto}</Mano>
      </React.Fragment>; })}</div>; };

const PanelMitad = ({e, t}) => { const p = pres(e, t);
  return <Tarjeta p={p} e={e} t={t} w={920} top={250} estilo={{padding: '26px 40px 36px'}}>
    <div style={{fontFamily: SERIF, fontSize: 118, lineHeight: 1.05, textAlign: 'center'}}>{e.titulo}</div>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 18, justifyContent: 'center'}}>{e.filas.map((f, i) => { const q = va(t, f.a, 0.4);
      return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderRadius: 40, background: 'rgba(255,255,255,.2)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.55)', fontFamily: SUB, fontSize: 34, whiteSpace: 'nowrap', opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
        <div style={{position: 'relative', width: 34, height: 34}}><Trazo t={t} a={f.a + 0.15} d={0.2} w={34} h={34} camino="M6 18 L14 26 L29 8" color={SOL} g={6} estilo={{left: 0, top: 0}} /></div>{f.texto}</div>; })}</div></Tarjeta>; };
const PanelPapel = ({e, t}) => { const p = pres(e, t), v = interpolate(t, [e.cuenta, e.llega], [0, e.valor ?? 1], {...lim, easing: Easing.out(Easing.cubic)});
  return <Tarjeta p={p} e={e} t={t} w={860} top={250} estilo={{textAlign: 'center', padding: '26px 40px 34px'}}>
    <Mano t={t} a={e.desde + 0.25} px={62} color="var(--tinta)" estilo={{display: 'inline-block'}}>{e.sobre}</Mano>
    <div style={{fontFamily: SERIF, fontSize: 148, lineHeight: 1.02, opacity: va(t, e.cuenta - 0.1, 0.2)}}>{e.texto ?? Math.round(v).toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}{e.simbolo ?? ''}</div>
    <div style={{fontFamily: SUB, fontSize: 42, opacity: va(t, e.llega, 0.3)}}>{e.unidad}</div>
    {e.nota && <Mano t={t} a={e.nota_desde} d={0.4} px={84} color={SOL} estilo={{display: 'inline-block', marginTop: 4}}>{e.nota}</Mano>}</Tarjeta>; };

const Subs = ({t, grupos, y, oscuro}) => { const g = grupos.find((k) => t >= k.a && t < k.b); if (!g) return null;
  return <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: SUB, fontSize: 52, letterSpacing: '-0.02em', textShadow: oscuro ? 'none' : '0 2px 16px rgba(0,0,0,.75), 0 1px 3px rgba(0,0,0,.6)'}}>
    {g.palabras.map((w, i) => <span key={i} style={{color: oscuro ? NEGRO : w.clave ? SOL : '#fff', opacity: interpolate(t, [g.a, g.a + 0.12], [0, 1], lim)}}>{w.t}{i < g.palabras.length - 1 ? ' ' : ''}</span>)}</div>; };

// Subtítulos del primer reel (« 5 choses »): Poppins, minúsculas, blanco, cada palabra entra con rebote al decirla.
const SubsPoppins = ({t, grupos, y, oscuro, halo}) => { const g = grupos.find((k) => t >= k.a && t < k.b); if (!g) return null;
  return <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: POP, fontSize: 52, whiteSpace: 'pre', color: oscuro ? NEGRO : '#fff', textShadow: oscuro ? 'none' : '0 .06em .24em rgba(17,17,17,.6)'}}>
    {halo && <div style={{position: 'absolute', left: '50%', top: -46, height: 170, width: Math.min(1040, g.palabras.map((w) => w.t).join(' ').length * 31 + 260), transform: 'translateX(-50%)', background: 'rgba(17,17,17,.5)', WebkitMaskImage: 'radial-gradient(closest-side, #000 35%, transparent)', maskImage: 'radial-gradient(closest-side, #000 35%, transparent)'}} />}
    {g.palabras.map((w, i) => { const a = i ? w.a : g.a; return <React.Fragment key={i}>{i ? ' ' : ''}<span style={{display: 'inline-block', position: 'relative', opacity: t >= a - 0.001 ? 1 : 0, transform: `scale(${interpolate(t - a, [0, 0.033, 0.067, 0.1, 0.133, 0.167], [0.5, 0.8, 1.04, 1.07, 1.03, 1], lim)})`}}>{w.t.toLowerCase()}</span></React.Fragment>; })}</div>; };

// --- B-roll incrustado ---
// Un plano de b-roll que ocupa todo su contenedor. e.inicio = segundo del plano en el que empieza.
const Plano = ({e, desde, hasta, estilo}) => { const {fps} = useVideoConfig(), a = Math.round(desde * fps);
  return <Sequence from={a} durationInFrames={Math.max(1, Math.round(hasta * fps) - a)} layout="none">
    <OffthreadVideo muted src={staticFile(e.archivo)} startFrom={Math.round((e.inicio ?? 0) * fps)} playbackRate={e.ritmo ?? 1} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', ...estilo}} /></Sequence>; };
const CON_RECORTE = ['fondo', 'recorte', 'letras'];
// Rejilla común de las incrustaciones: mismo margen, misma separación y mismas esquinas en todas.
const MARGEN = 60, HUECO = 24, ESQUINA = 56, ARRIBA = 150;
const vaiven = Easing.bezier(0.65, 0, 0.2, 1);
const entraSale = (e, t, i, o) => Math.min(interpolate(t, [e.desde, e.desde + i], [0, 1], {...lim, easing: vaiven}), interpolate(t, [e.hasta - o, e.hasta], [1, 0], {...lim, easing: vaiven}));
const deriva = (e, t) => 1.1 - 0.07 * interpolate(t, [e.desde, e.hasta], [0, 1], lim);   // el plano se aleja muy despacio
const FILO = 'inset 0 0 0 2px rgba(255,255,255,.5), inset 0 2px 1px rgba(255,255,255,.55)';
// "recorte": el vídeo de Sherine se encoge hasta una tarjeta y su cabeza sobresale por arriba
const tarjeta = (q) => { const m = (a, b) => a + (b - a) * q, esc = m(1, 0.7);
  return {esc, vx: m(0, 162), vy: m(0, 372), x: m(0, 162), y: m(0, 940), w: m(1080, 756), h: m(1920, 700), radio: m(0, ESQUINA)}; };
// Detrás de Sherine: "fondo" (cambia la habitación), "recorte" (ella delante, más pequeña), "letras" (el plano dentro de una palabra).
const BrollDetras = ({e, t}) => { const p = pres(e, t, 0.55, 0.3);
  if (e.modo === 'letras') { const id = `letras${Math.round(e.desde * 1000)}`;
    return <AbsoluteFill style={{opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 160}px)`, filter: 'drop-shadow(0 10px 40px rgba(0,0,0,.45))'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}><clipPath id={id} clipPathUnits="userSpaceOnUse"><text x="540" y={e.base ?? 640} textAnchor="middle" fontFamily={SERIF} fontSize={e.px ?? 340} textLength={e.ancho} lengthAdjust="spacingAndGlyphs">{e.texto}</text></clipPath></svg>
      <div style={{position: 'absolute', inset: 0, clipPath: `url(#${id})`}}><Plano e={e} desde={e.desde} hasta={e.hasta} estilo={{filter: `brightness(${e.brillo ?? 1.7}) saturate(1.2)`, transformOrigin: e.centro ?? '50% 30%', transform: `scale(${e.zoom ?? 1})`}} /></div>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}><text x="540" y={e.base ?? 640} textAnchor="middle" fontFamily={SERIF} fontSize={e.px ?? 340} textLength={e.ancho} lengthAdjust="spacingAndGlyphs" fill="none" stroke={HUESO} strokeWidth="4">{e.texto}</text></svg></AbsoluteFill>; }
  if (e.modo === 'recorte') return <AbsoluteFill><Plano e={e} desde={e.desde} hasta={e.hasta} estilo={{transform: `scale(${deriva(e, t)})`}} /></AbsoluteFill>;
  // "fondo": un gran panel con el paisaje, detrás de ella y delante de la habitación desenfocada
  const q = entraSale(e, t, 0.6, 0.4);
  return <div style={{position: 'absolute', left: MARGEN, top: ARRIBA - 20, width: 1080 - 2 * MARGEN, height: 1170, borderRadius: ESQUINA, overflow: 'hidden', opacity: Math.min(1, q * 1.8), transform: `translateY(${(1 - q) * 120}px) scale(${0.9 + 0.1 * q})`, boxShadow: '0 40px 90px rgba(10,8,4,.5)'}}>
    <Plano e={e} desde={e.desde} hasta={e.hasta} estilo={{transform: `scale(${deriva(e, t)})`, filter: 'brightness(.94) saturate(.92) sepia(.06)', objectPosition: e.foco ?? '50% 30%'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: ESQUINA, boxShadow: FILO, background: 'linear-gradient(rgba(0,0,0,.12), rgba(0,0,0,0) 30%, rgba(0,0,0,.28))'}} /></div>; };
// Delante de todo el vídeo: a pantalla completa (sin modo), "iris" (se abre desde un punto) o "barrido" (entra en diagonal con un filo de luz).
const BrollEncima = ({e, t}) => { const p = va(t, e.desde, e.modo === 'iris' ? 0.6 : 0.5), q = e.corta ? 0 : interpolate(t, [e.hasta - 0.3, e.hasta], [0, 1], {...lim, easing: Easing.in(Easing.cubic)});
  const plano = <Plano e={e} desde={e.desde} hasta={e.hasta} />;
  if (e.modo === 'iris') return <AbsoluteFill style={{clipPath: `circle(${80 + (p - q) * 1800}px at ${e.x ?? 540}px ${e.y ?? 390}px)`}}>{plano}</AbsoluteFill>;
  if (e.modo === 'barrido') { const x = (v) => -420 + v * 1920, corte = (g) => `polygon(${x(q) - g + 420 * (q > 0)}px 0, ${x(p) + g + 420}px 0, ${x(p) + g}px 1920px, ${x(q) - g}px 1920px)`;
    return <><AbsoluteFill style={{clipPath: corte(16), background: 'rgba(255,255,255,.85)'}} /><AbsoluteFill style={{clipPath: corte(0)}}>{plano}</AbsoluteFill></>; }
  return plano; };
// Ventanas de cristal con b-roll dentro, encima de su cabeza. ventanas: [{archivo, inicio, a, hasta?, texto}]
const Ventanas = ({e, t}) => { const n = e.ventanas.length, una = e.disposicion === 'una', sale = interpolate(t, [e.hasta - 0.35, e.hasta], [0, 1], {...lim, easing: vaiven});
  const w = una ? 1080 - 2 * MARGEN : (1080 - 2 * MARGEN - HUECO * (n - 1)) / n, y0 = una ? ARRIBA : 290, alto = una ? 450 : 330, M = 9;
  const marco = (i, a, hijos) => { const q = interpolate(t, [a, a + 0.55], [0, 1], {...lim, easing: suave});
    return <Vidrio key={i} radio={ESQUINA} estilo={{position: 'absolute', left: MARGEN + i * (w + HUECO), top: y0, width: w, height: alto, opacity: Math.min(1, q * 1.6) * (1 - sale), transform: `translateY(${(1 - q) * 40}px)`}}>
      <div style={{position: 'absolute', inset: M, borderRadius: ESQUINA - M, overflow: 'hidden'}}>{hijos}<div style={{position: 'absolute', inset: 0, borderRadius: ESQUINA - M, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.28)'}} /></div></Vidrio>; };
  const plano = (v, hasta) => <Plano e={v} desde={v.a} hasta={hasta} estilo={{objectPosition: v.foco ?? '50% 50%', filter: 'saturate(.95)', transform: `scale(${1.1 - 0.07 * interpolate(t, [v.a, hasta], [0, 1], lim)})`}} />;
  const rotulo = (texto, a) => texto && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: una ? '90px 34px 24px' : '80px 0 22px', textAlign: una ? 'left' : 'center', background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.62))', fontFamily: una ? SERIF : SUB, fontSize: una ? 62 : 36, lineHeight: 1.1, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.45)', opacity: va(t, a + 0.2, 0.4)}}>{texto}</div>;
  const tit = va(t, e.titulo_desde ?? e.desde, 0.4);
  return <>{e.titulo && !una && <div style={{position: 'absolute', top: 128, width: 1080, textAlign: 'center', fontFamily: SERIF, fontSize: 138, lineHeight: 1.05, color: HUESO, opacity: (1 - sale) * tit, transform: `translateY(${(1 - tit) * 36}px)`, textShadow: '0 4px 26px rgba(0,0,0,.5)'}}>{e.titulo}</div>}
    {una ? marco(0, e.desde, <>{e.ventanas.map((v, i) => { const sig = e.ventanas[i + 1], fin = sig ? sig.a + 0.5 : e.hasta, k = i ? interpolate(t, [v.a, v.a + 0.5], [0, 1], {...lim, easing: vaiven}) : 1, fuera = sig ? interpolate(t, [sig.a, sig.a + 0.5], [0, 1], {...lim, easing: vaiven}) : 0;
        return t >= v.a && t < fin ? <div key={i} style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateX(${(1 - k) * 100 - fuera * 35}%)`}}>{plano(v, fin)}</div> : null; })}{rotulo(e.titulo, e.titulo_desde ?? e.desde)}</>)
      : e.ventanas.map((v, i) => t >= v.a && marco(i, v.a, <>{plano(v, e.hasta)}{rotulo(v.texto, v.a)}</>))}</>; };
// --- Lluvia sobre su plano: hilos lejanos detrás de ella, cercanos delante ---
const fuerzaLluvia = (e, t) => Math.min(interpolate(t, [e.desde, e.desde + 0.22], [0, 1], lim), interpolate(t, [e.hasta - 0.6, e.hasta], [1, 0], lim));
const HILOS = {fondo: {n: 340, largo: [80, 160], ancho: 3, vel: [2100, 2700], op: 0.55, inclina: 0.1}, medio: {n: 130, largo: [150, 260], ancho: 4.2, vel: [3000, 3700], op: 0.44, inclina: 0.12}, cerca: {n: 24, largo: [360, 560], ancho: 9, vel: [4600, 5600], op: 0.26, inclina: 0.14, borroso: 3}};
const Hilos = ({e, t, capa}) => { const c = HILOS[capa], q = fuerzaLluvia(e, t), T = t - e.desde; if (q <= 0) return null;
  return <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: q, filter: c.borroso ? `blur(${c.borroso}px)` : undefined}}>
    {Array.from({length: c.n}, (_, i) => { const a = (k) => random(`${capa}${i}${k}`), l = c.largo[0] + a('l') * (c.largo[1] - c.largo[0]), rec = 1920 + l * 2, vel = c.vel[0] + a('v') * (c.vel[1] - c.vel[0]), d = a('y') * rec + T * vel, vuelta = Math.floor(d / rec), y = d % rec - l;
      const x = -40 + random(`${capa}${i}x${vuelta}`) * 1360 - y * c.inclina, w = c.ancho * (0.6 + 0.6 * a('w'));
      return <path key={i} d={`M${x + l * c.inclina} ${y - l} L${x + w} ${y} L${x - w * 0.2} ${y + w} Z`} fill="#e6f1f6" opacity={c.op * (0.55 + 0.7 * a('o'))} />; })}</svg>; };
// --- Noche y tormenta detrás de ella: luna, nubes que pasan y rayos ---
// e.tormenta = cuándo se cierra el cielo; e.rayos: [{a, x, hasta_y, semilla}]
const fuerzaCielo = (e, t) => Math.min(interpolate(t, [e.desde, e.desde + 0.45], [0, 1], {...lim, easing: vaiven}), interpolate(t, [e.hasta - 0.45, e.hasta], [1, 0], {...lim, easing: vaiven}));
// un fogonazo suave por rayo: sube en dos fotogramas y se apaga despacio, sin parpadeo
const fogonazo = (e, t) => Math.max(0, ...(e.rayos ?? []).map((r) => t < r.a ? 0 : Math.min(1, (t - r.a) / 0.066) * Math.exp(-Math.max(0, t - r.a - 0.066) * 5.5)));
const zigzag = (sem, x0, y0, x1, y1, desvio) => { let pts = [[x0, y0], [x1, y1]];
  for (let n = 0; n < 6; n++) { const o = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], k = (random(`${sem}${n}${i}`) - 0.5) * desvio; o.push([(a[0] + b[0]) / 2 + k, (a[1] + b[1]) / 2 + k * 0.25], b); } pts = o; desvio *= 0.54; }
  return pts; };
const linea = (pts) => 'M' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L');
const Rayo = ({r, t}) => { const d = t - r.a; if (d < 0 || d > 0.6) return null;
  const tronco = zigzag(r.semilla, r.x, r.y ?? 40, r.x + (r.cae ?? 60), r.hasta_y, 250), ramas = [10, 19, 28, 38, 46].map((k, i) => { const [x, y] = tronco[k], lado = random(`${r.semilla}r${i}`) > 0.5 ? 1 : -1, l = 150 + random(`${r.semilla}l${i}`) * 190; return zigzag(`${r.semilla}b${i}`, x, y, x + lado * l * 0.75, y + l, 110); });
  const o = Math.min(1, d / 0.04) * (d < 0.16 ? 1 : Math.exp(-(d - 0.16) * 9));
  return <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: o, overflow: 'visible'}}>
    <g fill="none" strokeLinejoin="round" strokeLinecap="round"><g style={{filter: 'blur(26px)'}} opacity=".85"><path d={linea(tronco)} stroke="#7fa6ff" strokeWidth="34" /></g>
      <g style={{filter: 'blur(7px)'}}><path d={linea(tronco)} stroke="#b9ccff" strokeWidth="15" />{ramas.map((q, i) => <path key={i} d={linea(q)} stroke="#a9c0ff" strokeWidth="7" />)}</g>
      <path d={linea(tronco)} stroke="#fff" strokeWidth="6.5" />{ramas.map((q, i) => <path key={i} d={linea(q)} stroke="#f2f5ff" strokeWidth="2.6" opacity=".9" />)}</g></svg>; };
const Nubes = ({archivo, x, top, alto, estilo}) => { const w = alto * 2.16, d = ((x % w) + w) % w; return <div style={{position: 'absolute', left: 0, top, width: 1080, height: alto, overflow: 'hidden', ...estilo}}>{[0, 1].map((k) => <Img key={k} src={staticFile(archivo)} style={{position: 'absolute', left: k * w - d, top: 0, width: w + 1, height: alto}} />)}</div>; };
const Cielo = ({e, t}) => { const q = fuerzaCielo(e, t), T = t - e.desde, tor = interpolate(t, [e.tormenta, e.tormenta + 0.7], [0, 1], {...lim, easing: vaiven}), f = fogonazo(e, t), sube = va(t, e.desde, 1.1);
  return <AbsoluteFill style={{opacity: q}}>
    <AbsoluteFill style={{background: 'linear-gradient(#060c1c 0%, rgba(12,22,46,.96) 34%, rgba(14,24,46,.8) 60%, rgba(10,16,32,.62) 100%)'}} />
    <div style={{position: 'absolute', left: 690, top: 120 + (1 - sube) * 130, width: 270, height: 270, opacity: 1 - 0.92 * tor}}>
      <div style={{position: 'absolute', inset: -330, background: 'radial-gradient(circle, rgba(196,212,255,.5) 0%, rgba(150,176,240,.2) 32%, rgba(120,150,230,0) 68%)'}} />
      <Img src={staticFile('noche_luna.png')} style={{position: 'absolute', inset: 0, width: 270, height: 270, filter: 'brightness(1.32)'}} /></div>
    <Nubes archivo="noche_nubes_b.png" x={260 + T * 70} top={-60} alto={820} estilo={{opacity: 0.55 + 0.35 * tor, filter: `brightness(${0.62 + 0.85 * f}) blur(2px)`}} />
    {(e.rayos ?? []).map((r, i) => <Rayo key={i} r={r} t={t} />)}
    <Nubes archivo="noche_nubes_a.png" x={900 + T * 150} top={-150 + 40 * tor} alto={900} estilo={{opacity: 0.62 + 0.3 * tor, filter: `brightness(${0.8 - 0.22 * tor + 0.85 * f})`}} />
    <AbsoluteFill style={{background: '#b7c8ff', opacity: 0.2 * f, mixBlendMode: 'screen'}} /></AbsoluteFill>; };
// --- Mapa en relieve: la cámara vuela sobre Bali y dos rutas en barco salen hacia las islas ---
// e.camara: [{a, x, y, zoom, giro, incl}] y e.rutas: [{a, llega, de, a_punto, curva, texto}], en píxeles del mapa (marca/mapa/mapa.json).
const Mapa = ({e, t}) => { const D = e.datos, K = e.camara, at = (k) => interpolate(t, K.map((c) => c.a), K.map((c) => c[k]), {...lim, easing: Easing.bezier(0.45, 0, 0.25, 1)});
  const cx = at('x'), cy = at('y'), z = Math.exp(interpolate(t, K.map((c) => c.a), K.map((c) => Math.log(c.zoom)), {...lim, easing: Easing.bezier(0.45, 0, 0.25, 1)})), g = at('giro'), inc = at('incl'), P = 1700, CY = 800;
  const rad = Math.PI / 180, pantalla = ([x, y]) => { const a = (x - cx) * z, b = (y - cy) * z, u = a * Math.cos(g * rad) - b * Math.sin(g * rad), v = a * Math.sin(g * rad) + b * Math.cos(g * rad), f = P / (P - v * Math.sin(inc * rad)); return [540 + u * f, CY + v * Math.cos(inc * rad) * f]; };
  const curva = ([a, c, b], q) => [0, 1].map((i) => (1 - q) ** 2 * a[i] + 2 * q * (1 - q) * c[i] + q * q * b[i]);
  const lugar = (xy, texto, a, px = 40, dy = 0) => { const [x, y] = pantalla(xy); return <div key={texto} style={{position: 'absolute', left: x - 300, top: y + dy, width: 600, textAlign: 'center', fontFamily: SUB, fontSize: px, color: '#fff', opacity: 0.92 * va(t, a, 0.35), textShadow: '0 2px 12px rgba(0,0,0,.75)'}}>{texto}</div>; };
  return <AbsoluteFill style={{background: '#0a3a54', opacity: interpolate(t, [e.desde, e.desde + 0.3], [0, 1], lim), overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: D.w, height: D.h, transformOrigin: '0 0', transform: `translate(540px, ${CY}px) perspective(${P}px) rotateX(${inc}deg) rotate(${g}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`}}>
      <Img src={staticFile('mapa_bali.jpg')} style={{position: 'absolute', left: 0, top: 0, width: D.w, height: D.h}} />
      <Img src={staticFile('mapa_gili.png')} style={{position: 'absolute', left: D.gili.x, top: D.gili.y, width: D.gili.w, height: D.gili.h}} />
      <svg width={D.w} height={D.h} style={{position: 'absolute', left: 0, top: 0}}>{e.rutas.map((r, i) => { const q = interpolate(t, [r.a, r.llega], [0, 1], {...lim, easing: vaiven}), d = `M${r.puntos[0]} Q${r.puntos[1]} ${r.puntos[2]}`;
        return q > 0 && <g key={i} opacity={r.fuera ? interpolate(t, [r.fuera - 0.25, r.fuera], [1, 0], lim) : 1}><path d={d} fill="none" stroke="rgba(0,20,30,.45)" strokeWidth={15 / z} strokeLinecap="round" pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - q} />
          <path d={d} fill="none" stroke={SOL} strokeWidth={8 / z} strokeLinecap="round" pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - q} /></g>; })}</svg></div>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(190,214,222,.5), rgba(190,214,222,0) 24%, rgba(0,0,0,0) 62%, rgba(0,18,28,.6))'}} />
    {e.nombres.map((n) => { const v = interpolate(t, [n.a, n.a + 0.3, n.hasta - 0.3, n.hasta], [0, 1, 1, 0], lim); return v > 0 && <div key={n.texto} style={{opacity: v}}>{lugar(n.xy, n.texto, n.a, n.px, n.dy)}</div>; })}
    {e.rutas.map((r, i) => { const q = interpolate(t, [r.a, r.llega], [0, 1], {...lim, easing: vaiven}); if (t < r.a || t >= (r.fuera ?? 1e9)) return null; const vivo = r.fuera ? interpolate(t, [r.fuera - 0.25, r.fuera], [1, 0], lim) : 1, lado = 100 - 30 * interpolate(q, [0.75, 1], [0, 1], lim);
      // el recorrido de un pathLength y el parámetro de la curva no coinciden del todo: se busca el punto por longitud
      const pts = Array.from({length: 41}, (_, k) => curva(r.puntos, k / 40)), L = pts.reduce((o, p, k) => k ? [...o, o[k - 1] + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1])] : [0], []), k = Math.max(1, L.findIndex((l) => l >= q * L[40] - 1e-6)), w = (q * L[40] - L[k - 1]) / (L[k] - L[k - 1]);
      const [x, y] = pantalla([0, 1].map((j) => pts[k - 1][j] + (pts[k][j] - pts[k - 1][j]) * w)), [ox, oy] = pantalla(r.puntos[0]), [dx, dy] = pantalla(r.rotulo ?? r.puntos[2]), ll = muelle(t, r.llega - 0.25, 15);
      return <div key={i} style={{opacity: vivo}}><div style={{position: 'absolute', left: ox - 13, top: oy - 13, width: 26, height: 26, borderRadius: 13, background: '#fff', border: `6px solid ${SOL}`, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(0,0,0,.5)'}} />
        <Vidrio radio={50} desenfoque={3} estilo={{position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, transform: `scale(${lado / 100})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icono nombre="barco" px={62} color="#fff" /></Vidrio>
        {t > r.llega - 0.25 && <Vidrio radio={44} estilo={{position: 'absolute', left: dx - r.ancho / 2, top: dy + (r.dy ?? -190), width: r.ancho, height: 118, textAlign: 'center', fontFamily: SERIF, fontSize: 76, lineHeight: '108px', opacity: Math.min(1, ll * 1.5), transform: `scale(${0.85 + 0.15 * ll})`}}>{r.texto}</Vidrio>}</div>; })}</AbsoluteFill>; };
// Nombre de la prueba, solo para las muestras de estilo
const Etiqueta = ({e}) => <div style={{position: 'absolute', bottom: 170, width: 1080, textAlign: 'center'}}><span style={{fontFamily: SUB, fontSize: 40, color: NEGRO, background: SOL, borderRadius: 30, padding: '12px 30px'}}>{e.texto}</span></div>;

// Captura real (comentario, encuesta, ticket…) dentro de un marco de cristal. Sin imagen: hueco de prueba con e.hueco.
const Captura = ({e, t}) => { const p = e.desde <= 0 ? interpolate(t, [e.hasta - 0.25, e.hasta], [1, 0], lim) : pres(e, t), w = e.w ?? 800, alto = e.h ?? 300, M = 10;
  return <Vidrio radio={48} estilo={{position: 'absolute', left: (1080 - w) / 2, top: e.top ?? 180, width: w, height: alto, opacity: p}}>
    <div style={{position: 'absolute', inset: M, borderRadius: 48 - M, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: SUB, fontSize: 38, lineHeight: 1.3, whiteSpace: 'pre-line', border: e.archivo ? 'none' : '4px dashed rgba(255,255,255,.7)', boxSizing: 'border-box'}}>
      {e.archivo ? <Img src={staticFile(e.archivo)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : e.hueco}</div></Vidrio>; };
// Comentario de cristal que sostiene en la mano: sigue los puntos de la palma (e.puntos: [[t, x, y], …]) y flota un poco
const ComentarioMano = ({e, t}) => { const T = e.puntos.map((q) => q[0]), x = interpolate(t, T, e.puntos.map((q) => q[1]), lim), y = interpolate(t, T, e.puntos.map((q) => q[2]), lim), w = e.w ?? 460, alto = e.h ?? 372;
  const fin = interpolate(t, [e.hasta - 0.3, e.hasta], [0, 1], {...lim, easing: Easing.in(Easing.quad)}), nace = va(t, 0, 0.5, 0.9), flota = Math.sin(t * 2.3) * 7, vel = (interpolate(t + 0.05, T, e.puntos.map((q) => q[2]), lim) - interpolate(t - 0.05, T, e.puntos.map((q) => q[2]), lim)) / 0.1;
  const cx = x + (e.dx ?? -112), base = y + (e.dy ?? -28);
  return <><div style={{position: 'absolute', left: x - 120, top: y - 34, width: 240, height: 52, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.42), transparent)', opacity: 1 - fin}} />
    <div style={{position: 'absolute', left: cx - w / 2, top: base - alto + flota, width: w, height: alto, transformOrigin: '70% 100%', opacity: 1 - fin,
      transform: `perspective(1300px) rotateY(${11 + Math.sin(t * 1.7) * 6}deg) rotateX(${interpolate(vel, [-900, 0, 900], [14, 3, -14], lim)}deg) rotate(${-3 + Math.sin(t * 1.4 + 1) * 1.6}deg) scale(${(e.escala ?? 1) * nace * (1 - 0.65 * fin)})`}}>
      <Vidrio radio={50} desenfoque={9} estilo={{position: 'absolute', inset: 0, width: w, height: alto}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 50, background: e.tinte ?? 'linear-gradient(rgba(16,18,24,.5), rgba(16,18,24,.42))'}} />
        <div style={{position: 'absolute', left: 30, top: 28, display: 'flex', alignItems: 'center', gap: 16}}><Img src={staticFile(e.archivo)} style={{width: 66, height: 66, borderRadius: 33, boxShadow: '0 0 0 2.5px rgba(255,255,255,.75)'}} /><span style={{fontFamily: SUB, fontSize: 30, color: '#fff', opacity: 0.94}}>{e.autor}</span></div>
        <div style={{position: 'absolute', left: 32, right: 20, top: 116, fontFamily: SUB, fontSize: 42, lineHeight: 1.2, letterSpacing: '-0.02em', color: '#fff', whiteSpace: 'pre-line'}}>{e.texto}</div>
        <div style={{position: 'absolute', left: 14, right: 14, bottom: 14, height: 76, borderRadius: 38, background: 'rgba(255,255,255,.2)', boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,.6), inset 0 0 0 1px rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', boxSizing: 'border-box', fontFamily: SUB, fontSize: 31, color: '#fff'}}><span>Répondre</span>
          <svg width="22" height="30" viewBox="0 0 22 30" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4L17 15L5 26" /></svg></div>
      </Vidrio></div></>; };
// dos lados comparados en una tarjeta, con un signo a mano en medio
const Duelo = ({e, t}) => { const p = pres(e, t), b = va(t, e.elige, 0.4);
  return <Tarjeta p={p} e={e} t={t} w={940} top={e.top ?? 170} estilo={{height: e.nota ? 330 : 200, display: 'flex', alignItems: e.nota ? 'flex-start' : 'center', justifyContent: 'space-between', padding: e.nota ? '34px 70px' : '0 70px'}}>
    {e.nota && <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center'}}><Mano t={t} a={e.nota_desde} d={0.35} px={76} color={SOL} estilo={{display: 'inline-block'}}>{e.nota}</Mano><div style={{fontFamily: SUB, fontSize: 30, opacity: 0.9 * va(t, e.nota_desde + 0.2, 0.3)}}>{e.aviso}</div></div>}
    <div style={{fontFamily: SERIF, fontSize: 116, lineHeight: 1}}>{e.izq}</div>
    <Mano t={t} a={e.elige - 0.15} d={0.25} px={110} color={SOL}>{e.signo}</Mano>
    <div style={{fontFamily: SERIF, fontSize: 116, lineHeight: 1, opacity: b}}>{e.der}</div></Tarjeta>; };
// palabra grande que luego se tacha a mano y deja paso a otra frase
const Tachado = ({e, t}) => { const p = pres(e, t, 0.4), an = e.ancho ?? 620;
  return <div style={{position: 'absolute', top: e.top ?? 250, width: 1080, textAlign: 'center', opacity: p, filter: 'drop-shadow(0 6px 26px rgba(0,0,0,.6))'}}>
    <div style={{fontFamily: SERIF, fontSize: e.px ?? 230, lineHeight: 1.1, color: '#fff', transform: `translateY(${(1 - p) * 60}px)`}}>{e.texto}</div>
    <Trazo t={t} a={e.tacha} d={0.3} w={an} h={60} g={13} camino={`M6 44 C${an * 0.3} 14 ${an * 0.6} 40 ${an - 8} 12`} estilo={{left: (1080 - an) / 2, top: (e.px ?? 230) * 0.52}} />
    <Mano t={t} a={e.nota_desde} d={0.45} px={100} estilo={{display: 'inline-block', marginTop: 6}}>{e.nota}</Mano></div>; };
// Nieve suave sobre su plano: copos lejanos detrás de ella, cercanos delante
const COPOS = {fondo: {n: 130, r: [3, 7], vel: [150, 260], op: 0.85}, cerca: {n: 26, r: [8, 17], vel: [300, 430], op: 0.6, borroso: 3}};
const Copos = ({e, t, capa}) => { const c = COPOS[capa], q = Math.min(interpolate(t, [e.desde, e.desde + 0.4], [0, 1], lim), interpolate(t, [e.hasta - 0.5, e.hasta], [1, 0], lim)), T = t - e.desde; if (q <= 0) return null;
  return <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: q, filter: c.borroso ? `blur(${c.borroso}px)` : undefined}}>
    {Array.from({length: c.n}, (_, i) => { const a = (k) => random(`copo${capa}${i}${k}`), y = (a('y') * 1980 + T * (c.vel[0] + a('v') * (c.vel[1] - c.vel[0]))) % 1980 - 30, x = a('x') * 1080 + Math.sin(T * (0.8 + a('f')) + a('p') * 6.28) * 26;
      return <circle key={i} cx={x} cy={y} r={c.r[0] + a('r') * (c.r[1] - c.r[0])} fill="#fff" opacity={c.op * (0.5 + 0.5 * a('o'))} />; })}</svg>; };

const CAPA = {detras: Detras, fichas: Fichas};
const FRENTE = {lista: Lista, buscador: Buscador, opciones: Opciones, validez: Validez, escrito: Escrito, papel: Papel, mitad: Mitad, pasos: Pasos, calendario: Calendario, comentario: Comentario, marca: Marca, etapas: Etapas, meses: Meses, meteo: Meteo, panel_papel: PanelPapel, panel_mitad: PanelMitad, ventanas: Ventanas, etiqueta: Etiqueta, captura: Captura, comentario_mano: ComentarioMano, duelo: Duelo, tachado: Tachado};
export const Berry = (props) => <Tema.Provider value={props.integraciones === 'cristal'}><Escena {...props} /></Tema.Provider>;
const Escena = ({color_propio, video, eventos: todos, grupos, cortes = [], serie, integraciones, subtitulos, subs_halo, acercar = []}) => {
  const eventos = integraciones === 'cristal' ? todos.map((e) => ({...e, tipo: {papel: 'panel_papel', mitad: 'panel_mitad'}[e.tipo] ?? e.tipo})) : todos;
  const Texto = subtitulos === 'poppins' ? SubsPoppins : Subs;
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
  const fondos = eventos.filter((e) => e.tipo === 'broll' && CON_RECORTE.includes(e.modo) && t >= e.desde && t < e.hasta);
  const chica = fondos.find((e) => e.modo === 'recorte'), q = chica ? entraSale(chica, t, 0.6, 0.4) : 0, T = tarjeta(q);
  const panel = fondos.find((e) => e.modo === 'fondo'), qp = panel ? entraSale(panel, t, 0.6, 0.4) : 0;
  const cielo = eventos.find((e) => e.tipo === 'cielo' && t >= e.desde && t < e.hasta);
  const llueve = eventos.find((e) => e.tipo === 'lluvia' && t >= e.desde && t < e.hasta);
  const nieva = eventos.find((e) => e.tipo === 'nieve' && t >= e.desde && t < e.hasta);
  const hay = (detras.length > 0 || n > 0 || fondos.length > 0 || llueve || cielo || nieva) && !foco;
  // en cada corte, encuadre un poco más cerca o más lejos: el salto parece hecho a propósito
  // con el color propio de la autora, la sombra de arriba solo aparece mientras hay un título que leer
  const sombra = !color_propio ? 1 : Math.max(0, ...eventos.filter((e) => CAPA[e.tipo]).map((e) => interpolate(t, [e.desde - 0.3, e.desde + 0.1, e.hasta - 0.1, e.hasta + 0.3], [0, 1, 1, 0], lim)));
  const cerca = !foco && cortes.filter((c) => t >= c - 0.001).length % 2 ? 1.06 : 1;
  // acercar: [{a, b, z}] = la cámara se acerca despacio a ella entre a y b, y se queda ahí
  const zoom = acercar.reduce((z, c) => z + (c.z - z) * interpolate(t, [c.a, c.b], [0, 1], {...lim, easing: vaiven}), 1);
  const aire = {position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: zoom > 1 ? '56% 47%' : '50% 44%', transform: `scale(${zoom > 1 ? zoom : cerca})`};
  return <AbsoluteFill style={{background: HUESO, overflow: 'hidden'}}>
    {(pa || mi) && eventos.map((e, i) => (e === pa || e === mi) ? React.createElement(FRENTE[e.tipo], {key: i, e, t}) : null)}
    <div style={{position: 'absolute', left: V.x, top: V.y, width: V.w, height: V.h, overflow: 'hidden', borderRadius: foco && !(mi && de === 1) ? 26 : 0, transform: `rotate(${pa ? -2 * k : -2 * (1 - de) * (mi ? 1 : 0)}deg)`, boxShadow: foco ? '0 26px 70px rgba(60,48,20,.35)' : 'none'}}>
      <div style={plano}>{!chica && <OffthreadVideo muted src={staticFile(video)} style={aire} />}
        {qp > 0 && <AbsoluteFill style={{backdropFilter: `blur(${qp * 9}px) brightness(${1 - 0.22 * qp})`}} />}
        {!foco && <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.28), rgba(0,0,0,0) 34%)', opacity: sombra}} />}
        {n > 0 && <AbsoluteFill style={{background: '#12170d', opacity: 0.74 * n}} />}
        {cielo && <Cielo e={cielo} t={t} />}
        {llueve && <><AbsoluteFill style={{background: 'linear-gradient(rgba(16,30,42,.62), rgba(16,30,42,.42))', opacity: fuerzaLluvia(llueve, t)}} /><Hilos e={llueve} t={t} capa="fondo" /></>}
        {nieva && <Copos e={nieva} t={t} capa="fondo" />}
        {!foco && fondos.map((e, i) => <BrollDetras key={`f${i}`} e={e} t={t} />)}
        {!foco && detras.map((e, i) => React.createElement(CAPA[e.tipo], {key: i, e, t}))}
        {hay && !chica && <Img src={staticFile(`rec/p${String(f).padStart(5, '0')}.webp`)} style={panel ? {...aire, filter: `drop-shadow(0 12px 34px rgba(0,0,0,${0.42 * qp}))`} : aire} />}
        {chica && <>
          <div style={{position: 'absolute', left: T.x, top: T.y, width: T.w, height: T.h, borderRadius: T.radio, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,.6)'}}>
            <div style={{position: 'absolute', left: T.vx - T.x, top: T.vy - T.y, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${T.esc})`}}><OffthreadVideo muted src={staticFile(video)} style={aire} /></div>
            <div style={{position: 'absolute', inset: 0, borderRadius: T.radio, boxShadow: FILO, opacity: q}} /></div>
          {hay && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: T.y + 90 * q, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: T.vx, top: T.vy, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${T.esc})`}}><Img src={staticFile(`rec/p${String(f).padStart(5, '0')}.webp`)} style={aire} /></div></div>}</>}
      </div></div>
    {eventos.map((e, i) => e.tipo === 'broll' && !CON_RECORTE.includes(e.modo) && t >= e.desde - 0.001 && t < e.hasta ? <BrollEncima key={`b${i}`} e={e} t={t} /> : null)}
    {cielo && <><AbsoluteFill style={{background: 'rgba(20,32,70,.2)', opacity: fuerzaCielo(cielo, t)}} /><AbsoluteFill style={{background: 'linear-gradient(rgba(190,206,255,.9), rgba(150,176,255,.35) 70%)', mixBlendMode: 'soft-light', opacity: 0.75 * fogonazo(cielo, t)}} /></>}
    {llueve && <><AbsoluteFill style={{background: 'rgba(24,42,56,.17)', opacity: fuerzaLluvia(llueve, t)}} /><Hilos e={llueve} t={t} capa="medio" /><Hilos e={llueve} t={t} capa="cerca" /></>}
    {nieva && <Copos e={nieva} t={t} capa="cerca" />}
    {eventos.map((e, i) => e.tipo === 'mapa' && t >= e.desde && t < e.hasta ? <Mapa key={`m${i}`} e={e} t={t} /> : null)}
    {eventos.map((e, i) => FRENTE[e.tipo] && e !== pa && e !== mi && t >= e.desde && t < e.hasta ? React.createElement(FRENTE[e.tipo], {key: i, e, t}) : null)}
    {serie && <div style={{position: 'absolute', top: serie.top ?? 1250, left: 70, fontFamily: SERIF, fontSize: 46, color: HUESO, textShadow: '0 2px 14px rgba(0,0,0,.7)', opacity: interpolate(t, [serie.hasta - 0.4, serie.hasta], [1, 0], lim)}}>{serie.texto}</div>}
    {pa && pa.nota && <Nota e={pa} t={t} />}
    {!eventos.some((e) => e.sin_subs && t >= e.desde && t < e.hasta) && <Texto t={t} grupos={grupos} halo={subs_halo != null && t >= subs_halo} y={mez(mez(1400, 1580, k), 872, mi ? de : 0)} oscuro={(k > 0.6 || !!mi)} />}
    {!color_propio && <Img src={staticFile(`grano${Math.floor(t * 30 + 0.001) % 4}.png`)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: 0.07, mixBlendMode: 'overlay'}} />}
  </AbsoluteFill>;
};
