import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Leaf,
  Camera,
  Gauge,
  Wifi,
  Shield,
  TrendingDown,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  Zap, // Added Zap for energy/alert
  Thermometer, // Added for sensor clarity
  DollarSign, // Added for cost-effectiveness
} from "lucide-react";
import heroImage from "../image.png";

// Helper component for subtle wave effect on background elements
const WaveBackground = () => (
  <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
    <path fill="url(#waveGradient)" d="M 0 500 C 120 300 300 100 500 100 C 700 100 880 300 1000 500 L 1000 1000 L 0 1000 Z" opacity="0.1" />
    <defs>
      <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#dff6e6" />
        <stop offset="100%" stopColor="#e7fff0" />
      </linearGradient>
    </defs>
  </svg>
);

// --- USP Data for the Features Section ---
const USPs = [
  {
    icon: Zap,
    title: "Dual-Layered Spoilage Detection",
    color: "from-green-100 to-green-50",
    description: "Combines AI Vision for surface defects with **Gas Sensors (H₂S, VOCs, Ethylene)** to detect internal rot days before it’s visible.",
    tag: "Core Technology",
  },
  {
    icon: Shield,
    title: "Integrated UV-C Preservation",
    color: "from-blue-100 to-blue-50",
    description: "Actively reduces microbial load and **extends shelf life by up to 3 days**, turning a sorter into a freshness-preservation system.",
    tag: "Shelf Life Boost",
  },
  {
    icon: Wifi,
    title: "IoT-Enabled Real-Time Alerts",
    color: "from-yellow-100 to-yellow-50",
    description: "Farmers get instant alerts on quality, temperature, and humidity for **immediate corrective actions**, minimizing losses proactively.",
    tag: "Proactive Farming",
  },
  {
    icon: DollarSign,
    title: "Cost-Effective & Farmer-Centric",
    color: "from-orange-100 to-orange-50",
    description: "**Affordable (₹8K–10K)**, portable, DIY-repairable, and solar/DC compatible—perfect for small-scale FPOs.",
    tag: "Accessible Tech",
  },
  {
    icon: Leaf,
    title: "Sustainable Circular Approach",
    color: "from-emerald-100 to-emerald-50",
    description: "Spoiled produce is automatically separated for compost/bio-energy, promoting **zero-waste** sustainable practices.",
    tag: "Eco-Friendly",
  },
  {
    icon: CheckCircle2,
    title: "High Accuracy & Fault Tolerance",
    color: "from-purple-100 to-purple-50",
    description: "Sensor fusion ensures **>90% accuracy**. AI is trained specifically on diverse Indian crops for regional relevance.",
    tag: "Reliable Results",
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-[#ecfdf5] to-[#f0fdf4] text-[#1d1d1d] antialiased selection:bg-green-200 selection:text-green-900">

      {/* --- 1. Navigation (Buttons Replaced) --- */}
      <nav className="border-b bg-white/70 backdrop-blur-lg sticky top-0 z-50 shadow-sm transition-all duration-300">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">

          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg transform-gpu group-hover:rotate-6 transition-transform duration-300">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent tracking-tight group-hover:tracking-wide transition-all duration-300">
              Fresh Guard AI
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* FIX: Changed to /contact */}
            <Link to="/contact">
              <Button variant="ghost" className="text-green-700 hover:bg-green-50 hover:text-green-800 transition-colors">
                Contact Us
              </Button>
            </Link>
            {/* FIX: Changed to /register */}
            <Link to="/register">
              <Button
                className="bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5"
              >
                Register Now
              </Button>
            </Link>
            {/* FIX: Changed to /login */}
            <Link to="/login">
              <Button
                variant="outline"
                className="border-green-600 text-green-700 hover:bg-green-50 transition-all duration-200"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* --- 2. Hero Section --- */}
      <section className="container mx-auto px-6 pt-20 pb-24 relative overflow-visible">
        {/* Animated background element for depth */}
        <div className="absolute top-0 right-0 pointer-events-none opacity-40">
          <svg width="400" height="400" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform-gpu animate-rotate-slow blur-3xl">
            <defs>
              <linearGradient id="g1" x1="0" x2="1">
                <stop offset="0" stopColor="#86efac" />
                <stop offset="1" stopColor="#34d399" />
              </linearGradient>
            </defs>
            <circle cx="110" cy="110" r="100" fill="url(#g1)" />
          </svg>
        </div>

        <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-fadeInLeft">
            <div className="inline-flex items-center gap-3 px-6 py-2 bg-white/50 border border-green-200 text-green-700 rounded-full text-sm font-semibold shadow-sm backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              AGRO Technology + AI Innovation
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight text-slate-900">
              AI-Powered <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">
                Freshness
              </span> Guarantee
            </h1>

            <p className="text-xl text-slate-600 max-w-xl font-light leading-relaxed">
              Combining **Dual-Sensor Gas Detection** & computer vision to identify **hidden spoilage** before it appears.
              <span className="block mt-2 font-medium text-green-800">Preserve freshness. Reduce wastage. Boost profits.</span>
            </p>

            <div className="flex flex-wrap gap-4 items-center pt-4">
              <Link to="/register">
                <Button
                  size="lg"
                  className="h-14 px-8 text-lg font-bold bg-green-600 hover:bg-green-700 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 rounded-2xl"
                >
                  Get Started Free
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="h-14 px-8 text-lg border-2 border-green-200 text-green-700 hover:bg-green-50 rounded-2xl">
                  Book Demo
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex gap-6 items-center flex-wrap text-sm text-slate-500 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>Field-tested in India</span>
              </div>
              <div className="flex items-center gap-2">
                <Leaf className="w-5 h-5 text-green-500" />
                <span>Eco-friendly workflow</span>
              </div>
            </div>
          </div>

          {/* Hero visual / mockup */}
          <div className="relative animate-fadeInRight group">
            <div className="absolute inset-0 bg-gradient-to-tr from-green-200 to-emerald-100 rounded-[2rem] transform rotate-3 scale-105 opacity-50 blur-xl transition-all duration-500 group-hover:rotate-6 group-hover:scale-110" />

            <div className="relative bg-white/40 backdrop-blur-md rounded-[2rem] shadow-2xl p-4 border border-white/50 transform transition-transform duration-500 hover:-translate-y-2">
              <img
                src={heroImage}
                alt="Fresh Guard AI Dashboard on a Laptop"
                className="w-full h-auto rounded-3xl shadow-lg border border-white/50"
              />

              {/* Floating Stats Cards */}
              <div className="absolute -left-6 top-1/4 bg-white p-4 rounded-xl shadow-xl border border-green-100 animate-float">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-lg"><TrendingDown className="w-6 h-6 text-green-600" /></div>
                  <div>
                    <div className="text-xs text-slate-500 font-bold uppercase">Spoilage</div>
                    <div className="text-xl font-bold text-slate-900">-30%</div>
                  </div>
                </div>
              </div>

              <div className="absolute -right-6 bottom-1/4 bg-white p-4 rounded-xl shadow-xl border border-green-100 animate-float" style={{ animationDelay: "1.5s" }}>
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg"><Shield className="w-6 h-6 text-blue-600" /></div>
                  <div>
                    <div className="text-xs text-slate-500 font-bold uppercase">Shelf Life</div>
                    <div className="text-xl font-bold text-slate-900">+3 Days</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- 3. Features (USP Block) --- */}
      <section className="container mx-auto px-6 py-20 relative">
        <WaveBackground />
        <div className="relative z-10">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">Core Innovations</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">Cutting-edge agricultural intelligence designed for farmers, FPOs & marketplaces.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {USPs.map((item, index) => (
              <Card
                key={index}
                className={`border-none ring-1 ring-slate-200/50 hover:ring-green-400/50 transition-all duration-500 hover:shadow-2xl bg-gradient-to-br ${item.color} to-white/50 group rounded-3xl overflow-hidden`}
              >
                <CardContent className="p-8 space-y-6 relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-bl-[100px] transition-all duration-500 group-hover:scale-110" />

                  <div className="flex items-center gap-4 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-110">
                      <item.icon className="w-7 h-7 text-green-700" />
                    </div>
                    <span className="inline-block px-3 py-1 text-[10px] uppercase tracking-wider font-bold bg-white/60 border border-green-100/50 rounded-full text-green-800">{item.tag}</span>
                  </div>

                  <div className="space-y-2 relative z-10">
                    <h3 className="text-2xl font-bold text-slate-900 group-hover:text-green-800 transition-colors">{item.title}</h3>
                    <p className="text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* --- 4. Validation / Stats Block --- */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-500 via-slate-900 to-black" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-bold leading-tight">Proven Results from <br /><span className="text-green-400">Real Farms</span></h2>

              <div className="grid gap-6">
                {[
                  { place: "Ratnagiri, Maharashtra", crop: "Alphonso Mango", result: "93% Sort Accuracy" },
                  { place: "Peri-urban Pune", crop: "Tomato", result: "91% Defect Detection" },
                  { place: "Beed District", crop: "Guava", result: "30% Less Market Loss" }
                ].map((stat, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 font-bold text-lg">{i + 1}</div>
                    <div>
                      <div className="font-bold text-lg text-white">{stat.result}</div>
                      <div className="text-slate-400 text-sm">{stat.crop} • {stat.place}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-green-600 border-none text-white p-6 rounded-3xl flex flex-col justify-between h-64 transform translate-y-8">
                <Leaf className="w-10 h-10 opacity-80" />
                <div>
                  <div className="text-5xl font-bold mb-2">90%</div>
                  <div className="opacity-90 font-medium">Detection Accuracy</div>
                </div>
              </Card>
              <Card className="bg-slate-800 border-slate-700 text-white p-6 rounded-3xl flex flex-col justify-between h-64">
                <TrendingDown className="w-10 h-10 text-green-400" />
                <div>
                  <div className="text-5xl font-bold mb-2 text-green-400">3 Days</div>
                  <div className="text-slate-400 font-medium">Extra Shelf Life</div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* --- 5. Contact Section (Improved layout) --- */}
      <section className="container mx-auto px-6 py-24" id="contact">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">Connect with Our Agronomists</h2>
          <p className="text-lg text-slate-600">Ready to modernize your post-harvest process? We're here to help.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="p-8 text-center shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-white border-none rounded-3xl ring-1 ring-slate-100">
            <div className="w-16 h-16 mx-auto bg-green-50 rounded-full flex items-center justify-center mb-6">
              <Phone className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="font-bold text-xl mb-2">Phone</h3>
            <p className="text-slate-500 hover:text-green-700 transition-colors cursor-pointer">+91 89055****</p>
          </Card>

          <Card className="p-8 text-center shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-white border-none rounded-3xl ring-1 ring-slate-100">
            <div className="w-16 h-16 mx-auto bg-blue-50 rounded-full flex items-center justify-center mb-6">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="font-bold text-xl mb-2">Email</h3>
            <p className="text-slate-500 hover:text-green-700 transition-colors cursor-pointer">contact@freshguardai.in</p>
          </Card>

          <Card className="p-8 text-center shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-white border-none rounded-3xl ring-1 ring-slate-100">
            <div className="w-16 h-16 mx-auto bg-amber-50 rounded-full flex items-center justify-center mb-6">
              <MapPin className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="font-bold text-xl mb-2">Visit Us</h3>
            <p className="text-slate-500 hover:text-green-700 transition-colors cursor-pointer">Pune, Maharashtra, India</p>
          </Card>
        </div>

        {/* CREATIVE: Final CTA Block */}
        <div className="relative rounded-[3rem] overflow-hidden bg-gradient-to-r from-green-900 to-emerald-900 px-6 py-16 text-center text-white shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto space-y-8">
            <h3 className="text-3xl md:text-4xl font-bold">Ready to Cut Down on Waste?</h3>
            <p className="text-green-100 text-lg">Book a free consultation to see the projected savings for your specific crop and farm size.</p>
            <Link to="/contact">
              <Button size="lg" className="bg-white text-green-900 hover:bg-green-50 h-14 px-10 text-lg font-bold rounded-xl shadow-lg border-2 border-transparent hover:border-green-200">
                Schedule Free Consultation
              </Button>
            </Link>
          </div>

          {/* Decorative background elements */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-green-500/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
      </section>

      {/* --- 6. Footer Removed (Now global) --- */}

      {/* --- 7. Styles --- */}
      <style>{`
        /* Rotational animation for background circle */
        @keyframes rotate-slow { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        .animate-rotate-slow { animation: rotate-slow 28s linear infinite; }

        /* General Fade-in from sides */
        @keyframes fadeInLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
        .animate-fadeInLeft { animation: fadeInLeft 0.8s ease-out 0.2s backwards; }
        @keyframes fadeInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        .animate-fadeInRight { animation: fadeInRight 0.8s ease-out 0.4s backwards; }

        /* Floating animation */
        @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }
        .animate-float { animation: float 4s ease-in-out infinite; }

        /* Animated background pattern */
        .bg-pattern {
          background-image: radial-gradient(#22c55e 1px, transparent 1px);
          background-size: 20px 20px;
          opacity: 0.1;
        }
      `}</style>
    </div>
  );
};

export default Index;