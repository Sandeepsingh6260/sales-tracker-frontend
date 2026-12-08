import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { 
  User, X, AlertCircle, Target, Briefcase, 
  DollarSign, TrendingUp, FileText, Users
} from 'lucide-react';

export default function UserFormModal({ user, onClose, onSuccess }) {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [allRoles, setAllRoles] = useState([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEditMode = !!user;

  // Initialize roles and all permissions
  useEffect(() => {
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInitialData = async () => {
    try {
      const [rolesRes, permsRes] = await Promise.all([
        companyAPI.getRoles().catch(() => ({ data: [] })),
        companyAPI.getAllPermissions().catch(() => ({ data: [] }))
      ]);

      const roles = rolesRes.data || [];
      const perms = (permsRes.data || []).filter(p => {
        const c = p.code || p.permissionCode || '';
        return c !== 'AUDIT_VIEW';
      });
      setAllRoles(roles);
      setAllPermissions(perms);

      if (user) {
        setFormData({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          password: ''
        });
        if (user.roles) {
          const userRoleNames = Array.isArray(user.roles) ? user.roles : [];
          const matchedIds = roles
            .filter(r => userRoleNames.includes(r.roleName) || userRoleNames.some(ur => ur.id === r.id || ur === r.roleName))
            .map(r => r.id);
          setSelectedRoleIds(matchedIds);
        }
        if (user.permissions) {
          const userPermCodes = Array.isArray(user.permissions) ? user.permissions : [];
          const matchedPermIds = perms
            .filter(p => {
              const code = p.code || p.permissionCode || '';
              return userPermCodes.includes(code) || userPermCodes.some(up => (typeof up === 'object' ? up.id === p.id : up === code));
            })
            .map(p => p.id);
          setSelectedPermissionIds(matchedPermIds);
        }
      } else if (roles.length > 0) {
        const defaultRole = roles.find(r => r.roleName === 'SALES_EXECUTIVE') || roles[0];
        if (defaultRole) {
          setSelectedRoleIds([defaultRole.id]);
          // Fetch default permissions for this role
          try {
            const rolePermsRes = await companyAPI.getPermissionsForRoles([defaultRole.id]);
            const rolePerms = rolePermsRes.data || [];
            setSelectedPermissionIds(rolePerms.map(p => p.id));
          } catch (e) {
            console.error(e);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load initial roles & permissions', err);
    }
  };

  const handleRoleToggle = async (roleId) => {
    let nextRoleIds;
    if (selectedRoleIds.includes(roleId)) {
      if (selectedRoleIds.length === 1) {
        toast.error('At least one role is required');
        return;
      }
      nextRoleIds = selectedRoleIds.filter(id => id !== roleId);
    } else {
      nextRoleIds = [...selectedRoleIds, roleId];
    }
    setSelectedRoleIds(nextRoleIds);

    // If adding a role in create mode, auto-merge permissions
    if (!isEditMode && nextRoleIds.length > 0) {
      try {
        const res = await companyAPI.getPermissionsForRoles(nextRoleIds);
        const rolePerms = res.data || [];
        const combined = Array.from(new Set([...selectedPermissionIds, ...rolePerms.map(p => p.id)]));
        setSelectedPermissionIds(combined);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handlePermissionToggle = (permId) => {
    if (selectedPermissionIds.includes(permId)) {
      setSelectedPermissionIds(selectedPermissionIds.filter(id => id !== permId));
    } else {
      setSelectedPermissionIds([...selectedPermissionIds, permId]);
    }
  };

  const handleToggleCategory = (permList) => {
    const permIds = permList.map(p => p.id);
    const allSelected = permIds.every(id => selectedPermissionIds.includes(id));
    if (allSelected) {
      setSelectedPermissionIds(selectedPermissionIds.filter(id => !permIds.includes(id)));
    } else {
      setSelectedPermissionIds(Array.from(new Set([...selectedPermissionIds, ...permIds])));
    }
  };

  const handleSelectAll = () => {
    if (selectedPermissionIds.length === allPermissions.length) {
      setSelectedPermissionIds([]);
    } else {
      setSelectedPermissionIds(allPermissions.map(p => p.id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Member name is required');
      return;
    }
    if (!formData.email.trim()) {
      setError('Valid work email is required');
      return;
    }
    if (!isEditMode && !formData.password.trim()) {
      setError('Initial password is required');
      return;
    }
    if (selectedRoleIds.length === 0) {
      setError('Please select at least one base role');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        roleIds: selectedRoleIds,
        permissionIds: selectedPermissionIds
      };
      if (formData.password && formData.password.trim()) {
        payload.password = formData.password.trim();
      }

      if (isEditMode) {
        await companyAPI.updateUser(user.id, payload);
        toast.success('Team member profile and permissions updated');
      } else {
        await companyAPI.createUser(payload);
        toast.success('New team member added with assigned permissions!');
      }
      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Operation failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Group permissions into structured modules
  const categories = [
    {
      title: 'Prospects & Leads',
      icon: Target,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/20',
      prefix: 'LEAD_'
    },
    {
      title: 'CRM Pipeline & Deals',
      icon: Briefcase,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/20',
      prefix: 'DEAL_'
    },
    {
      title: 'Billing & Gateway Sales',
      icon: DollarSign,
      color: 'text-teal-400',
      bgColor: 'bg-teal-500/10',
      borderColor: 'border-teal-500/20',
      prefix: 'SALE_'
    },
    {
      title: 'Quota & Targets',
      icon: TrendingUp,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
      prefix: 'TARGET_'
    },
    {
      title: 'Reports & Intelligence',
      icon: FileText,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/20',
      prefix: 'REPORT_'
    },
    {
      title: 'Team Directory & Users',
      icon: Users,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      prefix: 'USER_'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-[#0F172A] border border-white/10 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto animate-slide-up flex flex-col">
        {/* Header */}
        <div className="bg-[#090D16] border-b border-white/10 px-6 py-4 flex justify-between items-center sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {isEditMode ? 'Edit Member Permissions & Profile' : 'Onboard New Company Member'}
              </h2>
              <p className="text-xs text-slate-400">Company Admin granular Role & Permission assignment</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Member Credentials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1E293B] border border-white/10 text-white text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                placeholder="e.g. Rahul Verma"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Work Email *
              </label>
              <input
                type="email"
                required
                disabled={isEditMode}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1E293B] border border-white/10 text-white text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition disabled:opacity-50"
                placeholder="rahul.verma@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Contact Phone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1E293B] border border-white/10 text-white text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                placeholder="+91 98765 43210"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                {isEditMode ? 'Change Password (Optional)' : 'Account Password *'}
              </label>
              <input
                type="password"
                required={!isEditMode}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1E293B] border border-white/10 text-white text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                placeholder={isEditMode ? 'Leave blank to retain password' : 'Min 6 characters'}
              />
            </div>
          </div>

          {/* Base Role Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">
              Base Operational Role *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {allRoles.map(role => {
                const isSelected = selectedRoleIds.includes(role.id);
                return (
                  <div
                    key={role.id}
                    onClick={() => handleRoleToggle(role.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition select-none ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-sm'
                        : 'bg-[#1E293B] border-white/10 text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">{role.roleName.replace(/_/g, ' ')}</div>
                    <div className={`text-[10px] mt-1 font-medium ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {isSelected ? '✓ Role Assigned' : '+ Select Role'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Granular Permission Gating Matrix */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span>Granular Member Permissions</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                    {selectedPermissionIds.length} / {allPermissions.length} Active
                  </span>
                </label>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Checked permissions directly determine what modules and data this member can view or modify.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSelectAll}
                className="text-xs font-medium text-emerald-400 hover:underline px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20"
              >
                {selectedPermissionIds.length === allPermissions.length ? 'Clear All' : 'Grant All'}
              </button>
            </div>

            {/* Categorized Permissions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {categories.map(cat => {
                const Icon = cat.icon;
                const catPerms = allPermissions.filter(p => {
                  const code = p.code || p.permissionCode || '';
                  return code.startsWith(cat.prefix);
                });
                if (catPerms.length === 0) return null;

                const allCatSelected = catPerms.every(p => selectedPermissionIds.includes(p.id));

                return (
                  <div key={cat.title} className={`p-3.5 rounded-xl border ${cat.borderColor} ${cat.bgColor} space-y-2.5`}>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${cat.color}`} />
                        <span className="text-xs font-bold text-white">{cat.title}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleCategory(catPerms)}
                        className="text-[10px] font-medium text-slate-400 hover:text-white transition flex items-center gap-1"
                      >
                        {allCatSelected ? 'Clear' : 'Check All'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {catPerms.map(perm => {
                        const isChecked = selectedPermissionIds.includes(perm.id);
                        const code = perm.code || perm.permissionCode || '';
                        const label = code
                          .replace(cat.prefix, '')
                          .replace(/_/g, ' ');

                        return (
                          <label
                            key={perm.id}
                            className={`flex items-center gap-2 p-1.5 rounded-lg cursor-pointer transition select-none ${
                              isChecked ? 'bg-white/10 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handlePermissionToggle(perm.id)}
                              className="rounded bg-slate-900 border-white/20 text-emerald-500 focus:ring-0 cursor-pointer"
                            />
                            <span className="text-[11px] truncate capitalize">
                              {label.toLowerCase()}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 text-xs font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="salestracker-btn-primary px-5 py-2 text-xs font-semibold transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? 'Saving Member...' : isEditMode ? 'Update Member Permissions' : 'Onboard Team Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}