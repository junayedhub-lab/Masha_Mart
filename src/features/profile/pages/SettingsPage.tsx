import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { supabase } from '../../../lib/supabase';
import { Settings, User, Mail, Save, Key } from 'lucide-react';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, session } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    password: '',
    confirm_password: ''
  });

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await (supabase as any).from('users').select('*').eq('id', user.id).single();
        if (data) {
          setFormData(prev => ({ ...prev, full_name: data.full_name || '', phone: data.phone || '' }));
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user?.id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setUpdating(true);
    
    try {
      // 1. Update Profile (public.users)
      const { error: profileError } = await (supabase as any).from('users').update({
        full_name: formData.full_name,
        phone: formData.phone,
        updated_at: new Date()
      }).eq('id', user.id);
      
      if (profileError) throw profileError;

      // 2. Update Password if provided
      if (formData.password) {
        if (formData.password !== formData.confirm_password) {
          throw new Error('Passwords do not match');
        }
        const { error: authError } = await supabase.auth.updateUser({ password: formData.password });
        if (authError) throw authError;
      }

      toast.success('Settings updated!');
      setFormData(prev => ({ ...prev, password: '', confirm_password: '' }));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner size={40} />;

  return (
    <div className="container py-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <Settings className="text-rose-600" /> Account Settings
      </h1>

      <section className="card p-6 md:p-8 space-y-8 bg-white shadow-sm border border-gray-100">
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><User size={18} /> Basic Profile</h3>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Email Address (Read-only)</label>
              <div className="input flex items-center gap-2 bg-gray-50/50 cursor-not-allowed opacity-70">
                <Mail size={16} /> {session?.user.email}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Full Name</label>
              <input required className="input" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} placeholder="Full Name" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">Phone</label>
              <input required className="input" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone Number" />
            </div>

            <div className="pt-8 border-t border-gray-100">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Key size={18} /> Change Password</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="password" placeholder="New Password" className="input" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                <input type="password" placeholder="Confirm Password" className="input" value={formData.confirm_password} onChange={e => setFormData({...formData, confirm_password: e.target.value})} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full mt-8" disabled={updating}>
              {updating ? <span className="spinner spinner-sm" /> : <><Save size={18} /> Save All Changes</>}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
