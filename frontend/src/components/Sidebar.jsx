import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, HardHat, Wrench, Calendar, PlusCircle, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
    const location = useLocation();
    const { user } = useAuth();

    let links = [];

    if (user?.role === 'ADMIN') {
        links = [
            { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
            { path: '/admin/providers', label: 'Service Providers', icon: <HardHat size={20} /> },
            { path: '/admin/customers', label: 'Customers', icon: <Users size={20} /> },
            { path: '/admin/services', label: 'Services', icon: <Wrench size={20} /> },
        ];
    } else if (user?.role === 'CUSTOMER') {
        links = [
            { path: '/customer', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
            { path: '/customer/book', label: 'Book Service', icon: <PlusCircle size={20} /> },
            // { path: '/customer/bookings', label: 'My Bookings', icon: <Calendar size={20} /> }, // Can extend later
        ];
    } else if (user?.role === 'SERVICE_PROVIDER') {
        links = [
            { path: '/provider', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
            { path: '/provider/bookings', label: 'Bookings', icon: <Calendar size={20} /> },
            { path: '/provider/reviews', label: 'Reviews', icon: <MessageSquare size={20} /> },
        ];
    }

    return (
        <aside className="sidebar glass-panel">
            <nav>
                {links.map((link) => (
                    <Link
                        key={link.path}
                        to={link.path}
                        className={`sidebar-link ${location.pathname === link.path ? 'active' : ''}`}
                    >
                        {link.icon}
                        <span>{link.label}</span>
                    </Link>
                ))}
            </nav>
        </aside>
    );
};

export default Sidebar;
