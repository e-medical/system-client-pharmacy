import { useState } from "react";

export default function CompanyInfomation() {
    const [profile, setProfile] = useState({
        email: "emedihealth@gmail.com",
        name: "E-medi Health",
        phone: "0771234567",
        address: "Galle rd, Panadura",
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentField, setCurrentField] = useState("");
    const [tempValue, setTempValue] = useState("");
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [newPassword, setNewPassword] = useState("");

    const handleEditClick = (field) => {

        setCurrentField(field);
        setTempValue(profile[field]);
        setIsModalOpen(true);
    };

    const handleSave = () => {
        setProfile({ ...profile, [currentField]: tempValue });
        setIsModalOpen(false);
    };

    const handlePasswordSave = () => {
        console.log("New password:", newPassword); // Handle password update here
        setIsPasswordModalOpen(false);
        setNewPassword("");
    };

    const fieldLabels = {
        email: "Email",
        name: "Name",
        phone: "Phone Number",
        address: "Address",
    };

    return (
        <div>
            <div className="grid grid-cols-1 pb-10 sm:grid-cols-2 gap-4">
                {Object.entries(profile).map(([key, value]) => (
                    <div className="flex flex-col" key={key}>
                        <label className="text-sm font-medium mb-1">{fieldLabels[key]}</label>
                        <div className="flex items-center border rounded px-2">
                            <input
                                type="text"
                                className="w-full py-2 outline-none bg-transparent"
                                value={value}
                            />
                            {(
                                <button onClick={() => handleEditClick(key)}>
                                    <span className="material-symbols-outlined text-gray-500">edit</span>
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {/* Change Password Field */}
                <div className="flex flex-col">
                    <label className="text-sm font-medium mb-1">Password</label>
                    <div className="flex items-center border rounded px-2">
                        <input
                            type="password"
                            value="********"
                            className="w-full py-2 outline-none bg-transparent"
                            readOnly
                        />
                        <button onClick={() => setIsPasswordModalOpen(true)}>
                            <span className="material-symbols-outlined text-gray-500">edit</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                    <div className="bg-white rounded-lg p-6 w-full max-w-sm relative shadow-lg">
                        <h2 className="text-lg font-semibold mb-4">Edit {fieldLabels[currentField]}</h2>
                        <input
                            type={currentField === "birthday" ? "date" : "text"}
                            value={tempValue}
                            onChange={(e) => setTempValue(e.target.value)}
                            className="w-full border px-3 py-2 rounded outline-none mb-4"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                className="px-4 py-2 text-sm bg-gray-200 rounded hover:bg-gray-300"
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 text-sm bg-teal-500 text-white rounded hover:bg-teal-700"
                                onClick={handleSave}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
