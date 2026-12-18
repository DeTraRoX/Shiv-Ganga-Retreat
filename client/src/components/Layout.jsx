import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = ({ hideFooter = false }) => (
  <>
    <Navbar />
    <main>
      <Outlet />
    </main>
    {!hideFooter && <Footer />}
  </>
);

export default Layout;
