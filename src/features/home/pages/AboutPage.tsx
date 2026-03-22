import { Leaf, Heart, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

const ICONS = [Leaf, Heart, Users];

export default function AboutPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: config } = await supabase.from('app_config').select('value').eq('key', 'page_about').single();
      if (config) setData(config.value);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="bg-white min-h-screen pd-bottom">
      {/* Hero Section */}
      <div className="bg-slate-900 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80')] bg-cover bg-center" />
        <div className="container max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-black mb-6 whitespace-pre-wrap">{data.hero_title}</h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed whitespace-pre-wrap">
            {data.hero_subtitle}
          </p>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto py-16 px-4">
        {/* Story */}
        <div className="prose prose-lg prose-slate max-w-none text-slate-600 mb-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-6">Our Journey</h2>
          <div className="whitespace-pre-wrap leading-relaxed">
            {data.journey_text}
          </div>
        </div>

        {/* Values */}
        <div className="grid md:grid-cols-3 gap-8">
          {(data.values || []).map((v: any, i: number) => {
            const IconComponent = ICONS[i % ICONS.length];
            const colors = [
              { color: 'text-green-500', bg: 'bg-green-50' },
              { color: 'text-rose-500', bg: 'bg-rose-50' },
              { color: 'text-blue-500', bg: 'bg-blue-50' },
            ];
            const c = colors[i % colors.length];

            return (
              <div key={i} className="text-center p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:shadow-xl transition-shadow">
                <div className={`${c.bg} ${c.color} w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-6`}>
                  <IconComponent size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{v.title}</h3>
                <p className="text-slate-600">{v.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
}
