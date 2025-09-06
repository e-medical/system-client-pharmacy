import DashboardHeader from "../components/DashboardHeader.tsx";
import InvoiceOverview from "../components/invoice/InvoiceOverview.tsx";

const ManageInvoice = () => {
    return (
        <div className="flex flex-col space-y-2">
            {/* Header */}
            <DashboardHeader title={"Manage Invoice"}
                             description={"Here’s what’s happening with you Inventory's  today."}/>

            <div className="p-1 mt-[-20px]">
                <InvoiceOverview/>
            </div>
        </div>
    );
};

export default ManageInvoice;
