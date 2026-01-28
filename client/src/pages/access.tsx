import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Leaf, Lock, ArrowRight } from "lucide-react";

export default function AccessPage() {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const { toast } = useToast();
  
  const getReturnUrl = () => {
    const params = new URLSearchParams(searchString);
    const returnTo = params.get('returnTo');
    return returnTo && returnTo.startsWith('/') ? returnTo : '/dashboard';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/access/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      if (response.ok) {
        const returnUrl = getReturnUrl();
        toast({
          title: "Access granted",
          description: returnUrl === '/progress' ? "Welcome to the progress tracker!" : "Welcome to the dashboard!",
        });
        setLocation(returnUrl);
      } else {
        const data = await response.json();
        toast({
          title: "Invalid code",
          description: data.message || "Please check your access code and try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify access code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center shadow-lg">
            <Leaf className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-serif" data-testid="text-access-title">Living Nectar</CardTitle>
          <CardDescription data-testid="text-access-description">Enter your access code to continue to the dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="code" className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" />
                Access Code
              </Label>
              <Input
                id="code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="text-center text-2xl tracking-[0.5em] font-mono"
                data-testid="input-access-code"
                autoFocus
              />
            </div>
            <Button
              type="submit"
              className="w-full gap-2"
              disabled={code.length !== 6 || isLoading}
              data-testid="button-submit-code"
            >
              {isLoading ? "Verifying..." : "Access Dashboard"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
