import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import NotificationCenter from '../components/NotificationCenter.jsx';
import Footer from '../components/Footer.jsx';
import SaveToast from '../components/SaveToast.jsx';

export default function AppLayout() {
  return (
    <div className="app-layout">
      <Navbar notificationCenter={<NotificationCenter />} />
      <main className="app-content"><Outlet /></main>
      <Footer />
      <SaveToast />
    </div>
  );
}
