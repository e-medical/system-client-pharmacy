import DashboardHeader from "../components/DashboardHeader.tsx";
import DrugsIssuesOverview from "../components/drugIssue/DrugsIssuesOverview.tsx";


const DrugsIssue = () => {
  return (
      <div className="flex flex-col space-y-2">
          {/* Header */}
          <DashboardHeader title={"Drugs Issue’s"}
                           description={"Here’s what’s happening with you Inventory's  today."}/>

          <div className="p-1 mt-[-20px]">
              <DrugsIssuesOverview/>
          </div>
      </div>

  );
};

export default DrugsIssue;
