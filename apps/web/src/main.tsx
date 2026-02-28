import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 } },
});

const root = document.getElementById('root');

if (!root) {
  document.body.innerHTML = '<h1 style="color:red;padding:20px;">❌ Root element not found</h1>';
  throw new Error('Root element not found');
}

try {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </React.StrictMode>
  );
} catch (error) {
  console.error('Failed to render app:', error);
  root.innerHTML = `<div style="color:red;padding:20px;font-family:Arial;"><h1>❌ Render Error</h1><pre>${error}</pre></div>`;
}
