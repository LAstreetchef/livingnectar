import { useState } from "react";
import { X, TreePalm } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import nectarJarImage from "@assets/Nectar-Jar-scaled_1769469949415.png";

export function FloatingBuyWidget() {
  const [isVisible, setIsVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  if (!isVisible) {
    return (
      <div className="fixed bottom-6 right-6 z-[9999]">
        <Button
          size="icon"
          className="rounded-full shadow-lg bg-accent text-accent-foreground border-accent-border"
          onClick={() => setIsVisible(true)}
          aria-label="Open buy widget"
          data-testid="button-show-buy-widget"
        >
          <TreePalm className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  return (
    <div
      className="fixed bottom-6 right-6 z-[9999] flex flex-col items-center gap-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid="widget-floating-buy"
    >
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setIsVisible(false)}
        className="absolute -top-2 -right-2 z-10 rounded-full shadow-md transition-opacity duration-200"
        style={{ opacity: isHovered ? 1 : 0, visibility: isHovered ? 'visible' : 'hidden' }}
        aria-label="Close buy widget"
        data-testid="button-close-buy-widget"
      >
        <X className="h-3 w-3" />
      </Button>
      
      <Card className="shadow-xl border-0">
        <CardContent className="p-3 flex flex-col items-center gap-2">
          <div className="relative h-20 w-20 overflow-hidden rounded-xl bg-muted">
            <img
              src={nectarJarImage}
              alt="Living Nectar Jar"
              className="h-full w-full object-contain"
              data-testid="img-buy-widget-product"
            />
          </div>
          <Button size="sm" asChild className="bg-accent text-accent-foreground border-accent-border">
            <a
              href="https://livingnectar.com/shop"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-buy-now"
            >
              <TreePalm className="h-3.5 w-3.5" />
              Buy Now!
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
