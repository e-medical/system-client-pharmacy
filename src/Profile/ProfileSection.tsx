import { useState } from "react";

export default function ProfileSection() {
    const [isOpen, setIsOpen] = useState(false);
    const [profile, setProfile] = useState({
        name: "W.Nethmi Perera",
        email: "maduka@gmail.com",
        photo: "https://wowdesigns.net/wp-content/uploads/2023/06/4.jpg",
    });

    const [formData, setFormData] = useState(profile);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, photo: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        setProfile(formData);
        setIsOpen(false);
    };

    return (
        <div>
            {/* Profile Display */}
            <div className="flex items-center justify-between border-b pb-10">
                <div className="flex items-center gap-4">
                    <img
                        src={profile.photo}
                        alt="Profile"
                        className="w-20 h-20 rounded-full object-cover"
                    />
                    <div>
                        <h2 className="text-lg font-semibold">{profile.name}</h2>
                        <p className="text-sm text-gray-500">{profile.email}</p>
                    </div>
                </div>
                <button
                    className="p-2 rounded-full"
                    onClick={() => setIsOpen(true)}
                >
                    <span className="material-symbols-outlined text-lg">edit</span>
                </button>
            </div>

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md relative shadow-lg">
                        <h1 className="text-lg mb-4">Edit Profile</h1>

                        {/* Image with Icon Overlay */}
                        <div className="flex flex-col items-center bg-gray-100 gap-4 mb-4 ">
                            <div className="relative w-25 h-25 m-1">
                                <img
                                    src={formData.photo}
                                    alt="Preview"
                                    className="w-24 h-24 rounded-full object-cover border-2 border-gray-500 border-solid shadow-lg"
                                />
                                <label
                                    htmlFor="profile-photo"
                                    className="absolute bottom-0 right-0 cursor-pointer"
                                    title="Change Photo"
                                >

                 <span className="material-symbols-outlined text-lg">
                        add_a_photo
                        </span>

                                    <input
                                        id="profile-photo"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Input Fields */}
                        <div className="space-y-3">
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                placeholder="Name"
                                className="w-full px-3 py-2 border rounded outline-none"
                            />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({ ...formData, email: e.target.value })
                                }
                                placeholder="Email"
                                className="w-full px-3 py-2 border rounded outline-none"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-2 mt-6">
                            <button
                                className="px-4 py-2 text-sm bg-gray-200 rounded hover:bg-gray-300"
                                onClick={() => setIsOpen(false)}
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
