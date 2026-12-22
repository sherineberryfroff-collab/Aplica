import React from 'react';
// Iconos propios, dibujados a línea (24x24)
const T = {
  visa: <><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 5.4-1.6 6 0M14 10h4M14 13.5h4"/></>,
  pasaporte: <><rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="10" r="3.6"/><path d="M8.4 10h7.2M12 6.4c-2 2.2-2 5 0 7.2 2-2.2 2-5 0-7.2M9 17.5h6"/></>,
  moneda: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6.2"/><path d="M12 8.6v6.8M9.8 10.4h3.2a1.4 1.4 0 0 1 0 2.8h-2"/></>,
  calendario: <><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8.5 15l2.4 2.4 4.6-4.8"/></>,
  formulario: <><rect x="5" y="3" width="14" height="18.5" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/></>,
  wifi: <><path d="M2.5 9.5c5.4-5 13.6-5 19 0M5.8 13c3.5-3.2 8.9-3.2 12.4 0M9 16.3c1.7-1.6 4.3-1.6 6 0"/><circle cx="12" cy="19.4" r=".9" fill="currentColor"/></>,
  esim: <><path d="M6 3h8l5 5v13H6z"/><rect x="9" y="11.5" width="7" height="6.5" rx="1"/><path d="M12.5 11.5V18M9 14.7h7"/></>,
  coche: <><path d="M4 16.5v-4l2-5.5h12l2 5.5v4zM4 12.5h16"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/></>,
  escudo: <><path d="M12 2.8l8 3v5.7c0 4.8-3.4 8-8 9.8-4.6-1.8-8-5-8-9.8V5.800z"/><path d="M8.300 12l2.600 2.600 4.900-5.200"/></>,
  avion: <path d="M21.500 3.200c-1-1-2.600-.6-3.600.4L14.500 7 5 4.500 3.500 6l7.600 4.400-3.600 3.700-2.900-.4L3.300 15l3.700 2 2 3.700 1.300-1.300-.4-2.900 3.700-3.600L18 20.500l1.500-1.500L17 9.500l3.400-3.400c1-1 1.500-2 1.100-2.900z"/>,
  bocadillo: <><path d="M4 4.500h16v11.500h-8l-4.500 4v-4H4z"/><path d="M8 9h8M8 12h5"/></>,
  etiqueta: <><path d="M3.500 11.500V4h7.500l9.500 9.500-7.500 7.500z"/><circle cx="7.800" cy="8.200" r="1.300"/></>,
};
export const Icono = ({nombre, px, color}) => (
  <svg width={px} height={px} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{color}}>{T[nombre]}</svg>
);
