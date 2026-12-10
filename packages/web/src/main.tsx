import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider, keepPreviousData } from '@tanstack/react-query';
import { ErrorBoundary } from './components/ErrorBoundary';
import { App } from './App';
import './styles.css';
const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 300000,
      retry: 1,
      refetchOnWindowFocus: false,
      placeholderData: keepPreviousData,
    },
  },
});
const root = document.getElementById('root');
if (!root) throw new Error('Application root element was not found.');
createRoot(root).render(
  <ErrorBoundary>
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </ErrorBoundary>,
);
