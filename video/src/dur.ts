import React from 'react';
export const DurCtx = React.createContext(150);
export const useDur = () => React.useContext(DurCtx);
