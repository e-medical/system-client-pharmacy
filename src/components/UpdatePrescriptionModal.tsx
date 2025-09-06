import { useEffect, useState } from "react";

interface DrugDetail {
    brandName: string;
    drugName: string;
    frequency: string;
    strength: string;
    dosage: string;
    duration: string;
    issueQty: number;
}

interface PrescriptionData {
    name: string;
    doctor: string;
    date: string;
    time: string;
    nic: string;
    age: string;
    email: string;
    contact: string;
    address: string;
    issuedBy: string;
    prescriptionId: string;
    channelNumber: string;
    channelFee: string;
    issueTime: string;
    drugs: DrugDetail[];
}

interface UpdatePrescriptionModalProps {
    open: boolean;
    onClose: () => void;
    data: PrescriptionData;
    onUpdate: (updatedData: PrescriptionData) => void;
}

export default function UpdatePrescriptionModal({ open, onClose, data, onUpdate }: UpdatePrescriptionModalProps) {
    const [drugsList, setDrugsList] = useState<DrugDetail[]>([]);
    const [showPrescriptionOverview, setShowPrescriptionOverview] = useState(false);
    const [showInvoiceOverview, setShowInvoiceOverview] = useState(false);

    useEffect(() => {
        if (data?.drugs) {
            setDrugsList(data.drugs);
        }
    }, [data]);

    const handleDrugChange = (index: number, field: keyof DrugDetail, value: string | number) => {
        const updated = [...drugsList];
        updated[index][field] = value as never;
        setDrugsList(updated);
    };

    const handleSubmit = () => {
        const updatedData: PrescriptionData = {
            ...data,
            drugs: drugsList,
        };
        onUpdate(updatedData);
        onClose();
    };

    if (!open || !data) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 px-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">Update Prescription</h2>
                    <button onClick={onClose}>
                        <span className="material-symbols-outlined text-2xl text-gray-500 hover:text-gray-800">close</span>
                    </button>
                </div>

                {/* Content */}
                <div className="px-6 py-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                        <ReadOnlyField label="Patient Name" value={data.name}/>
                        <ReadOnlyField label="Doctor Name" value={data.doctor} />
                        <ReadOnlyField label="NIC Number" value={data.nic} />
                        <ReadOnlyField label="Scheduled Date" value={data.date} />
                        <ReadOnlyField label="Scheduled Time" value={data.time} />
                        <ReadOnlyField label="Age" value={data.age} />
                        <ReadOnlyField label="Prescription ID" value={data.prescriptionId} />
                        <ReadOnlyField label="Channel Number" value={data.channelNumber} />
                        <ReadOnlyField label="Channel Fee" value={data.channelFee} />
                        <ReadOnlyField label="Issued By" value={data.issuedBy} />
                        <ReadOnlyField label="Issue Time" value={data.issueTime} />
                        <ReadOnlyField label="Email" value={data.email} />
                        <ReadOnlyField label="Contact" value={data.contact} />
                        <ReadOnlyField label="Address" value={data.address} />
                    </div>

                    {/* Prescription Overview */}
                    <DisclosureSection
                        title="Prescription Overview"
                        open={showPrescriptionOverview}
                        onToggle={() => setShowPrescriptionOverview(!showPrescriptionOverview)}
                        contentTitle="Prescription PDF/Image will be displayed here"
                        contentSubtitle="Click to view full prescription document"
                    />

                    {/* Drug Inputs */}
                    {drugsList.map((drug, index) => (
                        <div key={index} className="mb-6 border border-gray-200 rounded-md p-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                <TextInput label="Brand Name" value={drug.brandName} onChange={val => handleDrugChange(index, "brandName", val)} />
                                <TextInput label="Drug Name" value={drug.drugName} onChange={val => handleDrugChange(index, "drugName", val)} />
                                <TextInput label="Frequency" value={drug.frequency} onChange={val => handleDrugChange(index, "frequency", val)} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                <TextInput label="Strength (Ml/Mg)" value={drug.strength} onChange={val => handleDrugChange(index, "strength", val)} />
                                <TextInput label="Dosage (T/C/S)" value={drug.dosage} onChange={val => handleDrugChange(index, "dosage", val)} />
                                <TextInput label="Duration (D/W/M)" value={drug.duration} onChange={val => handleDrugChange(index, "duration", val)} />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <TextInput label="Issued Qty" type="number" value={drug.issueQty} onChange={val => handleDrugChange(index, "issueQty", val)} />
                            </div>
                        </div>
                    ))}

                    {/* Invoice Overview */}
                    <DisclosureSection
                        title="Invoice Overview"
                        open={showInvoiceOverview}
                        onToggle={() => setShowInvoiceOverview(!showInvoiceOverview)}
                        contentTitle="Invoice PDF/Image will be displayed here"
                        contentSubtitle="Click to view full invoice document"
                    />

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button onClick={onClose} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition">Cancel</button>
                        <button onClick={handleSubmit} className="px-6 py-2 bg-secondary text-white rounded-md transition">Update</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

const ReadOnlyField = ({ label, value }: { label: string; value: string }) => (
    <div>
        <label className="block text-sm text-black font-medium mb-1">{label}</label>
        <input
            type="text"
            value={value}
            readOnly
            className="w-full px-3 py-2 rounded-md border border-gray-300 bg-secondary/40 text-sm text-black font-semibold"
        />
    </div>
);

const TextInput = ({ label, value, onChange, type = "text" }: { label: string; value: string | number; onChange: (val: string | number) => void; type?: string }) => (
    <div>
        <label className="block text-sm text-black font-medium mb-1">{label}</label>
        <input
            type={type}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-semibold bg-white"
            value={value}
            onChange={e => onChange(type === "number" ? Number(e.target.value) : e.target.value)}
        />
    </div>
);

const DisclosureSection = ({ title, open, onToggle, contentTitle, contentSubtitle }: { title: string; open: boolean; onToggle: () => void; contentTitle: string; contentSubtitle: string }) => (
    <div className="mb-6">
        <button
            onClick={onToggle}
            className="flex items-center justify-between w-full text-left"
        >
            <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            <span
                className="material-symbols-outlined text-gray-400 transition-transform"
                style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
            >
                keyboard_arrow_down
            </span>
        </button>

        {open && (
            <div className="mt-4 p-4 bg-gray-50 rounded-md">
                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <p className="text-gray-500">{contentTitle}</p>
                    <p className="text-sm text-gray-400 mt-2">{contentSubtitle}</p>
                </div>
            </div>
        )}
    </div>
);
