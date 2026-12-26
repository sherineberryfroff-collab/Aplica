import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Berry} from './Berry.jsx';
import {Reel} from './Reel.jsx';
import {Vlog} from './Vlog.jsx';
const Hacer = ({id, component}) => (
  <Composition id={id} component={component} width={1080} height={1920} fps={30} durationInFrames={300}
    defaultProps={{duracion: 10, eventos: [], planos: [], capitulos: [], grupos: [], cortes: []}}
    calculateMetadata={({props}) => ({fps: props.fps || 30, durationInFrames: Math.round(props.duracion * (props.fps || 30))})} />
);
registerRoot(() => <><Hacer id="Reel" component={Reel} /><Hacer id="Berry" component={Berry} /><Hacer id="Vlog" component={Vlog} /></>);
