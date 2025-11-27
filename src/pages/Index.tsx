import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Camera, Gauge, Wifi, Shield, TrendingDown, CheckCircle2 } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Navigation */}
      <nav className="border-b glass-effect sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Leaf className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold gradient-primary bg-clip-text text-transparent">
              Fresh Guard AI
            </span>
          </div>
          <Link to="/login">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-16 pb-24 relative animate-fade-in">
        <div className="absolute inset-0 gradient-mesh opacity-50 pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center space-y-8 relative">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-light border border-primary/20 text-primary rounded-full text-sm font-semibold mb-4 shadow-card animate-float">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            A.G.R.O - AI-Powered Agricultural Innovation
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight">
            Dual-Sensor Spoilage Detection,{" "}
            <span className="text-gradient">
              Automated Sorting
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light">
            Revolutionary AI-powered system combining vision detection with gas sensors
            to identify produce spoilage before it's visible. Preserve freshness, reduce waste.
          </p>
          <div className="flex flex-wrap gap-4 justify-center pt-8">
            <Link to="/register">
              <Button size="lg" className="gradient-primary text-white shadow-glow hover:shadow-glow hover:scale-105 transition-all duration-300 h-12 px-8 text-base font-semibold">
                Get Started Free
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base font-semibold border-2 hover:bg-muted/50 hover:scale-105 transition-all duration-300">
                View Demo
              </Button>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 pt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <span>Free 30-day trial</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-24">
        <div className="text-center mb-16 animate-slide-up space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
            Why Fresh Guard AI?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
            Cutting-edge technology designed specifically for small-scale farmers and FPOs
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-scale-in">
          <Card className="group border-2 hover:border-primary/60 transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 bg-gradient-to-br from-card to-primary-light/10">
            <CardContent className="p-8 space-y-4">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <Camera className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <h3 className="text-xl font-bold">AI Vision Detection</h3>
              <p className="text-muted-foreground leading-relaxed">
                Surface-level spoilage detection using advanced computer vision trained on Indian crops
              </p>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-secondary/60 transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 bg-gradient-to-br from-card to-secondary-light/10">
            <CardContent className="p-8 space-y-4">
              <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center group-hover:bg-secondary group-hover:scale-110 transition-all duration-300">
                <Gauge className="w-7 h-7 text-secondary group-hover:text-secondary-foreground transition-colors" />
              </div>
              <h3 className="text-xl font-bold">Gas Sensor Array</h3>
              <p className="text-muted-foreground leading-relaxed">
                Detects H₂S, VOCs, and ethylene to identify internal rot before visible signs
              </p>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-accent/60 transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 bg-gradient-to-br from-card to-accent-light/10">
            <CardContent className="p-8 space-y-4">
              <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent group-hover:scale-110 transition-all duration-300">
                <Wifi className="w-7 h-7 text-accent group-hover:text-accent-foreground transition-colors" />
              </div>
              <h3 className="text-xl font-bold">IoT Real-Time Alerts</h3>
              <p className="text-muted-foreground leading-relaxed">
                Instant notifications on quality, temperature, and humidity via mobile app
              </p>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-success/60 transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 bg-gradient-to-br from-card to-success-light/10">
            <CardContent className="p-8 space-y-4">
              <div className="w-14 h-14 rounded-xl bg-success/10 flex items-center justify-center group-hover:bg-success group-hover:scale-110 transition-all duration-300">
                <Shield className="w-7 h-7 text-success group-hover:text-success-foreground transition-colors" />
              </div>
              <h3 className="text-xl font-bold">UV-C Sterilization</h3>
              <p className="text-muted-foreground leading-relaxed">
                Active preservation system extends shelf life by up to 3 days
              </p>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-primary/60 transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 bg-gradient-to-br from-card to-primary-light/10">
            <CardContent className="p-8 space-y-4">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <TrendingDown className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <h3 className="text-xl font-bold">Cost-Effective</h3>
              <p className="text-muted-foreground leading-relaxed">
                Affordable at ₹8,000–10,000, solar compatible, and DIY-repairable
              </p>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-secondary/60 transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 bg-gradient-to-br from-card to-secondary-light/10">
            <CardContent className="p-8 space-y-4">
              <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center group-hover:bg-secondary group-hover:scale-110 transition-all duration-300">
                <Leaf className="w-7 h-7 text-secondary group-hover:text-secondary-foreground transition-colors" />
              </div>
              <h3 className="text-xl font-bold">Sustainable</h3>
              <p className="text-muted-foreground leading-relaxed">
                Spoiled produce collected for compost, bio-energy, or value-added products
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-24">
        <Card className="gradient-hero text-white border-0 shadow-elevated overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20" />
          <CardContent className="p-16 relative">
            <div className="grid md:grid-cols-3 gap-12 text-center">
              <div className="space-y-3 animate-fade-in">
                <div className="text-5xl md:text-6xl font-bold tracking-tight">&gt;90%</div>
                <div className="text-white/80 text-lg font-medium">Detection Accuracy</div>
              </div>
              <div className="space-y-3 animate-fade-in" style={{ animationDelay: "0.1s" }}>
                <div className="text-5xl md:text-6xl font-bold tracking-tight">3 Days</div>
                <div className="text-white/80 text-lg font-medium">Extended Shelf Life</div>
              </div>
              <div className="space-y-3 animate-fade-in" style={{ animationDelay: "0.2s" }}>
                <div className="text-5xl md:text-6xl font-bold tracking-tight">₹8-10K</div>
                <div className="text-white/80 text-lg font-medium">Affordable Pricing</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-24">
        <Card className="border-2 border-primary/30 shadow-elevated bg-gradient-to-br from-card to-primary-light/20">
          <CardContent className="p-16 text-center space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Ready to Reduce Waste & Increase Profits?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Join farmers across India using Fresh Guard AI to preserve freshness and optimize sorting
            </p>
            <Link to="/register">
              <Button size="lg" className="gradient-primary text-white shadow-glow hover:shadow-glow hover:scale-105 transition-all duration-300 h-14 px-10 text-lg font-semibold">
                Start Your Free Trial
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-primary" />
              <span className="font-semibold">Fresh Guard AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Fresh Guard AI. Revolutionizing agricultural preservation.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
