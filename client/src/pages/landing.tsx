import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Sparkles, 
  Heart, 
  Moon, 
  Zap, 
  ChevronLeft, 
  ChevronRight,
  Star,
  Leaf,
  ShieldCheck
} from "lucide-react";
import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import nectarJarImage from "@assets/Nectar-Jar-scaled_1769465227547.png";

const benefits = [
  {
    icon: Sparkles,
    title: "Reduce Carb Cravings",
    description: "Sustain glucose levels without spiking or crashing. Living Nectar's natural sugar composition keeps you balanced.",
  },
  {
    icon: Heart,
    title: "Support Gut Health",
    description: "Prebiotic sugars promote regularity and calm the mind through the gut-brain connection.",
  },
  {
    icon: Moon,
    title: "Restful Sleep & Recovery",
    description: "Promote brain health by reducing nighttime cortisol for deeper, more restorative sleep.",
  },
  {
    icon: Zap,
    title: "Boost Energy & Endurance",
    description: "Nutrient-rich sugar that fuels muscle activity and mental focus throughout your day.",
  },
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

export default function LandingPage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const { toast } = useToast();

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

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    subscribeeMutation.mutate({ email, firstName: firstName || undefined, lastName: lastName || undefined });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-2">
              <Leaf className="h-6 w-6 text-primary" />
              <span className="font-serif text-xl font-semibold text-foreground">Living Nectar</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#benefits" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-benefits">Benefits</a>
              <a href="#reviews" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-reviews">Reviews</a>
              <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-faq">FAQ</a>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button asChild data-testid="button-admin-login">
                <a href="/api/login">Admin Login</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-accent/5 to-background" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Text */}
            <div className="space-y-6">
              <Badge variant="secondary" className="gap-1">
                <ShieldCheck className="h-3 w-3" />
                100% Natural & Sustainable
              </Badge>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Ancient Sugar with{" "}
                <span className="text-primary">Superpowers</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Collected drop-by-drop, Living Nectar delivers a rare balance of sweetness and nourishment. 
                Its naturally occurring B vitamins, mineral salts, and prebiotic sugars work in harmony 
                with your body to sustain focus, soothe digestion, and keep your energy steady.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild data-testid="button-buy-now">
                  <a href="https://www.livingnectar.com/shop" target="_blank" rel="noopener noreferrer">
                    Buy Now
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild data-testid="button-learn-more">
                  <a href="#benefits">Learn More</a>
                </Button>
              </div>
              <div className="flex items-center gap-6 pt-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">Over 5,000 years of tradition</span>
              </div>
            </div>

            {/* Right Column - Product Image */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-accent/20 to-transparent rounded-full blur-3xl scale-110" />
                <img
                  src={nectarJarImage}
                  alt="Living Nectar Jar"
                  className="relative w-80 lg:w-96 drop-shadow-2xl hover:scale-105 transition-transform duration-500"
                  data-testid="img-product-hero"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-16 lg:py-24 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Enjoy Sweetness, Heal Food Trauma
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Refined "white" sugar has fueled the rise of diabetes and obesity. Living Nectar is older than sugar cane itself—real sugar packed with vital nutrients.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="reviews" className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              What Our Customers Say
            </h2>
          </div>
          <div className="relative">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8 lg:p-12">
                <div className="flex justify-center mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                  ))}
                </div>
                <blockquote className="text-center text-lg text-foreground mb-6 italic min-h-[120px] flex items-center justify-center" data-testid="text-testimonial-quote">
                  "{testimonials[currentTestimonial].quote}"
                </blockquote>
                <div className="text-center">
                  <p className="font-semibold text-foreground" data-testid="text-testimonial-author">
                    {testimonials[currentTestimonial].author}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {testimonials[currentTestimonial].title}
                  </p>
                </div>
              </CardContent>
            </Card>
            
            {/* Navigation */}
            <div className="flex items-center justify-center gap-4 mt-6">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                data-testid="button-testimonial-prev"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex gap-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentTestimonial(index)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentTestimonial ? "bg-primary" : "bg-muted"
                    }`}
                    data-testid={`button-testimonial-dot-${index}`}
                  />
                ))}
              </div>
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

      {/* FAQ Section */}
      <section id="faq" className="py-16 lg:py-24 bg-card/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
              Frequently Asked Questions
            </h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="bg-card rounded-md border px-4">
                <AccordionTrigger className="text-left font-medium" data-testid={`accordion-faq-${index}`}>
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-primary/10 via-accent/10 to-background">
            <CardContent className="p-8 lg:p-12 text-center">
              <Leaf className="h-10 w-10 text-primary mx-auto mb-4" />
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-2">
                Subscribe For Exclusive Offers
              </h2>
              <p className="text-muted-foreground mb-6">
                Join our email list for recipes, discounts, new product releases and special offers.
              </p>
              <form onSubmit={handleSubscribe} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    type="text"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    data-testid="input-subscribe-firstname"
                  />
                  <Input
                    type="text"
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    data-testid="input-subscribe-lastname"
                  />
                </div>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-subscribe-email"
                />
                <Button type="submit" className="w-full" disabled={subscribeeMutation.isPending} data-testid="button-subscribe">
                  {subscribeeMutation.isPending ? "Subscribing..." : "Subscribe"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-primary" />
              <span className="font-serif font-semibold text-foreground">Living Nectar</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Living Nectar. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
