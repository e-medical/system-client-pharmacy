import { useState } from "react";

type DrugsIssue = {
    patientName: string;
    doctor: string;
    prescriptionId: string;
    drugs: string[];
    brandName: string[];
    duration: string;
    issueQty: string;
    date: string;
    state: "New" | "Issued";
};

const mockData: DrugsIssue[] = [
    {
        patientName: "Arthur Miller",
        doctor: "Dr.Saman",
        prescriptionId: "RX123456",
        drugs: ["Lisinopril", "Aspirin"],
        brandName: ["LisiPharm", "Astrix"],
        duration: "30 days",
        issueQty: "40",
        date: "2025/06/15",
        state: "New",
    },
    {
        patientName: "Brenda Smith",
        doctor: "Dr.Priya",
        prescriptionId: "RX654321",
        drugs: ["Amoxicillin"],
        brandName: ["AmoxiMed"],
        duration: "10 days",
        issueQty: "20",
        date: "2025/06/12",
        state: "Issued",
    },
    {
        patientName: "Diana Prince",
        doctor: "Dr.Krishan",
        prescriptionId: "RX789456",
        drugs: ["Paracetamol", "Metformin", "Ibuprofen"],
        brandName: ["Panadol", "Glucophage", "Brufen"],
        duration: "60 days",
        issueQty: "100",
        date: "2025/05/01",
        state: "New",
    },
];

// ✅ Badge Color
const getSwitchColor = (state: "New" | "Issued") =>
    state === "New"
        ? "bg-yellow-200 text-yellow-800"
        : "bg-emerald-200 text-emerald-800";

export default function DrugIssuedOverViewPatient() {
    const [data, setData] = useState<DrugsIssue[]>(mockData);
    const [search, setSearch] = useState("");

    const filtered = data.filter((item) =>
        item.patientName.toLowerCase().includes(search.toLowerCase())
    );

    const handleToggle = (id: string) => {
        setData((prev) =>
            prev.map((item) =>
                item.prescriptionId !== id
                    ? item
                    : { ...item, state: item.state === "New" ? "Issued" : "New" }
            )
        );
    };

    return (
        <div className="p-4 bg-white border rounded-sm shadow-sm w-full overflow-hidden">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 mb-4">
                <h2 className="text-lg font-semibold">Drugs Issues Overview</h2>
                <div className="relative w-full md:w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            search
          </span>
                    <input
                        type="text"
                        placeholder="Search Patient..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border border-secondary/20 rounded-2xl pl-10 pr-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-[800px] w-full text-sm text-left">
                    <thead>
                    <tr className="bg-gray-50 border-b text-[13px] font-medium">
                        {[
                            "Patient",
                            "Doctor",
                            "Prescription ID",
                            "Drugs",
                            "Brands",
                            "Duration",
                            "Qty",
                            "Date",
                            "State",
                            "Actions",
                        ].map((h, i) => (
                            <th key={i} className="px-4 py-2 whitespace-nowrap">
                                {h}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {filtered.map((item) => (
                        <tr
                            key={item.prescriptionId}
                            className="border-b hover:bg-gray-50 text-[13px]"
                        >
                            <td className="px-4 py-2 whitespace-nowrap">
                                {item.patientName}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">{item.doctor}</td>
                            <td className="px-4 py-2 whitespace-nowrap">
                                {item.prescriptionId}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                                {item.drugs.length > 1
                                    ? `${item.drugs[0]}, +${item.drugs.length - 1} more`
                                    : item.drugs[0]}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                                {item.brandName.length > 1
                                    ? `${item.brandName[0]}, +${item.brandName.length - 1} more`
                                    : item.brandName[0]}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                                {item.duration}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                                {item.issueQty}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">{item.date}</td>
                            <td className="px-4 py-2 whitespace-nowrap">
                  <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getSwitchColor(
                          item.state
                      )}`}
                  >
                    {item.state}
                  </span>
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                                <div className="flex gap-3 items-center">
                    <span className="material-symbols-outlined text-[15px] text-gray-600 cursor-pointer hover:text-black">
                      visibility
                    </span>
                                    <span
                                        className={`material-symbols-outlined text-[15px] cursor-pointer transition-colors ${
                                            item.state === "Issued"
                                                ? "text-green-600 hover:text-green-700"
                                                : "text-gray-400 hover:text-green-600"
                                        }`}
                                        onClick={() => handleToggle(item.prescriptionId)}
                                    >
                      check
                    </span>
                                    <span className="material-symbols-outlined text-[15px] text-red-500 cursor-pointer hover:text-red-700">
                      delete
                    </span>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
