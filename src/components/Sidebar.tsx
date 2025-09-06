import { NavLink, Link, useLocation } from 'react-router-dom';
import logo from '../../public/assets/logo.png';
import Tooltip from '@mui/material/Tooltip';

const routes = [
    { path: '/process/pharmacy/dashboard', icon: 'dashboard' },
    { path: '/process/pharmacy/ManageInventory', icon: 'pill' },
    { path: '/process/pharmacy/ManagePrescriptions', icon: 'prescriptions' },
    { path: '/process/pharmacy/DrugsIssue', icon: 'medical_services' },
    { path: '/process/pharmacy/ManageSuppliers', icon: 'delivery_truck_bolt' },
    { path: '/process/pharmacy/ManageDrugs', icon: 'medication' },
    { path: '/process/pharmacy/ManageBrands', icon: 'branding_watermark' },
    // { path: '/process/pharmacy/ManageInvoice', icon: 'receipt_long' },
    { path: '/process/pharmacy/settings', icon: 'manufacturing' },
];

const getDisplayName = (path: string) =>
    path
        .replace('/', '')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
        .replace(/^\w/, (c) => c.toUpperCase());

const Sidebar = () => {
    const location = useLocation();

    return (
        <div className="top-0 left-0 flex flex-col items-center h-screen bg-secondary text-white w-[40px] py-4 overflow-hidden">
            {/* Logo */}
            <div className="flex items-center justify-center h-12 mb-3 mt-[-15px]">
                <Link to="/process/pharmacy/dashboard"
                      className="focus:outline-none focus:ring-4 focus:ring-gray-500 focus:ring-opacity-50 focus:rounded-[2px]">
                    <img src={logo} alt="Logo" className="w-6 h-6 cursor-pointer hover:opacity-80" />
                </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex flex-col space-y-6 text-lg">
                {routes.map(({ path, icon }) => {
                    const isActive = location.pathname === path;

                    return (
                        <Tooltip key={path} title={getDisplayName(path)} placement="right" arrow>
                            <NavLink
                                to={path}
                                className={
                                    isActive
                                        ? "bg-white/10 shadow-md p-1 rounded-sm w-full h-full flex justify-center items-center transition-all duration-300"
                                        : "p-1 w-full h-6 rounded-sm flex justify-center items-center hover:bg-white/5 transition-all duration-300"
                                }
                            >
                                <span className="material-symbols-outlined text-[20px]">{icon}</span>
                            </NavLink>
                        </Tooltip>
                    );
                })}
            </div>
        </div>
    );
};

export default Sidebar;
