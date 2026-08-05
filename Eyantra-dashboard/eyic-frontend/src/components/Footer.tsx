import React from "react";
import { Link } from "react-router-dom";
import { Leaf, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

const Footer: React.FC = () => {
    return (
        <footer className="bg-white border-t border-green-100 pt-16 pb-8">
            <div className="container mx-auto px-6">
                <div className="grid md:grid-cols-4 gap-12 mb-12">
                    {/* Brand Column */}
                    <div className="space-y-4">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center shadow-lg group-hover:shadow-green-200 transition-all duration-300">
                                <Leaf className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-800">
                                Fresh Guard AI
                            </span>
                        </Link>
                        <p className="text-slate-600 leading-relaxed">
                            Empowering farmers with AI-driven spoilage detection and smart storage solutions. Preserving freshness, reducing waste.
                        </p>
                        <div className="flex gap-4 pt-2">
                            <a href="#" className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 hover:bg-green-600 hover:text-white transition-all duration-300">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 hover:bg-green-600 hover:text-white transition-all duration-300">
                                <Linkedin className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 hover:bg-green-600 hover:text-white transition-all duration-300">
                                <Instagram className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 mb-6">Quick Links</h3>
                        <ul className="space-y-4">
                            <li><Link to="/" className="text-slate-600 hover:text-green-600 transition-colors flex items-center gap-2">Home</Link></li>
                            <li><Link to="/features" className="text-slate-600 hover:text-green-600 transition-colors flex items-center gap-2">Features</Link></li>
                            <li><Link to="/about" className="text-slate-600 hover:text-green-600 transition-colors flex items-center gap-2">About Us</Link></li>
                            <li><Link to="/contact" className="text-slate-600 hover:text-green-600 transition-colors flex items-center gap-2">Contact</Link></li>
                            <li><Link to="/dashboard" className="text-slate-600 hover:text-green-600 transition-colors flex items-center gap-2">Dashboard</Link></li>
                        </ul>
                    </div>

                    {/* Solutions */}
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 mb-6">Solutions</h3>
                        <ul className="space-y-4">
                            <li><Link to="#" className="text-slate-600 hover:text-green-600 transition-colors">Spoilage Detection</Link></li>
                            <li><Link to="#" className="text-slate-600 hover:text-green-600 transition-colors">Smart Storage</Link></li>
                            <li><Link to="#" className="text-slate-600 hover:text-green-600 transition-colors">Marketplace</Link></li>
                            <li><Link to="#" className="text-slate-600 hover:text-green-600 transition-colors">Logistics Support</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 mb-6">Contact Us</h3>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3 text-slate-600">
                                <MapPin className="w-5 h-5 text-green-600 mt-1 shrink-0" />
                                <span>Pune, Maharashtra,<br />India</span>
                            </li>
                            <li className="flex items-center gap-3 text-slate-600">
                                <Phone className="w-5 h-5 text-green-600 shrink-0" />
                                <span>+91 89055****</span>
                            </li>
                            <li className="flex items-center gap-3 text-slate-600">
                                <Mail className="w-5 h-5 text-green-600 shrink-0" />
                                <span>contact@freshguardai.in</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-green-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-slate-500 text-sm">
                        © {new Date().getFullYear()} Fresh Guard AI. All rights reserved.
                    </p>
                    <div className="flex gap-6 text-sm">
                        <Link to="/privacy" className="text-slate-500 hover:text-green-600 transition-colors">Privacy Policy</Link>
                        <Link to="/terms" className="text-slate-500 hover:text-green-600 transition-colors">Terms of Service</Link>
                        <Link to="/cookies" className="text-slate-500 hover:text-green-600 transition-colors">Cookie Policy</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
