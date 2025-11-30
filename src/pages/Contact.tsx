// src/pages/Contact.tsx
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin } from "lucide-react";

const Contact: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validate() {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill all fields.");
      return false;
    }
    // basic email regex
    const re = /\S+@\S+\.\S+/;
    if (!re.test(email)) {
      setError("Please enter a valid email.");
      return false;
    }
    setError(null);
    return true;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    // Minimal UX-only behaviour: open mail client with prefilled content.
    const subject = encodeURIComponent(`Fresh Guard AI inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    const mailto = `mailto:hello@freshguardai.in?subject=${subject}&body=${body}`;

    // Reset and show confirmation
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");

    // Open user's mail client as a gentle fallback (also works as "send")
    window.location.href = mailto;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf6ee] via-[#f9f7f1] to-[#edf6ee] text-[#1d1d1d] py-16">
      <div className="container mx-auto px-6">
        <h1 className="text-3xl md:text-4xl font-extrabold text-center text-green-800 mb-8">Get in touch</h1>

        <div className="grid md:grid-cols-3 gap-8 items-start">
          {/* Left contact card */}
          <Card className="p-6 shadow-lg">
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-green-50 flex items-center justify-center">
                    <Phone className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="font-bold">Phone</div>
                    <div className="text-slate-600">+91 89055****</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-green-50 flex items-center justify-center">
                    <Mail className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="font-bold">Email</div>
                    <div className="text-slate-600">hello@freshguardai.in</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-green-50 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="font-bold">Office</div>
                    <div className="text-slate-600">Pune, Maharashtra, India</div>
                  </div>
                </div>

                <div className="mt-3 text-sm text-slate-600">
                  For partnership & bulk orders, message us and we'll reply within 1–2 business days.
                </div>
                <div className="mt-6">
                  <a href="mailto:hello@freshguardai.in" className="inline-block">
                    <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 text-white">Email us</Button>
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact form */}
          <div className="md:col-span-2">
            <Card className="p-6 shadow-lg">
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {sent && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700">
                      Thanks! Your message composer opened. You can send it via your email client.
                    </div>
                  )}

                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">
                      {error}
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="input p-3 rounded-md border border-green-100"
                    />
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email"
                      className="input p-3 rounded-md border border-green-100"
                      type="email"
                    />
                  </div>

                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we help?"
                    className="w-full p-3 rounded-md border border-green-100 h-36 resize-none"
                  />

                  <div className="flex items-center gap-4">
                    <Button className="bg-gradient-to-r from-green-600 to-emerald-700 text-white" type="submit">
                      Send Message
                    </Button>

                    <button
                      type="button"
                      onClick={() => {
                        // quick contact via WhatsApp web (example)
                        const text = encodeURIComponent(`Hello Fresh Guard AI, I am ${name || "interested"}.`);
                        window.open(`https://wa.me/91${"89055****"}?text=${text}`, "_blank");
                      }}
                      className="px-4 py-2 rounded-md border border-green-100 text-green-700 hover:bg-green-50 transition"
                    >
                      Contact via WhatsApp
                    </button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Map preview / visual */}
            <div className="mt-6">
              <Card className="overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=1200&q=80"
                  alt="Map preview / farm"
                  className="w-full h-52 object-cover"
                />
                <CardContent>
                  <div className="text-sm text-slate-600">Pune, Maharashtra — visit by appointment only.</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
