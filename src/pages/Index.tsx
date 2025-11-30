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
    <div className="min-h-screen bg-gradient-to-br from-[#edf6ee] via-[#f9f7f1] to-[#edf6ee] text-[#1d1d1d] antialiased">

      {/* --- 1. Navigation (Buttons Replaced) --- */}
      <nav className="border-b bg-white/70 backdrop-blur-lg sticky top-0 z-50 shadow-lg transition-shadow duration-300">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-2xl transform-gpu hover:rotate-6 transition-transform">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent tracking-tight hover:tracking-wide transition-all duration-300">
              Fresh Guard AI
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* FIX: Changed to /contact */}
            <Link to="/contact">
                <Button variant="ghost" className="text-green-700 hover:bg-green-100 transition-colors">
                    Contact Us
                </Button>
            </Link>
            {/* FIX: Changed to /register */}
            <Link to="/register">
                <Button 
                    className="bg-green-600 hover:bg-green-700 text-white shadow-md transition-all duration-200"
                >
                    Register Now
                </Button>
            </Link>
             {/* FIX: Changed to /login */}
            <Link to="/login">
              <Button
                variant="outline"
                className="border-green-600 text-green-700 hover:bg-green-100 hover:shadow-md transition-all duration-200"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </nav>
      
      {/* --- 2. Hero Section --- */}
      <section className="container mx-auto px-8 pt-20 pb-24 relative overflow-visible">
        {/* Animated background element for depth */}
        <div className="absolute -top-12 right-8 pointer-events-none opacity-30">
          <svg width="250" height="250" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform-gpu animate-rotate-slow">
            <defs>
              <linearGradient id="g1" x1="0" x2="1">
                <stop offset="0" stopColor="#dff6e6"/>
                <stop offset="1" stopColor="#e7fff0"/>
              </linearGradient>
            </defs>
            
          </svg>
        </div>

        <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 animate-fadeInLeft">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-green-50 border border-green-300 text-green-600 rounded-full text-sm font-semibold shadow-xl transform-gpu hover:shadow-2xl transition-all duration-300">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              AGRO Technology + AI Innovation
            </div>

            <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight">
              AI-Powered Spoilage Detection{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-700 transition-all duration-500 hover:text-opacity-80">
                & Smart Sorting
              </span>
            </h1>

            <p className="text-lg text-slate-600 max-w-xl font-light border-l-4 border-green-400 pl-4 py-1">
              Combining **Dual-Sensor Gas Detection** & computer vision to identify **hidden spoilage** before it appears. Preserve freshness. Reduce wastage. Boost profits.
            </p>

            <div className="flex flex-wrap gap-4 items-center pt-2">
              <Link to="/register">
                <Button
                  size="lg"
                  className="h-14 px-16 text-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-700 text-white shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 transform-gpu"
                >
                  Register Now
                </Button>
              </Link>
              <Link to="/contact" className="text-sm text-slate-600 hover:text-green-700 font-medium transition-colors border-b border-dashed border-slate-300 hover:border-green-700">Have questions?</Link>
            </div>

            <div className="mt-6 flex gap-4 items-center flex-wrap text-sm">
              <div className="inline-flex items-center gap-2 bg-white/80 border border-green-200 px-4 py-2 rounded-xl shadow-lg transform-gpu hover:scale-[1.05] transition-transform backdrop-blur-sm">
                <CheckCircle2 className="w-5 h-5 text-green-600 animate-bounceOnce" />
                <span className="font-medium">Field-tested in India</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-white/80 border border-green-200 px-4 py-2 rounded-xl shadow-lg transform-gpu hover:scale-[1.05] transition-transform backdrop-blur-sm">
                <Leaf className="w-5 h-5 text-green-600" />
                <span className="font-medium">Eco-friendly workflow</span>
              </div>
            </div>
          </div>

          {/* Hero visual / mockup */}
          <div className="relative animate-fadeInRight">
            <div className="absolute inset-0 bg-green-200/50 rounded-3xl transform-gpu rotate-[-2deg] shadow-inner blur-lg pointer-events-none" />

            <div className="bg-white rounded-2xl shadow-2xl p-6 transform-gpu hover:translate-y-[-8px] transition-transform duration-500 border border-green-200 relative">
              
              {/* FIX: Corrected image path */}
              <img
                src="../image.png"
                alt="Fresh Guard AI Dashboard on a Laptop"
                className="w-full h-auto rounded-lg object-cover border-2 border-green-100 shadow-xl"
              />

              <div className="grid grid-cols-3 gap-3 mt-4 text-center divide-x divide-green-100">
                <div className="hover:bg-green-50 rounded-lg p-2 transition-colors">
                  <div className="text-3xl font-bold text-green-700"> More Than 90%</div>
                  <div className="text-xs text-slate-500">Accuracy</div>
                </div>
                <div className="hover:bg-green-50 rounded-lg p-2 transition-colors">
                  <div className="text-3xl font-bold text-emerald-700">3d</div>
                  <div className="text-xs text-slate-500">Shelf boost</div>
                </div>
                <div className="hover:bg-green-50 rounded-lg p-2 transition-colors">
                  <div className="text-3xl font-bold text-slate-800">₹12k</div>
                  <div className="text-xs text-slate-500">Starting price</div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 right-6 p-4 rounded-full bg-white shadow-xl border border-green-100 transform-gpu hover:scale-110 transition-transform duration-300">
              <Leaf className="w-6 h-6 text-green-600 animate-pulse" />
            </div>
          </div>
        </div>
      </section>

      {/* --- 3. Features (USP Block) --- */}
      <section className="container mx-auto px-10 py-16 relative">
        <WaveBackground />
        <div className="relative z-10">
          <div className="text-center mb-10 space-y-4">
            <h1 className="text-4xl font-extrabold text-green-800 tracking-tight">Our Core Innovation</h1>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto">Cutting-edge agricultural intelligence designed for farmers, FPOs & marketplaces.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {USPs.map((item, index) => (
              <Card
                key={index}
             
                className={`border-2 border-green-200 hover:border-green-600 transition-all duration-500 hover:shadow-2xl bg-gradient-to-br ${item.color} transform-gpu hover:-translate-y-2 group`}
              >
                <CardContent className="p-8 space-y-4"> {/* Removed text-center for left-aligned professional look */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                      <item.icon className="w-6 h-6 text-green-700 group-hover:text-green-900 transition-colors" />
                    </div>
                    <span className="inline-block px-4 py-1 text-xs font-semibold bg-white border border-green-100 rounded-full shadow-md text-green-700 group-hover:bg-green-100 transition-colors">{item.tag}</span>
                  </div>

                  <h3 className="text-xl font-bold group-hover:text-green-800 transition-colors pt-2">{item.title}</h3>
                  <p className="text-slate-600 text-sm">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

     
      <section className="container mx-auto px-6 py-20 grid md:grid-cols-3 gap-8 items-stretch">
        <Card className="bg-gradient-to-br from-emerald-600 to-green-800 text-white shadow-2xl rounded-3xl overflow-hidden relative transform-gpu hover:scale-[1.02] transition-transform duration-500">
          <div className="absolute inset-0 opacity-20 bg-repeat-dot" />
          <CardContent className="p-14 grid gap-8 text-center relative z-10">
            <div className="space-y-3 border-b border-white/20 pb-4 last:border-b-0">
              <div className="text-7xl font-extrabold drop-shadow-lg animate-popIn">90%</div>
              <div className="text-white/80 text-lg font-medium">Detection Accuracy</div>
            </div>
            <div className="space-y-3 border-b border-white/20 pb-4 last:border-b-0">
              <div className="text-7xl font-extrabold drop-shadow-lg animate-popIn delay-100">3 Days</div>
              <div className="text-white/80 text-lg font-medium">Shelf Life Boost</div>
            </div>
            <div className="space-y-3">
              <div className="text-7xl font-extrabold drop-shadow-lg animate-popIn delay-200">₹8–10K</div>
              <div className="text-white/80 text-lg font-medium">Affordable Pricing</div>
            </div>
          </CardContent>
        </Card>

        {/* CREATIVE: Enhanced Testimonial Card for prominence */}
        <Card className="p-8 shadow-2xl rounded-3xl transform-gpu hover:translate-x-1 transition-transform duration-300 flex flex-col justify-center bg-green-50/80 border-green-300 border-l-8 border-green-600">
          <CardContent className="p-0">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Leaf className="w-8 h-8 text-green-700" />
                <div className="font-bold text-2xl text-green-800">Farmer Success Story</div>
              </div>
              
              <blockquote className="text-slate-800 text-xl font-serif italic mt-3 border-l-4 border-green-600 pl-4 py-1">
                <b>	Ratnagiri, Maharashtra</b>: Alphonso mango sorting reached 93% accuracy

	 <b>Peri-urban Pune</b>: Tomato sorting in cooperative farms reached  91%  accuracy by Fresh Guard AI System.
   
	<b>Beed district</b>: Guava sorting reduced market losses by over 30%
”
              </blockquote>
             
            </div>
          </CardContent>
        </Card>

        <Card className="p-8 shadow-2xl rounded-3xl transform-gpu hover:translate-x-1 transition-transform duration-300 flex flex-col justify-center">
          <CardContent className="p-0">
            <div className="space-y-4">
              <div className="text-lg font-semibold text-green-700 border-b pb-2 border-green-200">Product Snapshot</div>
              <ul className="text-slate-700 text-sm space-y-3 list-disc list-inside marker:text-green-600">
                <li><span className="font-medium">Dual gas sensing</span> (H₂S + VOC)</li>
                <li><span className="font-medium">On-device vision</span> inference (TFLite)</li>
                <li><span className="font-medium">IoT alerts</span> + dashboard integration</li>
                <li><span className="font-medium">UV-C tunnel</span> support ready</li>
              </ul>
              <div className="pt-4">
                <Link to="/register">
                  <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white h-12 text-md shadow-lg hover:shadow-xl hover:opacity-90 transition-opacity">Get started</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* --- 5. Contact Section (Improved layout) --- */}
      <section className="container mx-auto px-6 py-24" id="contact">
        <h2 className="text-4xl font-extrabold text-center mb-16 text-green-800 relative">
          Connect with Our Agronomists
          <Sparkles className="absolute -top-4 left-1/2 -ml-20 w-8 h-8 text-amber-500 animate-slowPulse" />
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 text-center shadow-xl border-t-4 border-green-500 hover:shadow-2xl transition-all duration-300 transform-gpu hover:-translate-y-1">
              <Phone className="w-10 h-10 mx-auto text-green-600 mb-4 animate-jiggleOnHover" />
              <h3 className="font-bold text-xl">Phone</h3>
              <p className="text-slate-600 mt-2 hover:text-green-700 transition-colors cursor-pointer">+91 89055****</p>
            </Card>

            <Card className="p-8 text-center shadow-xl border-t-4 border-green-500 hover:shadow-2xl transition-all duration-300 transform-gpu hover:-translate-y-1">
              <Mail className="w-10 h-10 mx-auto text-green-600 mb-4 animate-jiggleOnHover" />
              <h3 className="font-bold text-xl">Email</h3>
              <p className="text-slate-600 mt-2 hover:text-green-700 transition-colors cursor-pointer">FreshGuardAi.in</p>
            </Card>

            <Card className="p-8 text-center shadow-xl border-t-4 border-green-500 hover:shadow-2xl transition-all duration-300 transform-gpu hover:-translate-y-1">
              <MapPin className="w-10 h-10 mx-auto text-green-600 mb-4 animate-jiggleOnHover" />
              <h3 className="font-bold text-xl">Address</h3>
              <p className="text-slate-600 mt-2 hover:text-green-700 transition-colors cursor-pointer">Pune, Maharashtra, India</p>
            </Card>
        </div>
        
        {/* CREATIVE: Final CTA Block */}
        <div className="text-center mt-16 p-12 bg-gradient-to-r from-green-50 to-white border border-green-200 rounded-3xl shadow-2xl">
            <h3 className="text-3xl font-extrabold text-green-800">Ready to Cut Down on Waste?</h3>
            <p className="text-xl text-slate-600 mt-3 max-w-2xl mx-auto">Book a free consultation to see the projected savings for your specific crop and farm size.</p>
            <Link to="/contact">
                <Button size="lg" className="mt-8 bg-yellow-500 hover:bg-yellow-600 text-white h-14 px-12 text-lg shadow-xl">Schedule Free Consultation</Button>
            </Link>
        </div>
      </section>

      {/* --- 6. Footer --- */}
      <footer className="border-t bg-white/70 backdrop-blur-sm mt-20 py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between text-slate-600">
          <div className="flex items-center gap-2">
            <Leaf className="w-6 h-6 text-green-600 animate-spinSlow" />
            <span className="font-bold text-lg text-green-800">Fresh Guard AI</span>
          </div>
          <p className="text-sm pt-4 md:pt-0">© 2024 Fresh Guard AI. All Rights Reserved. <Link to="/privacy" className="hover:text-green-600">Privacy Policy</Link></p>
        </div>
      </footer>

      {/* --- 7. Styles (Keep these in a separate file or <style> tag) --- */}
      <style>{`
        /* Rotational animation for background circle */
        @keyframes rotate-slow { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        .animate-rotate-slow { animation: rotate-slow 28s linear infinite; }

        /* General Fade-in from sides */
        @keyframes fadeInLeft { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
        .animate-fadeInLeft { animation: fadeInLeft 0.8s ease-out 0.2s backwards; }
        @keyframes fadeInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        .animate-fadeInRight { animation: fadeInRight 0.8s ease-out 0.4s backwards; }

        /* Pop-in effect for stats */
        @keyframes popIn { 0% { opacity: 0; transform: scale(0.8) } 80% { transform: scale(1.05) } 100% { opacity: 1; transform: scale(1) } }
        .animate-popIn { animation: popIn 0.5s ease-out backwards; }
        .animate-popIn.delay-100 { animation-delay: 0.1s; }
        .animate-popIn.delay-200 { animation-delay: 0.2s; }

        /* Subtle pulse for icon */
        @keyframes slowPulse { 0%, 100% { opacity: 0.8; transform: scale(1); } 50% { opacity: 1; transform: scale(1.1); } }
        .animate-slowPulse { animation: slowPulse 4s infinite ease-in-out; }

        /* Icon jiggle on hover */
        @keyframes jiggle { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } }
        .animate-jiggleOnHover:hover { animation: jiggle 0.5s ease-in-out; }

        /* Animated background pattern */
        .bg-repeat-dot {
          background-image: radial-gradient(#fff3 1px, transparent 1px);
          background-size: 8px 8px;
        }
        
        /* Spin slow for footer leaf */
        @keyframes spinSlow { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        .animate-spinSlow { animation: spinSlow 30s linear infinite; }
      `}</style>
    </div>
  );
};

export default Index;