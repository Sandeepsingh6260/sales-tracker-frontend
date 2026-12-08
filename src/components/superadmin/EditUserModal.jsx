import React, { useState } from 'react';

export default function EditUserModal({ user, onClose, onSave, darkMode }) {
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    password: '',
    status: user.status
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave(form);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className={`rounded-2xl shadow-xl w-full max-w-md p-6 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Edit User</h2>
        <form onSubmit={handleSubmit}>
          <input
            className={`w-full px-3 py-2 border rounded-lg mb-3 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            value={form.name}
            onChange={e => setForm({...form, name: e.target.value})}
            required
            placeholder="Full Name"
          />
          <input
            type="email"
            className={`w-full px-3 py-2 border rounded-lg mb-3 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            value={form.email}
            onChange={e => setForm({...form, email: e.target.value})}
            required
            placeholder="Email Address"
          />
          <input
            className={`w-full px-3 py-2 border rounded-lg mb-3 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            value={form.phone}
            onChange={e => setForm({...form, phone: e.target.value})}
            placeholder="Phone Number"
          />
          <input
            type="password"
            className={`w-full px-3 py-2 border rounded-lg mb-3 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}
            placeholder="New password (leave blank to keep unchanged)"
          />
          <select
            className={`w-full px-3 py-2 border rounded-lg mb-4 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            value={form.status}
            onChange={e => setForm({...form, status: e.target.value})}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}