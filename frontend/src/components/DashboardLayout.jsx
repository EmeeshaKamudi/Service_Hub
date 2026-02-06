import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from './Sidebar';
import './Dashboard.css';
import './Sidebar.css';

const DashboardLayout = ({ children, title, showSidebar = false }) => {
    return (
        <div className="layout">
            <Navbar />
            {showSidebar && <Sidebar />}
            <main className={`container dashboard-container ${showSidebar ? 'with-sidebar' : ''}`}>
                <header className="dashboard-header">
                    <h2>{title}</h2>
                </header>
                <div className="dashboard-content">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
