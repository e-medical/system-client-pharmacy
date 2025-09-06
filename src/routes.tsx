import { Routes, Route, Navigate, HashRouter} from "react-router-dom";
import { AuthGuard } from "./guard/AuthGuard";
import FrontdeskDashboard from "./layout/FrontdeskDashboard";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import ManageInventory from "./pages/ManageInventory";
import ManagePrescriptions from "./pages/ManagePrescriptions";
import DrugsIssue from "./pages/DrugsIssue";
import ManageSuppliers from "./pages/ManageSuppliers";
import ManageInvoice from "./pages/ManageInvoice";
import ManageBrands from "./pages/ManageDrugBrands.tsx";
import ManageDrugs from "./pages/ManageDrugs.tsx";
import Verification from "./pages/Verification.tsx";

// Call the interceptor setup once

export default function AppRoutes() {
    return (
        <HashRouter>
            <Routes>
                 Redirect root to verification page
                <Route path="/" element={<Navigate to="/process/security/verification" replace />} />

                {/* Verification page */}
                <Route path="/process/security/verification" element={<Verification />} />

                 Protected routes under Front deskDashboard
                <Route path="/process/pharmacy" element={<AuthGuard element={<FrontdeskDashboard />} />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<AuthGuard element={<Dashboard />} />} />
                    <Route path="ManageInventory" element={<AuthGuard element={<ManageInventory />} />} />
                    <Route path="ManagePrescriptions" element={<AuthGuard element={<ManagePrescriptions />} />} />
                    <Route path="DrugsIssue" element={<AuthGuard element={<DrugsIssue />} />} />
                    <Route path="ManageSuppliers" element={<AuthGuard element={<ManageSuppliers />} />} />
                    <Route path="ManageDrugs" element={<AuthGuard element={<ManageDrugs />} />} />
                    <Route path="ManageBrands" element={<AuthGuard element={<ManageBrands />} />} />
                    <Route path="ManageInvoice" element={<AuthGuard element={<ManageInvoice />} />} />
                    <Route path="settings" element={<AuthGuard element={<Settings />} />} />
                </Route>
            </Routes>
        </HashRouter>
    );
}