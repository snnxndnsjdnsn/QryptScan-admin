import React from 'react';
import ReactDOM from 'react-dom/client';
import SuperAdminApp from './apps/SuperAdminApp';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SuperAdminApp />
  </React.StrictMode>,
);
