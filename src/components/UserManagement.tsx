import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Plus, Trash2, Edit3, X, UserMinus, ToggleLeft, ToggleRight, Check, AlertCircle } from 'lucide-react';
import { User } from '../types';

interface UserManagementProps {
  currentUserEmail: string;
  users: User[];
  onUpdateUsers: (newUsers: User[]) => void;
}

export function UserManagement({ currentUserEmail, users, onUpdateUsers }: UserManagementProps) {
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'recruiter'>('recruiter');

  // Edit states
  const [editingEmail, setEditingEmail] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<'admin' | 'recruiter'>('recruiter');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!newUserName.trim() || !newUserEmail.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    const email = newUserEmail.trim().toLowerCase();
    try {
      if (users.some(u => u.email.toLowerCase() === email)) {
        throw new Error('User with this email already exists.');
      }

      const newUser: User = {
        name: newUserName.trim(),
        email: email,
        role: newUserRole,
        isActive: true
      };

      const updatedList = [...users, newUser];
      onUpdateUsers(updatedList);

      setSuccessMsg(`Successfully invited user ${newUser.name} (${newUser.email}) as a ${newUser.role}!`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserRole('recruiter');
      setIsAddingUser(false);
    } catch (err: any) {
      setError(err.message || 'Error registering new user');
    }
  };

  const handleToggleActive = (user: User) => {
    setError(null);
    setSuccessMsg(null);

    if (user.email.toLowerCase() === currentUserEmail.toLowerCase()) {
      setError('You cannot deactivate your own active admin account.');
      return;
    }

    try {
      const updatedList = users.map(u => {
        if (u.email.toLowerCase() === user.email.toLowerCase()) {
          return { ...u, isActive: !u.isActive };
        }
        return u;
      });

      onUpdateUsers(updatedList);
      setSuccessMsg(`Successfully updated status for ${user.email}!`);
    } catch (err: any) {
      setError(err.message || 'Error updating user status');
    }
  };

  const handleStartEdit = (user: User) => {
    setEditingEmail(user.email);
    setEditName(user.name);
    setEditRole(user.role);
    setError(null);
    setSuccessMsg(null);
  };

  const handleCancelEdit = () => {
    setEditingEmail(null);
  };

  const handleSaveEdit = (user: User) => {
    setError(null);
    setSuccessMsg(null);

    if (!editName.trim()) {
      setError('Name is a required field.');
      return;
    }

    try {
      const updatedList = users.map(u => {
        if (u.email.toLowerCase() === user.email.toLowerCase()) {
          return { ...u, name: editName.trim(), role: editRole };
        }
        return u;
      });

      onUpdateUsers(updatedList);
      setSuccessMsg(`Successfully updated profile for ${user.email}!`);
      setEditingEmail(null);
    } catch (err: any) {
      setError(err.message || 'Error saving edits');
    }
  };

  const handleDeleteUser = (user: User) => {
    setError(null);
    setSuccessMsg(null);

    if (user.email.toLowerCase() === currentUserEmail.toLowerCase()) {
      setError('You cannot delete your own admin account.');
      return;
    }

    if (!window.confirm(`Are you absolutely sure you want to permanently delete user ${user.name} (${user.email})?`)) {
      return;
    }

    try {
      const updatedList = users.filter(u => u.email.toLowerCase() !== user.email.toLowerCase());

      onUpdateUsers(updatedList);
      setSuccessMsg(`Successfully deleted user ${user.name}!`);
    } catch (err: any) {
      setError(err.message || 'Error deleting user');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6" id="user-management-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
            User Access Management
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Pre-register and authorize administrative team members and recruiters to grant them secure Google Login access.
          </p>
        </div>
        {!isAddingUser && (
          <button
            onClick={() => setIsAddingUser(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Register User
          </button>
        )}
      </div>

      {/* Notifications */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
          <div className="font-semibold">{error}</div>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
          <Check className="h-4 w-4 shrink-0 text-emerald-500" />
          <div className="font-semibold">{successMsg}</div>
        </div>
      )}

      {/* Register User Form */}
      {isAddingUser && (
        <form onSubmit={handleAddUser} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between border-b border-slate-200/50 pb-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">Register New Team Member</h3>
            <button
              type="button"
              onClick={() => setIsAddingUser(false)}
              className="p-1 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Full Name</label>
              <input
                type="text"
                required
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="e.g., Neha Sharma"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:border-indigo-500 transition-colors text-slate-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Google Email Address</label>
              <input
                type="email"
                required
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="e.g., neha@gmail.com"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:border-indigo-500 transition-colors text-slate-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">System Access Role</label>
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as 'admin' | 'recruiter')}
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:border-indigo-500 transition-colors text-slate-800"
              >
                <option value="recruiter">Recruiter (Scoped Tracker Access)</option>
                <option value="admin">Administrator (Full Dashboard Access)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2.5 justify-end pt-2">
            <button
              type="button"
              onClick={() => setIsAddingUser(false)}
              className="px-3.5 py-2 border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-colors shadow-sm cursor-pointer"
            >
              Authorize Account
            </button>
          </div>
        </form>
      )}

      {/* Users List Table */}
      {users.length === 0 ? (
        <div className="py-12 border-2 border-dashed border-slate-100 rounded-2xl text-center text-slate-400 text-xs font-bold">
          No system users found.
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100">
                <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">Authorized User</th>
                <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">Google Email</th>
                <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">Role</th>
                <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Status</th>
                <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((user) => {
                const isEditing = editingEmail === user.email;
                const isSelf = user.email.toLowerCase() === currentUserEmail.toLowerCase();

                return (
                  <tr key={user.email} className="hover:bg-slate-50/40 transition-colors">
                    {/* User info */}
                    <td className="px-5 py-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:border-indigo-500 text-slate-800"
                        />
                      ) : (
                        <div className="font-bold text-slate-800 flex items-center gap-2">
                          {user.name}
                          {isSelf && (
                            <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-[9px] font-bold uppercase">You</span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Email */}
                    <td className="px-5 py-4">
                      <span className="font-mono text-slate-600 font-semibold">{user.email}</span>
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      {isEditing ? (
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value as 'admin' | 'recruiter')}
                          className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-hidden focus:border-indigo-500 text-slate-800"
                        >
                          <option value="recruiter">Recruiter</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold ${
                          user.role === 'admin' 
                            ? 'bg-purple-50 text-purple-700' 
                            : 'bg-indigo-50 text-indigo-700'
                        }`}>
                          {user.role === 'admin' ? <ShieldCheck className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
                          {user.role === 'admin' ? 'Administrator' : 'Recruiter'}
                        </span>
                      )}
                    </td>

                    {/* Active Status */}
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleToggleActive(user)}
                        disabled={isSelf}
                        className={`flex items-center gap-1.5 font-bold transition-all ${
                          isSelf ? 'opacity-60 cursor-not-allowed text-emerald-600' : 'cursor-pointer hover:scale-[1.02]'
                        } ${user.isActive ? 'text-emerald-600' : 'text-slate-400'}`}
                        title={isSelf ? "You cannot deactivate yourself" : `Toggle status for ${user.email}`}
                      >
                        {user.isActive ? (
                          <>
                            <ToggleRight className="h-5 w-5 text-emerald-500" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-5 w-5 text-slate-300" />
                            <span>Inactive</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit(user)}
                              className="p-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                              title="Save Changes"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-1.5 bg-slate-100 text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                              title="Cancel"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleStartEdit(user)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Profile"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user)}
                              disabled={isSelf}
                              className={`p-1.5 rounded-lg transition-colors ${
                                isSelf 
                                  ? 'text-slate-300 cursor-not-allowed' 
                                  : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                              }`}
                              title={isSelf ? "Cannot delete yourself" : "Delete User"}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
