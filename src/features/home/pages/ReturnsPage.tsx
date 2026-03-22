import { RefreshCcw, ShieldCheck, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

export default function ReturnsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: config } = await supabase.from('app_config').select('value').eq('key', 'page_returns').single();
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
          <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <RefreshCcw size={32} />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-4">{data.title}</h1>
          <p className="text-slate-600 text-lg">{data.subtitle}</p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-12 space-y-12">
          
          <section className="prose prose-slate max-w-none">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-3">
              <ShieldCheck className="text-green-500" /> Our Return Policy
            </h2>
            <div className="text-slate-600 leading-relaxed whitespace-pre-wrap">
              {data.policy_text}
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="text-xl font-bold text-slate-900 mb-6">How to Request a Return</h3>
            <div className="grid gap-6 md:grid-cols-3">
              {(data.steps || []).map((s: any, idx: number) => (
                <div key={idx} className="bg-slate-50 p-6 rounded-2xl relative border border-slate-100">
                  <div className="absolute -top-4 -left-4 w-10 h-10 bg-slate-900 text-white rounded-full flex items-center justify-center font-black text-lg border-4 border-white">
                    {s.step}
                  </div>
                  <h4 className="font-bold text-slate-800 mb-2 mt-2">{s.title}</h4>
                  <p className="text-sm text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="bg-orange-50/50 border border-orange-200 rounded-2xl p-6 flex gap-4 items-start">
            <AlertCircle className="text-orange-500 shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-orange-900 mb-1">Non-returnable Items</h4>
              <p className="text-sm text-orange-800/80 whitespace-pre-wrap">
                {data.non_returnable}
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
