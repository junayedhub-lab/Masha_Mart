import { useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Search, Package, MapPin, Truck, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../../../lib/utils';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'processing': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
    case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return toast.error('Please enter an order ID');

    setLoading(true);
    setOrderData(null);

    try {
      // 1. Fetch order securely via RPC to bypass RLS for tracking
      const { data: order, error } = await supabase.rpc('track_order', {
        p_order_number: orderId.trim()
      });

      if (error || !order) {
        toast.error('Order not found. Check the ID and try again.');
        return;
      }

      setOrderData(order);
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const timelineSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

  return (
    <div className="bg-slate-50 min-h-screen py-10 pd-bottom">
      <div className="container max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search size={32} />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-4">Track Your Order</h1>
          <p className="text-slate-600 text-lg">Enter your Order ID below to get real-time updates on your delivery.</p>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl shadow-slate-200/50 mb-8 max-w-xl mx-auto">
          <form onSubmit={handleTrack} className="flex gap-4 flex-col sm:flex-row">
            <input
              type="text"
              placeholder="e.g. ORD-12345678"
              className="input flex-1"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value.toUpperCase())}
            />
            <button
              type="submit"
              disabled={loading}
              className="btn bg-indigo-600 text-white font-bold hover:bg-indigo-700 px-8 disabled:opacity-50"
            >
              {loading ? 'Tracking...' : 'Track Now'}
            </button>
          </form>
        </div>

        {orderData && (
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden">
            <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Package className="text-indigo-500" />
                  Order #{orderData.order_number}
                </h3>
                <p className="text-slate-500 text-sm mt-1">Placed on {formatDate(orderData.created_at)}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusColor(orderData.status)}`}>
                {orderData.status}
              </span>
            </div>

            <div className="p-6 md:p-8 bg-slate-50/50">
              {orderData.status === 'cancelled' ? (
                <div className="text-center py-10 bg-red-50 text-red-600 rounded-2xl border border-red-100">
                  <h3 className="text-lg font-bold">This order has been cancelled.</h3>
                  <p className="text-sm mt-2">If you have questions, please contact our support.</p>
                </div>
              ) : (
                <div className="relative pl-6 sm:pl-10">
                  <div className="absolute left-10 top-2 bottom-6 w-1 rounded bg-slate-200 translate-x-[9px]" />

                  <div className="space-y-12">
                    {timelineSteps.map((step, idx) => {
                      const currentStepIndex = timelineSteps.indexOf(orderData.status);
                      const isCompleted = currentStepIndex >= idx;
                      const isCurrent = currentStepIndex === idx;

                      const Icon = step === 'delivered' ? CheckCircle
                        : step === 'shipped' ? Truck
                          : step === 'processing' ? Package
                            : Clock;

                      const historyEntry = orderData.status_history?.find((h: any) => h.status === step);
                      const completedAt = historyEntry ? formatDate(historyEntry.created_at) : (idx === 0 ? formatDate(orderData.created_at) : null);

                      return (
                        <div key={step} className="relative z-10 flex gap-6">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-4 border-white ${isCompleted ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 text-slate-400'}`}>
                            {isCurrent ? <span className="absolute -inset-2 rounded-full border border-indigo-200 animate-ping opacity-75" /> : null}
                            <Icon size={18} />
                          </div>
                          <div>
                            <h4 className={`text-lg font-bold uppercase tracking-wider ${isCompleted ? 'text-indigo-900' : 'text-slate-400'}`}>
                              {step}
                            </h4>
                            {isCompleted && completedAt ? (
                              <p className="text-sm text-slate-500 font-medium">{completedAt}</p>
                            ) : (
                              <p className="text-sm text-slate-400 mt-1">Pending...</p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-100 flex flex-col md:flex-row gap-6 justify-between bg-white text-sm">
              <div className="flex gap-3 items-center text-slate-600">
                <div className="p-3 bg-slate-100 rounded-xl text-slate-500">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Delivering To:</p>
                  <p>{Array.isArray(orderData.address) ? orderData.address[0]?.district : orderData.address?.district || 'Your Address'}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-bold text-slate-800 mb-1">Total Amount</p>
                <p className="text-2xl font-black text-indigo-600">৳{orderData.total_amount}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
