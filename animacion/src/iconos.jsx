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
  nube: <path d="M7 18.500a4.300 4.300 0 0 1-.4-8.600 5.800 5.800 0 0 1 11.200 1.300 3.700 3.700 0 0 1-.6 7.300z"/>,
  lluvia: <><path d="M7 14.500a4 4 0 0 1-.4-8 5.600 5.600 0 0 1 10.800 1.200 3.500 3.500 0 0 1-.5 6.800z"/><path d="M8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3"/></>,
  sol: <><circle cx="12" cy="12" r="4.200"/><path d="M12 2.800v2.400M12 18.800v2.400M2.800 12h2.400M18.800 12h2.400M5.500 5.500l1.700 1.700M16.800 16.800l1.700 1.700M18.500 5.500l-1.700 1.700M7.200 16.800l-1.700 1.700"/></>,
  scooter: <><circle cx="5.800" cy="17.500" r="2.500"/><circle cx="18.300" cy="17.500" r="2.500"/><path d="M8.300 17.500h5.200c.3-3 1.700-4.500 3.800-4.900L15 5.500h-2.600M4 13.500c1-1.500 3-2 5.500-1.700l4 .4M4.500 10.500h5.500"/></>,
  barco: <><path d="M3 15.500h18l-2.600 4.500H5.600zM11.500 15.500V3.500l6.500 9.500h-6.500M9.500 7.500L5.500 13h4"/></>,
  caddie: <><path d="M2.500 4h2.700l2.300 11h10.500l2.300-8H6"/><circle cx="9" cy="19" r="1.600"/><circle cx="16.500" cy="19" r="1.600"/></>,
  abeto: <><path d="M12 2.800l4.500 6h-2.300l4 5h-2.600l3.400 4.700H5l3.400-4.700H5.800l4-5H7.500zM12 18.500v3"/></>,
  etiqueta: <><path d="M3.500 11.500V4h7.500l9.500 9.500-7.500 7.500z"/><circle cx="7.800" cy="8.200" r="1.300"/></>,
};
export const Icono = ({nombre, px, color}) => (
  <svg width={px} height={px} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{color}}>{T[nombre]}</svg>
);
