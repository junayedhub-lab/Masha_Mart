import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';

const PRIMARY = '#E91E63';

export default function HomeFooter() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 pt-20 pb-10" style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 pb-16 border-b border-slate-800">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/home" className="flex items-center gap-3 group">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl transition-all duration-500 group-hover:rotate-[360deg] group-hover:scale-110"
                style={{ background: `linear-gradient(135deg, ${PRIMARY}, #C2185B)` }}
              >
                M
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-white tracking-tighter">
                  Masha<span style={{ color: PRIMARY }}>Mart</span>
                </span>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] -mt-1">Purely Organic</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              Masha Mart is Bangladesh's leading online organic shop, bringing the farm's freshness directly to your doorstep. We guarantee 100% purity in every bite.
            </p>
            <div className="flex items-center gap-4 pt-2">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all duration-300">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-lg mb-8 relative inline-block">
              Shop Categories
              <span className="absolute -bottom-2 left-0 w-8 h-1 bg-rose-500 rounded-full"></span>
            </h4>
            <ul className="space-y-4">
              <li><Link to="/products?category=natural-honey" className="hover:text-white flex items-center gap-2 group transition-colors"><ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all font-bold text-rose-500" /> Natural Honey</Link></li>
              <li><Link to="/products?category=premium-dates" className="hover:text-white flex items-center gap-2 group transition-colors"><ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all font-bold text-rose-500" /> Premium Dates</Link></li>
              <li><Link to="/products?category=pure-ghee-oil" className="hover:text-white flex items-center gap-2 group transition-colors"><ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all font-bold text-rose-500" /> Pure Ghee & Oil</Link></li>
              <li><Link to="/products?category=organic-spices" className="hover:text-white flex items-center gap-2 group transition-colors"><ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all font-bold text-rose-500" /> Organic Spices</Link></li>
              <li><Link to="/products?category=dry-fruits" className="hover:text-white flex items-center gap-2 group transition-colors"><ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all font-bold text-rose-500" /> Dry Fruits & Nuts</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-bold text-lg mb-8 relative inline-block">
              Customer Help
              <span className="absolute -bottom-2 left-0 w-8 h-1 bg-rose-500 rounded-full"></span>
            </h4>
            <ul className="space-y-4">
              <li><Link to="/shipping" className="hover:text-white transition-colors">Shipping & Delivery</Link></li>
              <li><Link to="/returns" className="hover:text-white transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Our Story</Link></li>
              <li><Link to="/track" className="hover:text-white transition-colors">Track Your Order</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold text-lg mb-8 relative inline-block">
              Get In Touch
              <span className="absolute -bottom-2 left-0 w-8 h-1 bg-rose-500 rounded-full"></span>
            </h4>
            <ul className="space-y-5">
              <li className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 text-rose-500">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-black tracking-widest mb-1">Office</p>
                  <p className="text-sm font-bold text-slate-200">123 Green Road, Dhanmondi, Dhaka-1205</p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 text-rose-500">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-black tracking-widest mb-1">Helpline</p>
                  <p className="text-sm font-bold text-slate-200">+880 1700-000000</p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 text-rose-500">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-black tracking-widest mb-1">Email</p>
                  <p className="text-sm font-bold text-slate-200 underline">support@mashamart.com</p>
                </div>
              </li>
            </ul>
          </div>

        </div>

        {/* Payment & Copyright */}
        <div className="pt-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Secure Payments</p>
            <div className="flex items-center gap-3 opacity-60 grayscale hover:grayscale-0 transition-all duration-500 cursor-help">
              <img src="https://img.icons8.com/color/48/000000/amex.png" alt="Amex" className="h-8 shadow-sm" />
              <img src="https://img.icons8.com/color/48/000000/visa.png" alt="Visa" className="h-8 shadow-sm" />
              <img src="https://img.icons8.com/color/48/000000/mastercard.png" alt="Mastercard" className="h-8 shadow-sm" />
              <img src="https://img.icons8.com/border/48/000000/bank-card-backside.png" alt="Card" className="h-8 brightness-200" />
              <span className="text-[10px] font-black text-slate-600 border border-slate-700 px-2 py-1 rounded select-none">BKASH</span>
              <span className="text-[10px] font-black text-slate-600 border border-slate-700 px-2 py-1 rounded select-none">NAGAD</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-400">
              &copy; {new Date().getFullYear()} <span className="text-white">Masha Mart</span>. 
              <span className="text-xs font-normal text-slate-500 ml-2 italic">Cultivating trust since 2020.</span>
            </p>
            <div className="flex gap-6 justify-end items-center mt-2 text-[10px] font-black uppercase text-slate-600 tracking-tighter hover:text-rose-500 transition-colors">
              <Link to="/privacy">Privacy</Link>
              <Link to="/terms">Terms</Link>
              <Link to="/cookies">Cookies</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
