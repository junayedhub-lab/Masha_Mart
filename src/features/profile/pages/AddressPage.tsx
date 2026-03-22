import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../store/authStore';
import type { Address } from '../../../types';
import { MapPin, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

import { appConfig } from '../../../config/appConfig';

export default function AddressPage() {
  const { user } = useAuthStore();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [shippingConfig, setShippingConfig] = useState<any>(appConfig.shipping);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    street: '',
    upazila: '',
    district: '',
    is_default: false
  });

  useEffect(() => {
    async function load() {
      try {
        // Fetch dynamic shipping config
        const { data: configData } = await supabase.from('app_config').select('value').eq('key', 'shipping_config').single();
        if (configData) {
          setShippingConfig(configData.value);
          setFormData(prev => ({ ...prev, district: configData.value.zones[0]?.name || '' }));
        }

        if (!user) return;
        const { data, error } = await (supabase as any)
          .from('addresses')
          .select('*')
          .eq('user_id', user.id)
          .order('is_default', { ascending: false });
        
        if (!error) setAddresses(data);
      } catch (err) {
        console.error('Failed to load addresses:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user?.id]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // If setting a new default, unset existing defaults locally/remotely properly is tricky,
    // usually best via a separate process or let DB handle if unique.

    const { data, error } = await (supabase as any).from('addresses').insert({
      ...formData,
      user_id: user.id
    }).select().single();

    if (error) {
      toast.error('Failed to add address: ' + error.message);
    } else {
      setAddresses([data, ...addresses]);
      setShowForm(false);
      setFormData({ full_name: '', phone: '', street: '', upazila: '', district: '', is_default: false });
      toast.success('Address added!');
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await (supabase as any).from('addresses').delete().eq('id', id);
    if (!error) {
      setAddresses(addresses.filter(a => a.id !== id));
      toast.success('Deleted');
    }
  };

  if (loading) return <LoadingSpinner size={40} />;

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <MapPin className="text-rose-600" /> Saved Addresses
        </h1>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary btn-sm">
          {showForm ? 'Cancel' : <><Plus size={16} /> Add New</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="card p-6 mb-8 max-w-xl shadow-md border-rose-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Full Name" className="input" value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
            <input required placeholder="Phone" className="input" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
            <input required placeholder="Street / Road" className="input md:col-span-2" value={formData.street} onChange={e => setFormData({ ...formData, street: e.target.value })} />
            <input placeholder="Upazila" className="input" value={formData.upazila} onChange={e => setFormData({ ...formData, upazila: e.target.value })} />
            <select className="input" value={formData.district} onChange={e => setFormData({ ...formData, district: e.target.value })}>
              {shippingConfig.zones.map((z: any) => <option key={z.name} value={z.name}>{z.name}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 mt-4 cursor-pointer">
            <input type="checkbox" checked={formData.is_default} onChange={e => setFormData({ ...formData, is_default: e.target.checked })} />
            <span className="text-sm">Set as default address</span>
          </label>
          <button type="submit" className="btn btn-primary btn-full mt-6">Save Address</button>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed text-gray-400">
          No addresses saved yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map(addr => (
            <div key={addr.id} className={`card p-5 relative ${addr.is_default ? 'border-rose-300 bg-rose-50/10' : ''}`}>
              {addr.is_default && <span className="absolute top-4 right-4 text-rose-600 flex items-center gap-1 text-[10px] font-bold uppercase"><CheckCircle2 size={12} /> Default</span>}
              <div className="font-bold text-gray-800">{addr.full_name}</div>
              <div className="text-sm text-gray-500 mb-2">{addr.phone}</div>
              <p className="text-sm text-gray-600 leading-relaxed">{addr.street}, {addr.upazila}, {addr.district}</p>

              <div className="flex justify-end mt-4">
                <button onClick={() => handleDelete(addr.id)} className="text-gray-400 hover:text-red-500 p-2 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
