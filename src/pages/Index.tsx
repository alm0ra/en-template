import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Code, CreditCard, Blocks, Languages } from "lucide-react";

const features = [
  {
    icon: Blocks,
    title: "40+ Ready Components",
    description: "A complete set of shadcn/ui components with full LTR support",
  },
  {
    icon: Languages,
    title: "Full Localization",
    description: "Internationalized date handling, modern typography, clean design",
  },
  {
    icon: Code,
    title: "Useful Utilities",
    description: "Phone and card validation, ready-made forms with Zod",
  },
  {
    icon: CreditCard,
    title: "Payment Infrastructure",
    description: "Integration with multiple international payment gateways",
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background" dir="ltr">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-6">

        {/* Header */}
        <header className="flex items-center justify-between py-6">
          <span className="text-sm text-muted-foreground">fardino-template</span>
        </header>

        {/* Hero */}
        <main className="flex flex-1 flex-col justify-center py-16">
          <div className="space-y-6">
            <div className="space-y-3">
              <Badge variant="secondary" className="font-normal">Version 2.0</Badge>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Fardino
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Edit this page and build your project.
              </p>
            </div>

            <Separator />

            {/* Features */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <feature.icon className="mb-3 h-5 w-5 text-muted-foreground transition-colors group-hover:text-foreground" />
                  <h3 className="text-sm font-medium">{feature.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="py-6 text-center text-xs text-muted-foreground">
          Built with React, TypeScript, and shadcn/ui
        </footer>

      </div>
    </div>
  );
};

export default Index;
