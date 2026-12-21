import React from 'react';
import ReactDOM from 'react-dom/client';
import CompanyAdminApp from './apps/CompanyAdminApp';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <CompanyAdminApp />
  </React.StrictMode>,
);
