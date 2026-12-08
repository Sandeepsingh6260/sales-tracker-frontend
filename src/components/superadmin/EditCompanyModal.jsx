import React, { useState } from 'react';

export default function EditCompanyModal({ company, onClose, onSave }) {
  const [form, setForm] = useState({
    name: company.name,
    subscriptionPlan: company.subscriptionPlan,
    status: company.status
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onSave(form);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl w-full max-w-md p-6 border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4">Edit Company</h2>
        <form onSubmit={handleSubmit}>
          <input className="w-full px-4 py-2 bg-gray-700 rounded-lg text-white mb-3" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          <select className="w-full px-4 py-2 bg-gray-700 rounded-lg text-white mb-3" value={form.subscriptionPlan} onChange={e => setForm({...form, subscriptionPlan: e.target.value})}>
            <option>TRIAL</option><option>BASIC</option><option>GROWTH</option><option>ENTERPRISE</option>
          </select>
          <select className="w-full px-4 py-2 bg-gray-700 rounded-lg text-white mb-4" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
            <option>ACTIVE</option><option>INACTIVE</option>
          </select>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-700 rounded-lg">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-purple-600 rounded-lg">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}