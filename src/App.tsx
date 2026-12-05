import { useHashRoute } from '@/lib/router';
import Landing from '@/pages/Landing';
import Docs from '@/pages/Docs';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Checkout from '@/pages/Checkout';

export default function App() {
  const path = useHashRoute();
  if (path.startsWith('/pay/')) return <Checkout id={decodeURIComponent(path.slice(5))} />;
  if (path === '/docs') return <Docs />;
  if (path === '/login') return <Login />;
  if (path === '/dashboard') return <Dashboard />;
  return <Landing />;
}
