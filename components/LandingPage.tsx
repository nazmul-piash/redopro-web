import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  LogIn, User, Search, MapPin, Heart, Share2, CheckCircle2, Loader2, ArrowRight,
  Cpu, Laptop, Smartphone as Phone, Gamepad2, Headphones, Camera, ClipboardList
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { useApp } from '../store';
import { PeaceSeedsLogo } from './PeaceSeedsLogo';

interface LandingPageProps {
  onOpenSurvey?: () => void;
  onOpenPrivacy?: () => void;
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenSurvey, onOpenPrivacy }) => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [signupError, setSignupError] = useState<string | null>(null);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [registeredUser, setRegisteredUser] = useState<{ email: string; username: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<{ city: string; lat: number; lng: number } | null>(null);
  const { marketplaceItems } = useApp();

  useEffect(() => {
    // Simulate location detection
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, we'd reverse geocode this. For now, mock it.
          setUserLocation({
            city: 'San Francisco',
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          setUserLocation({ city: 'New York', lat: 40.7128, lng: -74.0060 });
        }
      );
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    const cleanEmail = email.trim().toLowerCase().slice(0, 254);
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setSignupError('Please enter a valid email address.');
      return;
    }

    const fallbackUsername = cleanEmail.split('@')[0] || 'user';
    const cleanUsername = (username.trim() || fallbackUsername).slice(0, 80);

    setIsSavingUser(true);
    try {
      await addDoc(collection(db, 'prototypeUsers'), {
        email: cleanEmail,
        username: cleanUsername,
        role: 'user',
        createdAt: serverTimestamp(),
      });
      setRegisteredUser({ email: cleanEmail, username: cleanUsername });
      setEmail('');
      setUsername('');
    } catch (err) {
      setSignupError('Could not save your details right now. Please try again.');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'prototypeUsers');
      } catch {
        // Error already logged with structured context
      }
    } finally {
      setIsSavingUser(false);
    }
  };

  const scrollToLogin = () => {
    document.getElementById('login')?.scrollIntoView({ behavior: 'smooth' });
  };

  const categories = [
    { name: 'Computers', icon: Laptop, color: 'bg-blue-50 text-blue-600' },
    { name: 'Phones', icon: Phone, color: 'bg-emerald-50 text-emerald-600' },
    { name: 'Gaming', icon: Gamepad2, color: 'bg-purple-50 text-purple-600' },
    { name: 'Audio', icon: Headphones, color: 'bg-orange-50 text-orange-600' },
    { name: 'Cameras', icon: Camera, color: 'bg-red-50 text-red-600' },
    { name: 'Components', icon: Cpu, color: 'bg-zinc-50 text-zinc-600' },
  ];

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-emerald-100">
      {/* Poshmark-style Header */}
      <nav className="fixed top-0 w-full z-50 bg-white border-b border-zinc-100 px-4 md:px-8 py-3 flex items-center gap-4 md:gap-8">
        <div className="flex items-center gap-2 flex-shrink-0 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <PeaceSeedsLogo className="w-8 h-8 rounded-lg" iconClassName="w-5 h-5" />
          <span className="font-black text-xl tracking-tighter hidden sm:block">Peace Seeds</span>
        </div>

        <div className="flex-1 max-w-2xl relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input 
            type="text"
            placeholder="Search for e-waste, parts, or vintage tech..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-2.5 bg-zinc-100 border-transparent focus:bg-white focus:border-emerald-600/20 rounded-full outline-none transition-all text-sm font-medium"
          />
        </div>

        <div className="flex items-center gap-4 md:gap-6 flex-shrink-0">
          {onOpenSurvey && (
            <button onClick={onOpenSurvey} className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800 transition-colors uppercase tracking-widest">
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Survey</span>
            </button>
          )}
          <button onClick={scrollToLogin} className="text-sm font-bold text-zinc-600 hover:text-emerald-600 transition-colors uppercase tracking-widest hidden md:block">
            Offer Used Tech
          </button>
          <div className="h-4 w-[1px] bg-zinc-200 hidden md:block" />
          <button onClick={scrollToLogin} className="text-sm font-bold text-zinc-900 hover:text-emerald-600 transition-colors uppercase tracking-widest">
            Login
          </button>
          <button 
            onClick={scrollToLogin}
            className="px-6 py-2.5 bg-emerald-600 text-white rounded-full text-sm font-bold hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-100"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 md:pt-32 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-[48px] overflow-hidden bg-zinc-900 aspect-[21/9] flex items-center px-8 md:px-16">
          <img 
            src="https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=2000" 
            className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-luminosity"
            alt="Hero background"
            referrerPolicy="no-referrer"
          />
          <div className="relative z-10 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-3.5 py-1.5 mb-5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-black uppercase tracking-[0.18em]">
                Prototype • In Development
              </span>
              <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-[0.9] mb-6">
                SMARTER <br />
                <span className="text-emerald-500 text-glow">E-WASTE</span> REUSE <br />
                AT YOUR DOOR.
              </h1>
              <p className="text-lg md:text-xl text-zinc-300 font-medium mb-8 max-w-lg">
                A non-cash, token-based prototype for used, repairable, and broken electronics—helping households, local businesses, and the environment.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={onOpenSurvey || scrollToLogin}
                  className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 transition-all active:scale-95 shadow-xl shadow-emerald-900/40"
                >
                  TAKE THE SURVEY
                </button>
                <button
                  onClick={scrollToLogin}
                  className="px-8 py-4 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-2xl font-black hover:bg-white/20 transition-all active:scale-95"
                >
                  JOIN PROTOTYPE
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-4 md:px-8 max-w-7xl mx-auto">
        <h2 className="text-xs font-black text-zinc-400 uppercase tracking-[0.2em] mb-8">Used &amp; Reusable Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -4 }}
              className="flex flex-col items-center gap-4 p-6 rounded-[32px] bg-zinc-50 border border-zinc-100 cursor-pointer group transition-all hover:bg-white hover:shadow-xl hover:shadow-zinc-100"
            >
              <div className={`w-16 h-16 ${cat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                <cat.icon className="w-8 h-8" />
              </div>
              <span className="font-bold text-sm uppercase tracking-widest">{cat.name}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Marketplace Section */}
      <section id="marketplace" className="py-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-12">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm uppercase tracking-widest mb-2">
              <MapPin className="w-4 h-4" />
              <span>Sample Preview • {userLocation?.city || 'Local Area'} • Tokens Only (No Cash)</span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter">EXAMPLE REUSE LISTINGS</h2>
            <p className="text-sm text-zinc-500 font-medium mt-2">
              Placeholder items showing how used, repairable, or broken electronics can be exchanged for tokens instead of money.
            </p>
          </div>
          {onOpenSurvey && (
            <button
              type="button"
              onClick={onOpenSurvey}
              className="text-sm font-black text-emerald-600 hover:underline uppercase tracking-widest shrink-0"
            >
              Share Feedback
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {marketplaceItems.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group cursor-pointer"
            >
              <div className="relative aspect-square rounded-[32px] overflow-hidden bg-zinc-100 mb-4">
                <img 
                  src={item.imageUrl} 
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <button className="p-2.5 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:bg-white transition-colors">
                    <Heart className="w-4 h-4 text-zinc-400 hover:text-red-500 transition-colors" />
                  </button>
                  <button className="p-2.5 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:bg-white transition-colors">
                    <Share2 className="w-4 h-4 text-zinc-400" />
                  </button>
                </div>
                <div className="absolute bottom-4 left-4">
                  <div className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg">
                    {item.tokenValue} TOKENS
                  </div>
                </div>
              </div>
              <div className="px-2">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-black text-lg tracking-tight uppercase group-hover:text-emerald-600 transition-colors">{item.name}</h3>
                </div>
                <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold uppercase tracking-widest">
                  <span>{item.category}</span>
                  <span className="w-1 h-1 bg-zinc-200 rounded-full" />
                  <span>{item.location.city}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Auth Section (Poshmark Style) */}
      <section id="login" className="py-24 px-4 md:px-8 bg-zinc-50">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.9] mb-8">
              SUPPORT <br />
              <span className="text-emerald-600">SMARTER</span> <br />
              REUSE.
            </h2>
            <p className="text-xl text-zinc-500 font-medium mb-12 leading-relaxed">
              Peace Seeds is an early prototype helping people pass on used or broken electronics for tokens instead of cash—reducing waste and supporting local reuse and recycling.
            </p>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="text-3xl font-black text-zinc-900 mb-1">0 € Cash</div>
                <div className="text-xs font-black text-zinc-400 uppercase tracking-widest">Token-Based Exchange</div>
              </div>
              <div>
                <div className="text-3xl font-black text-zinc-900 mb-1">Prototype</div>
                <div className="text-xs font-black text-zinc-400 uppercase tracking-widest">In Active Development</div>
              </div>
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-white rounded-[48px] p-10 shadow-2xl shadow-zinc-200 border border-zinc-100"
          >
            {registeredUser ? (
              <div className="text-center space-y-6 py-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-600">
                    Prototype Under Development
                  </p>
                  <h2 className="text-3xl font-black tracking-tighter text-zinc-900">
                    Thank you, {registeredUser.username}!
                  </h2>
                  <p className="text-sm text-zinc-600 leading-relaxed max-w-sm mx-auto">
                    Your details have been saved as a prototype user (<strong>{registeredUser.email}</strong>).
                    The full Peace Seeds platform is currently under development, so terminal access is not open yet.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-sm text-emerald-950 font-medium leading-relaxed">
                  Your survey response will help us complete the prototype. Please take a few minutes to share your feedback.
                </div>
                {onOpenSurvey && (
                  <button
                    type="button"
                    onClick={onOpenSurvey}
                    className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg shadow-emerald-200 active:scale-95 transition-all flex items-center justify-center gap-2.5"
                  >
                    <ClipboardList className="w-5 h-5" />
                    Take the Survey
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <span className="inline-block px-3 py-1 mb-3 rounded-lg bg-emerald-50 border border-emerald-100 text-[10px] font-black text-emerald-700 uppercase tracking-widest">
                    Prototype • Under Development
                  </span>
                  <h2 className="text-3xl font-black tracking-tighter mb-2">Join Peace Seeds</h2>
                  <p className="text-zinc-500 text-sm font-medium leading-relaxed">
                    Peace Seeds is an informational prototype in development. Enter your email to register as a user and stay informed.
                  </p>
                </div>

                {signupError && (
                  <div className="mb-5 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                    {signupError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">Email Address</label>
                    <input 
                      type="email" 
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">Username (Optional)</label>
                    <input 
                      type="text" 
                      maxLength={80}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. alex_nrw"
                      className="w-full px-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-medium"
                    />
                  </div>

                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-zinc-50 border border-zinc-100 text-xs text-zinc-500 font-medium">
                    <User className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Registered as a <strong className="text-zinc-800">User</strong> (informational prototype signup only).</span>
                  </div>

                  <button 
                    type="submit"
                    disabled={isSavingUser}
                    className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-lg shadow-emerald-200 active:scale-95 transition-all flex items-center justify-center gap-3"
                  >
                    {isSavingUser ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5" />}
                    {isSavingUser ? 'Saving…' : 'Sign Up as User'}
                  </button>
                </form>

                {onOpenSurvey && (
                  <div className="mt-6 text-center">
                    <button 
                      type="button"
                      onClick={onOpenSurvey}
                      className="text-xs font-bold text-emerald-700 uppercase tracking-widest hover:underline transition-colors"
                    >
                      Or take the research survey directly →
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-100 py-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 pb-20 mb-10 border-b border-zinc-100">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-8">
              <PeaceSeedsLogo className="w-10 h-10 rounded-xl" iconClassName="w-6 h-6" />
              <span className="font-black text-3xl tracking-tighter">Peace Seeds</span>
            </div>
            <p className="text-zinc-500 text-lg max-w-md leading-relaxed">
              A prototype platform for non-cash, token-based reuse, repair, and responsible recycling of used and broken electronics.
            </p>
          </div>
          <div>
            <h4 className="font-black text-xs uppercase tracking-[0.2em] mb-8 text-zinc-400">Marketplace</h4>
            <ul className="space-y-4 text-zinc-600 font-bold text-sm uppercase tracking-widest">
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Computers</a></li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Phones</a></li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Gaming</a></li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Audio</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black text-xs uppercase tracking-[0.2em] mb-8 text-zinc-400">Company</h4>
            <ul className="space-y-4 text-zinc-600 font-bold text-sm uppercase tracking-widest">
              <li><a href="#" className="hover:text-emerald-600 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Sustainability</a></li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="hover:text-emerald-600 transition-colors uppercase tracking-widest"
                >
                  Privacy Policy
                </button>
              </li>
              <li><a href="#" className="hover:text-emerald-600 transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col md:row justify-between items-center gap-6 text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em]">
          <p>© 2026 Peace Seeds. All rights reserved.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-emerald-600 transition-colors">Twitter</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Instagram</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
