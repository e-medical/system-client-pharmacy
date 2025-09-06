import DashboardHeader from "../components/DashboardHeader.tsx";
import PrescriptionOverviewTable from "../components/prescriptions/PrescriptionOverviewTable.tsx";


const ManagePrescriptions = () => {
  return (
      <div className="flex flex-col space-y-2">
        {/* Header */}
        <DashboardHeader title={"Manage Prescription"}
                         description={"Here’s what’s happening with you Inventory's  today."}/>
        <div className="p-1 m-1 border mt-[-20px]">
          <PrescriptionOverviewTable/>
        </div>
      </div>
  );
};

export default ManagePrescriptions;
