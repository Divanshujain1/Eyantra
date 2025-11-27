import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Camera, Gauge, Wifi, Shield, TrendingDown } from "lucide-react";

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
      <section className="container mx-auto px-4 py-20 animate-fade-in">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            A.G.R.O - AI-Powered Agricultural Innovation
          </div>
          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            Dual-Sensor Spoilage Detection,{" "}
            <span className="gradient-primary bg-clip-text text-transparent">
              Automated Sorting
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Revolutionary AI-powered system combining vision detection with gas sensors
            to identify produce spoilage before it's visible. Preserve freshness, reduce waste.
          </p>
          <div className="flex flex-wrap gap-4 justify-center pt-6">
            <Link to="/register">
              <Button size="lg" className="gradient-primary text-white shadow-glow">
                Get Started Free
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline">
                View Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12 animate-slide-up">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Fresh Guard AI?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Cutting-edge technology designed specifically for small-scale farmers and FPOs
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-scale-in">
          <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-glow">
            <CardContent className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Camera className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">AI Vision Detection</h3>
              <p className="text-muted-foreground">
                Surface-level spoilage detection using advanced computer vision trained on Indian crops
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-secondary/50 transition-all duration-300 hover:shadow-glow">
            <CardContent className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Gauge className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold">Gas Sensor Array</h3>
              <p className="text-muted-foreground">
                Detects H₂S, VOCs, and ethylene to identify internal rot before visible signs
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-accent/50 transition-all duration-300 hover:shadow-glow">
            <CardContent className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                <Wifi className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold">IoT Real-Time Alerts</h3>
              <p className="text-muted-foreground">
                Instant notifications on quality, temperature, and humidity via mobile app
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-success/50 transition-all duration-300 hover:shadow-glow">
            <CardContent className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-success" />
              </div>
              <h3 className="text-xl font-semibold">UV-C Sterilization</h3>
              <p className="text-muted-foreground">
                Active preservation system extends shelf life by up to 3 days
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-glow">
            <CardContent className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Cost-Effective</h3>
              <p className="text-muted-foreground">
                Affordable at ₹8,000–10,000, solar compatible, and DIY-repairable
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-secondary/50 transition-all duration-300 hover:shadow-glow">
            <CardContent className="p-6 space-y-4">
              <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Leaf className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold">Sustainable</h3>
              <p className="text-muted-foreground">
                Spoiled produce collected for compost, bio-energy, or value-added products
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="gradient-hero text-white">
          <CardContent className="p-12">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="space-y-2">
                <div className="text-4xl md:text-5xl font-bold">&gt;90%</div>
                <div className="text-white/90">Detection Accuracy</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl md:text-5xl font-bold">3 Days</div>
                <div className="text-white/90">Extended Shelf Life</div>
              </div>
              <div className="space-y-2">
                <div className="text-4xl md:text-5xl font-bold">₹8-10K</div>
                <div className="text-white/90">Affordable Pricing</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="border-2 border-primary/20">
          <CardContent className="p-12 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Reduce Waste & Increase Profits?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join farmers across India using Fresh Guard AI to preserve freshness and optimize sorting
            </p>
            <Link to="/register">
              <Button size="lg" className="gradient-primary text-white shadow-glow">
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
