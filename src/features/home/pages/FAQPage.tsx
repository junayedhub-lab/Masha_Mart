import { HelpCircle, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { cn } from '../../../lib/utils';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: config } = await supabase.from('app_config').select('value').eq('key', 'page_faq').single();
      if (config) setData(config.value);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  return (
    <div className="bg-slate-50 min-h-screen py-10 pd-bottom">
      <div className="container max-w-3xl mx-auto">
        
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <HelpCircle size={32} />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-4">{data.title}</h1>
          <p className="text-slate-600 text-lg">{data.subtitle}</p>
        </div>

        <div className="space-y-4">
          {(data.faqs || []).map((faq: any, idx: number) => (
            <div 
              key={idx} 
              className={cn(
                "bg-white rounded-2xl overflow-hidden transition-all duration-300 border",
                openIndex === idx ? "border-blue-200 shadow-md" : "border-slate-100 shadow-sm"
              )}
            >
              <button 
                onClick={() => setOpenIndex(idx === openIndex ? null : idx)}
                className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 font-bold text-slate-800"
              >
                <span>{faq.q}</span>
                <ChevronDown className={cn("transition-transform duration-300", openIndex === idx && "rotate-180 text-blue-500")} size={20} />
              </button>
              
              <div 
                className={cn(
                  "px-6 text-slate-600 leading-relaxed transition-all duration-300 origin-top whitespace-pre-wrap",
                  openIndex === idx ? "py-5 border-t border-slate-100 opacity-100" : "h-0 py-0 opacity-0 hidden"
                )}
              >
                {faq.a}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center bg-blue-50 p-8 rounded-3xl border border-blue-100">
          <h3 className="font-bold text-slate-900 mb-2">Still have questions?</h3>
          <p className="text-slate-600 mb-4">If you cannot find answer to your question in our FAQ, you can always contact us.</p>
          <a href="mailto:support@mashamart.com" className="inline-block bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition">
            Contact Support
          </a>
        </div>

      </div>
    </div>
  );
}
