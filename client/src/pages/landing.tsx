import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ThemeToggle } from "@/components/theme-toggle";
import { FloatingBuyWidget } from "@/components/floating-buy-widget";
import { 
  Sparkles, 
  Heart, 
  Moon, 
  Zap, 
  ChevronLeft, 
  ChevronRight,
  Star,
  Leaf,
  ShieldCheck,
  Droplets,
  TreePalm,
  Users,
  Award
} from "lucide-react";
import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import nectarJarImage from "@assets/Nectar-Jar-scaled_1769465227547.png";
import jungleHeroImage from "@/assets/images/jungle-hero.jpg";
import palmHarvestImage from "@/assets/images/palm-harvest.jpg";
import nectarDripImage from "@/assets/images/nectar-drip.jpg";
import jungleVillageImage from "@/assets/images/jungle-village.jpg";
import palmLeavesImage from "@/assets/images/palm-leaves.jpg";
import palmForestImage from "@/assets/images/palm-forest.jpg";
import harvestTraditionImage from "@/assets/images/harvest-tradition.jpg";

const benefits = [
  {
    icon: Sparkles,
    title: "Reduce Carb Cravings",
    description: "Sustain glucose levels without spiking or crashing. Living Nectar's natural sugar composition keeps you balanced.",
    image: nectarDripImage,
  },
  {
    icon: Heart,
    title: "Support Gut Health",
    description: "Prebiotic sugars promote regularity and calm the mind through the gut-brain connection.",
    image: palmLeavesImage,
  },
  {
    icon: Moon,
    title: "Restful Sleep & Recovery",
    description: "Promote brain health by reducing nighttime cortisol for deeper, more restorative sleep.",
    image: jungleVillageImage,
  },
  {
    icon: Zap,
    title: "Boost Energy & Endurance",
    description: "Nutrient-rich sugar that fuels muscle activity and mental focus throughout your day.",
    image: palmForestImage,
  },
];

const galleryImages = [
  { src: palmHarvestImage, alt: "Traditional palm harvesting", caption: "Hand-Tapped from Ancient Palms" },
  { src: nectarDripImage, alt: "Golden nectar flowing", caption: "Pure Golden Nectar" },
  { src: palmForestImage, alt: "Palmyra palm forest", caption: "Wild Palmyra Forests" },
  { src: harvestTraditionImage, alt: "Traditional harvesting methods", caption: "5,000 Years of Tradition" },
  { src: jungleVillageImage, alt: "Jungle village", caption: "Sustainable Communities" },
  { src: palmLeavesImage, alt: "Tropical palm leaves", caption: "Nature's Bounty" },
];

const testimonials = [
  {
    quote: "Taking Living Nectar has been a transformative addition to my health routine. It helped regulate my blood sugar levels, naturally curbing my appetite and supporting balanced energy.",
    author: "Evangelista Sibrian",
    title: "Top Holistic Full-Spectrum Doula, Los Angeles",
  },
  {
    quote: "This has been amazing for me. Balanced my blood sugar levels and I no longer crave sweet things all the time and also has helped my very bad sleep pattern. Truly amazing!",
    author: "Paula",
    title: "Verified Customer",
  },
  {
    quote: "I find Living Nectar helps me concentrate better at work and also gives me energy throughout the day. I have it with a smoothie for breakfast every morning. Highly Recommended!",
    author: "Anna C.",
    title: "Verified Customer",
  },
  {
    quote: "Best sugar I've found. Favorite application: sprinkled on the foam of a cappuccino or latte. The flavor brings a different dimension to my coffee. I'm spoiled now.",
    author: "Christian",
    title: "Coffee Enthusiast",
  },
  {
    quote: "In a career where steady hands are non-negotiable, Living Nectar keeps my blood sugar steady all day without the usual mid-day crash. My favorite way is sprinkled on Greek yogurt with berries.",
    author: "Karl",
    title: "Professional",
  },
];

const faqs = [
  {
    question: "What Is Living Nectar?",
    answer: "Living Nectar is a naturally sweet, minimally processed nectar harvested from Palmyra (neera) blossoms in Southern India. Promoted as 'Ancient Sugar with Superpowers,' Living Nectar is naturally rich in B vitamins—particularly B12—as well as prebiotic sugars, and mineral salts, offering both sweetness and nourishment.",
  },
  {
    question: "How Is Living Nectar Different?",
    answer: "Unlike refined sugars or artificial sweeteners, Living Nectar is both unrefined and naturally fermented, unlocking its prebiotic benefits. It's low-GI, keto-friendly, and promotes sustained, crash-free energy. It helps curb sugar cravings while supporting gut health and liver function.",
  },
  {
    question: "Where Does Living Nectar Come From?",
    answer: "Harvested from the blossoms of Palmyra trees in Southern India, our nectar is wild-fermented and nurtured by a women-owned collective employing sustainable, traditional methods—hand-stirring, open-fire drying, and pesticide-free harvesting.",
  },
  {
    question: "What Are The Benefits?",
    answer: "Living Nectar is more than just a sweetener—it's a nutrient-dense, functional food. Naturally rich in B vitamins (including 100% RDA of B12), mineral salts, and prebiotic sugars, it helps nourish your gut, supports liver health, and promotes steady energy without the crash of refined sugar.",
  },
  {
    question: "How Do I Use Living Nectar?",
    answer: "Add 1 to 2 teaspoons to coffee, matcha, cacao, chai, or smoothies for natural sweetness. It blends beautifully into granola, oatmeal, yogurt, baked goods, or energy bites. For a calming nighttime ritual, stir a teaspoon into warm water or herbal tea before bed.",
  },
  {
    question: "What Does Living Nectar Taste Like?",
    answer: "Living Nectar's flavor is rich, smooth, and layered—with notes of caramel, molasses, toffee, and cocoa. It brings warmth and depth to drinks and recipes without overpowering other flavors.",
  },
];

function WaveDivider({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  return (
    <div className={`w-full overflow-hidden ${flip ? "rotate-180" : ""} ${className}`}>
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-16 md:h-24">
        <path 
          d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" 
          fill="currentColor"
          opacity=".25"
        />
        <path 
          d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" 
          fill="currentColor"
          opacity=".5"
        />
        <path 
          d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,165.9-47.09,248.8-69.3V0Z" 
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

function LeafDecoration({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute pointer-events-none opacity-20 ${className}`}>
      <svg viewBox="0 0 100 150" className="w-24 h-36 text-primary">
        <path 
          d="M50 0 C30 30 10 60 10 90 C10 120 30 150 50 150 C70 150 90 120 90 90 C90 60 70 30 50 0 Z" 
          fill="currentColor"
        />
        <path 
          d="M50 20 L50 140" 
          stroke="currentColor" 
          strokeWidth="2" 
          fill="none"
          opacity="0.5"
        />
      </svg>
    </div>
  );
}

export default function LandingPage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const { toast } = useToast();
  const [isVisible, setIsVisible] = useState<{ [key: string]: boolean }>({});

  const subscribeeMutation = useMutation({
    mutationFn: async (data: { email: string; firstName?: string; lastName?: string }) => {
      return apiRequest("POST", "/api/subscribers", data);
    },
    onSuccess: () => {
      toast({ title: "Success!", description: "You've been added to our mailing list." });
      setEmail("");
      setFirstName("");
      setLastName("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to subscribe. Please try again.", variant: "destructive" });
    },
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible((prev) => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    const sections = document.querySelectorAll("[data-animate]");
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    subscribeeMutation.mutate({ email, firstName: firstName || undefined, lastName: lastName || undefined });
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Navigation - Jungle Green Sticky Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-primary/95 backdrop-blur-md border-b border-primary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-2">
              <TreePalm className="h-7 w-7 text-accent" />
              <span className="font-serif text-xl font-semibold text-primary-foreground" data-testid="text-nav-brand">Living Nectar</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#story" className="text-sm text-primary-foreground/80 transition-colors" data-testid="link-story">Our Story</a>
              <a href="#benefits" className="text-sm text-primary-foreground/80 transition-colors" data-testid="link-benefits">Benefits</a>
              <a href="#reviews" className="text-sm text-primary-foreground/80 transition-colors" data-testid="link-reviews">Reviews</a>
              <a href="#faq" className="text-sm text-primary-foreground/80 transition-colors" data-testid="link-faq">FAQ</a>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Button variant="secondary" size="sm" asChild className="bg-accent text-accent-foreground border-accent-border">
                <a href="https://www.livingnectar.com/shop" target="_blank" rel="noopener noreferrer" data-testid="button-nav-shop">
                  Shop Now
                </a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Full Screen with Jungle Background */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Background Image with Dark Wash */}
        <div className="absolute inset-0">
          <img 
            src={jungleHeroImage} 
            alt="Tropical jungle canopy" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        </div>
        
        {/* Floating Leaf Decorations */}
        <LeafDecoration className="top-24 left-8 animate-pulse" />
        <LeafDecoration className="top-40 right-12 scale-75 animate-pulse delay-500" />
        <LeafDecoration className="bottom-32 left-16 scale-50 animate-pulse delay-1000" />

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Text */}
            <div className="text-center lg:text-left space-y-6">
              <Badge variant="secondary" className="gap-1 bg-accent/20 text-accent border-accent/30 backdrop-blur-sm" data-testid="badge-hero">
                <Leaf className="h-3 w-3" />
                Wild-Harvested from Ancient Palms
              </Badge>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-tight" data-testid="text-hero-headline">
                Pure Fermented{" "}
                <span className="text-accent">Palmyra</span>{" "}
                Blossom Nectar
              </h1>
              <p className="text-lg md:text-xl text-white/90 max-w-xl font-light" data-testid="text-hero-description">
                Nature's Ancient Superfood — Wild-Harvested, Naturally Fermented, Alive with Probiotics. 
                A 5,000-year tradition from the jungles of Southern India.
              </p>
              <p className="font-serif text-accent italic text-lg" data-testid="text-hero-tagline">
                "From Ancient Palms to Your Table"
              </p>
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <Button size="lg" asChild className="bg-accent text-accent-foreground border-accent-border">
                  <a href="https://www.livingnectar.com/shop" target="_blank" rel="noopener noreferrer" data-testid="button-hero-shop">
                    Discover the Nectar
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-white/40 text-white backdrop-blur-sm" data-testid="button-hero-learn">
                  <a href="#story" data-testid="link-hero-story">Our Story</a>
                </Button>
              </div>
              <div className="flex items-center gap-6 pt-4 justify-center lg:justify-start">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                  ))}
                </div>
                <span className="text-sm text-white/80" data-testid="text-hero-trust">Trusted by 10,000+ wellness enthusiasts</span>
              </div>
            </div>

            {/* Right Column - Product Image */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-accent/30 via-primary/20 to-transparent rounded-full blur-3xl scale-125" />
                <img
                  src={nectarJarImage}
                  alt="Living Nectar Jar"
                  className="relative w-72 md:w-80 lg:w-96 drop-shadow-2xl"
                  data-testid="img-product-hero"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <a 
          href="#story" 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce"
          data-testid="link-scroll-indicator"
          aria-label="Scroll to content"
        >
          <div className="w-8 h-12 rounded-full border-2 border-white/40 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 bg-white/60 rounded-full animate-pulse" />
          </div>
        </a>
      </section>

      {/* Wave Divider */}
      <div className="bg-primary text-background -mt-1">
        <WaveDivider />
      </div>

      {/* Story Section - Visual Harvest Journey */}
      <section id="story" className="py-16 lg:py-24 bg-background relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <img src={palmLeavesImage} alt="" className="w-full h-full object-cover" />
        </div>
        
        <div 
          id="story-section" 
          data-animate 
          className={`relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible["story-section"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 gap-1" data-testid="badge-story">
              <TreePalm className="h-3 w-3" />
              Our Heritage
            </Badge>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6" data-testid="text-story-headline">
              A 5,000-Year Journey
            </h2>
            <p className="text-muted-foreground max-w-3xl mx-auto text-lg" data-testid="text-story-description">
              From the ancient palmyra forests of Southern India, where generations of harvesters have perfected 
              the art of collecting nature's most precious nectar.
            </p>
          </div>

          {/* Image Gallery Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryImages.map((image, index) => (
              <div 
                key={index} 
                className="relative overflow-hidden rounded-md"
              >
                <img 
                  src={image.src} 
                  alt={image.alt}
                  className="w-full h-48 md:h-64 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <p className="absolute bottom-3 left-3 right-3 text-white font-serif text-sm md:text-base" data-testid={`text-gallery-caption-${index}`}>
                  {image.caption}
                </p>
              </div>
            ))}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
            {[
              { icon: TreePalm, value: "5,000+", label: "Years of Tradition", id: "tradition" },
              { icon: Users, value: "100+", label: "Women Harvesters", id: "harvesters" },
              { icon: Droplets, value: "100%", label: "Naturally Fermented", id: "fermented" },
              { icon: Award, value: "B12", label: "Rich in Vitamins", id: "vitamins" },
            ].map((stat, index) => (
              <Card key={index} className="border-0 shadow-md bg-card/80 backdrop-blur-sm" data-testid={`card-stat-${stat.id}`}>
                <CardContent className="p-6 text-center">
                  <stat.icon className="h-8 w-8 text-accent mx-auto mb-3" />
                  <p className="font-serif text-2xl md:text-3xl font-bold text-foreground" data-testid={`text-stat-value-${stat.id}`}>{stat.value}</p>
                  <p className="text-sm text-muted-foreground" data-testid={`text-stat-label-${stat.id}`}>{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Wave Divider */}
      <div className="bg-background text-primary">
        <WaveDivider flip />
      </div>

      {/* Benefits Section with Images */}
      <section id="benefits" className="py-16 lg:py-24 bg-primary relative">
        <div 
          id="benefits-section" 
          data-animate 
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible["benefits-section"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 gap-1 bg-accent/20 text-accent border-accent/30" data-testid="badge-benefits">
              <Sparkles className="h-3 w-3" />
              The Benefits
            </Badge>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-6" data-testid="text-benefits-headline">
              Sweetness That Nourishes
            </h2>
            <p className="text-primary-foreground/80 max-w-2xl mx-auto text-lg" data-testid="text-benefits-description">
              Refined sugar depletes your body. Living Nectar is the ancient alternative—packed with nutrients 
              that work with your body, not against it.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="relative overflow-hidden rounded-md"
              >
                <img 
                  src={benefit.image} 
                  alt={benefit.title}
                  className="w-full h-72 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-accent/20 backdrop-blur-sm flex items-center justify-center">
                      <benefit.icon className="h-5 w-5 text-accent" />
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-white" data-testid={`text-benefit-title-${index}`}>{benefit.title}</h3>
                  </div>
                  <p className="text-white/80" data-testid={`text-benefit-description-${index}`}>{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wave Divider */}
      <div className="bg-primary text-background">
        <WaveDivider />
      </div>

      {/* Full-width Immersive Photo Strip */}
      <section className="relative h-96 md:h-[500px] overflow-hidden">
        <img 
          src={palmForestImage} 
          alt="Palmyra palm forest panorama"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-4">
            <p className="font-serif text-3xl md:text-4xl lg:text-5xl text-white font-light mb-4 max-w-3xl" data-testid="text-quote-main">
              "Where ancient palms meet the morning mist, 
              nature creates its most precious gift."
            </p>
            <p className="text-accent font-serif italic text-lg" data-testid="text-quote-attribution">— The Harvesters' Blessing</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section with Jungle Background */}
      <section id="reviews" className="py-16 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img src={jungleVillageImage} alt="" className="w-full h-full object-cover" />
        </div>
        
        <div 
          id="reviews-section" 
          data-animate 
          className={`relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible["reviews-section"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 gap-1" data-testid="badge-testimonials">
              <Star className="h-3 w-3" />
              Testimonials
            </Badge>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4" data-testid="text-testimonials-headline">
              Loved by Thousands
            </h2>
          </div>
          
          <div className="relative">
            <Card className="border-0 shadow-xl bg-card/90 backdrop-blur-sm">
              <CardContent className="p-8 lg:p-12">
                <div className="flex justify-center mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-6 w-6 fill-accent text-accent" />
                  ))}
                </div>
                <blockquote className="text-center text-lg md:text-xl text-foreground mb-8 italic min-h-[120px] flex items-center justify-center font-serif" data-testid="text-testimonial-quote">
                  "{testimonials[currentTestimonial].quote}"
                </blockquote>
                <div className="text-center">
                  <p className="font-semibold text-foreground text-lg" data-testid="text-testimonial-author">
                    {testimonials[currentTestimonial].author}
                  </p>
                  <p className="text-muted-foreground" data-testid="text-testimonial-title">
                    {testimonials[currentTestimonial].title}
                  </p>
                </div>
              </CardContent>
            </Card>
            
            {/* Navigation */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                data-testid="button-testimonial-prev"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground" data-testid="text-testimonial-count">
                {currentTestimonial + 1} / {testimonials.length}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)}
                data-testid="button-testimonial-next"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Wave Divider */}
      <div className="bg-background text-card">
        <WaveDivider flip />
      </div>

      {/* FAQ Section */}
      <section id="faq" className="py-16 lg:py-24 bg-card relative">
        <div 
          id="faq-section" 
          data-animate 
          className={`max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${isVisible["faq-section"] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 gap-1" data-testid="badge-faq">
              <ShieldCheck className="h-3 w-3" />
              FAQ
            </Badge>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4" data-testid="text-faq-headline">
              Questions & Answers
            </h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="bg-background rounded-md border px-4 shadow-sm">
                <AccordionTrigger className="text-left font-medium font-serif text-lg" data-testid={`accordion-faq-${index}`}>
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed" data-testid={`text-faq-answer-${index}`}>
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Newsletter Section with Jungle Background */}
      <section className="py-16 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={palmLeavesImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-primary/90" />
        </div>
        
        <div className="relative max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <TreePalm className="h-12 w-12 text-accent mx-auto mb-6" />
            <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-primary-foreground mb-4" data-testid="text-newsletter-headline">
              Join the Wellness Circle
            </h2>
            <p className="text-primary-foreground/80 mb-8 text-lg" data-testid="text-newsletter-description">
              Get recipes, exclusive offers, and wellness tips delivered to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-4 max-w-md mx-auto">
              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  type="text"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                  data-testid="input-subscribe-firstname"
                />
                <Input
                  type="text"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                  data-testid="input-subscribe-lastname"
                />
              </div>
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                data-testid="input-subscribe-email"
              />
              <Button 
                type="submit" 
                className="w-full bg-accent text-accent-foreground border-accent-border" 
                disabled={subscribeeMutation.isPending} 
                data-testid="button-subscribe"
              >
                {subscribeeMutation.isPending ? "Subscribing..." : "Subscribe Now"}
              </Button>
            </form>
            <p className="text-sm text-primary-foreground/60 mt-4" data-testid="text-newsletter-disclaimer">
              No spam, ever. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-primary border-t border-primary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <TreePalm className="h-6 w-6 text-accent" />
              <span className="font-serif text-xl font-semibold text-primary-foreground" data-testid="text-footer-brand">Living Nectar</span>
            </div>
            <div className="flex items-center gap-6">
              <a href="#story" className="text-sm text-primary-foreground/70 transition-colors" data-testid="link-footer-story">Our Story</a>
              <a href="#benefits" className="text-sm text-primary-foreground/70 transition-colors" data-testid="link-footer-benefits">Benefits</a>
              <a href="#reviews" className="text-sm text-primary-foreground/70 transition-colors" data-testid="link-footer-reviews">Reviews</a>
              <a href="#faq" className="text-sm text-primary-foreground/70 transition-colors" data-testid="link-footer-faq">FAQ</a>
            </div>
            <p className="text-sm text-primary-foreground/60" data-testid="text-footer-copyright">
              © {new Date().getFullYear()} Living Nectar. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      <FloatingBuyWidget />
    </div>
  );
}
