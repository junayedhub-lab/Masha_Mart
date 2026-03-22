import { Truck, Clock, MapPin, Package } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

export default function ShippingPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: config } = await supabase.from('app_config').select('value').eq('key', 'page_shipping').single();
      if (config) setData(config.value);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="bg-slate-50 min-h-screen py-10 pd-bottom">
      <div className="container max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Truck size={32} />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-4">{data.title}</h1>
          <p className="text-slate-600 text-lg">{data.subtitle}</p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-12 space-y-12">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="mt-1 bg-rose-50 p-3 rounded-2xl h-fit text-rose-500">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Inside Dhaka</h3>
                <p className="text-slate-600 leading-relaxed mb-2">Standard Delivery: {data.inside_dhaka?.time}</p>
                <div className="inline-block bg-slate-100 px-3 py-1 rounded-lg text-sm font-bold text-slate-700">Delivery Charge: {data.inside_dhaka?.charge}</div>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="mt-1 bg-rose-50 p-3 rounded-2xl h-fit text-rose-500">
                <Package size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Outside Dhaka</h3>
                <p className="text-slate-600 leading-relaxed mb-2">Standard Delivery: {data.outside_dhaka?.time}</p>
                <div className="inline-block bg-slate-100 px-3 py-1 rounded-lg text-sm font-bold text-slate-700">Delivery Charge: {data.outside_dhaka?.charge}</div>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <Clock className="text-rose-500" /> Order Processing
            </h2>
            <div className="space-y-4 text-slate-600 leading-relaxed whitespace-pre-wrap">
              {data.processing_note}
            </div>
          </section>

          <section className="bg-rose-50 rounded-2xl p-6 border border-rose-100">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Special Notes for Perishable Items</h3>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
              {data.special_note}
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}
