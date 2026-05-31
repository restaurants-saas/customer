import Link from "next/link";
import {
  ArrowRightIcon,
  QrCodeIcon,
  UtensilsCrossedIcon,
  LayoutDashboardIcon,
  SmartphoneIcon,
  ImageIcon,
  UsersIcon,
  TableIcon,
  ShieldCheckIcon,
  StarIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: QrCodeIcon,
    title: "QR menus in minutes",
    description:
      "Generate a main QR and per-table codes. Diners scan and browse instantly — no app, no download.",
  },
  {
    icon: LayoutDashboardIcon,
    title: "One simple dashboard",
    description:
      "Manage categories, dishes, tables, and staff from a single, fast control panel.",
  },
  {
    icon: ImageIcon,
    title: "Beautiful item photos",
    description:
      "Upload multiple images per dish with a primary cover. Your menu looks the part.",
  },
  {
    icon: SmartphoneIcon,
    title: "Built for phones",
    description:
      "The diner experience is mobile-first with live search and category filters.",
  },
  {
    icon: UsersIcon,
    title: "Role-based access",
    description:
      "Owners, admins, staff, and viewers — everyone gets exactly the access they need.",
  },
  {
    icon: TableIcon,
    title: "Per-table tracking",
    description:
      "Each table gets a unique code you can regenerate any time you reprint.",
  },
];

const SHOWCASE: {
  name: string;
  slug: string;
  cuisine: string;
  rating: number;
  accent: string;
}[] = [
  {
    name: "The Olive Branch",
    slug: "the-olive-branch",
    cuisine: "Mediterranean",
    rating: 4.8,
    accent: "from-orange-500/20 to-amber-500/10",
  },
  {
    name: "Sakura Ramen House",
    slug: "sakura-ramen-house",
    cuisine: "Japanese",
    rating: 4.9,
    accent: "from-rose-500/20 to-pink-500/10",
  },
  {
    name: "Casa Verde",
    slug: "casa-verde",
    cuisine: "Mexican",
    rating: 4.7,
    accent: "from-emerald-500/20 to-lime-500/10",
  },
];

const STATS = [
  { value: "2,400+", label: "Restaurants" },
  { value: "1.8M", label: "Menus scanned" },
  { value: "180k", label: "Dishes listed" },
  { value: "99.9%", label: "Uptime" },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <UtensilsCrossedIcon className="size-4" />
            </span>
            MenuQR
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#showcase" className="hover:text-foreground">
              Showcase
            </a>
            <a href="#how" className="hover:text-foreground">
              How it works
            </a>
          </nav>
          <Button asChild>
            <Link href="/login">
              Restaurant login
              <ArrowRightIcon className="size-4" />
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-primary/10 via-background to-background" />
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <div className="mx-auto max-w-3xl text-center">
              <Badge variant="secondary" className="mb-4">
                <StarIcon className="size-3" />
                The modern QR menu platform
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
                Your menu, one scan away.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground text-pretty">
                MenuQR turns your restaurant menu into a fast, beautiful digital
                experience. Manage everything from one dashboard and let diners
                browse by scanning a QR code at their table.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" asChild>
                  <Link href="/login">
                    Get started
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/menu/the-olive-branch">View a live menu</Link>
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-2xl font-bold sm:text-3xl">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t bg-muted/30 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight">
                Everything you need to run a digital menu
              </h2>
              <p className="mt-3 text-muted-foreground">
                Powerful for owners, effortless for diners.
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <Card key={f.title}>
                  <CardContent className="space-y-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <f.icon className="size-5" />
                    </div>
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {f.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase */}
        <section id="showcase" className="py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight">
                Loved by restaurants everywhere
              </h2>
              <p className="mt-3 text-muted-foreground">
                Join thousands of venues serving up digital menus.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {SHOWCASE.map((r) => (
                <Link key={r.slug} href={`/menu/${r.slug}`} className="group">
                  <Card className="overflow-hidden pt-0 transition-shadow group-hover:shadow-md">
                    <div
                      className={`flex aspect-video items-center justify-center bg-linear-to-br ${r.accent}`}
                    >
                      <UtensilsCrossedIcon className="size-10 text-foreground/40" />
                    </div>
                    <CardContent className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{r.name}</h3>
                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                          <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
                          {r.rating}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{r.cuisine}</p>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                        View menu
                        <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-t bg-muted/30 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight">
                Up and running in three steps
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  n: "1",
                  title: "Build your menu",
                  desc: "Add categories and dishes with photos and prices in the dashboard.",
                },
                {
                  n: "2",
                  title: "Print your QR codes",
                  desc: "Generate a main code and per-table codes, then print and place them.",
                },
                {
                  n: "3",
                  title: "Diners scan & browse",
                  desc: "Guests open your live menu instantly — search, filter, and explore.",
                },
              ].map((step) => (
                <div key={step.n} className="rounded-xl border bg-background p-6">
                  <div className="flex size-9 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                    {step.n}
                  </div>
                  <h3 className="mt-4 font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
              <ShieldCheckIcon className="mx-auto size-10 opacity-90" />
              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                Ready to modernise your menu?
              </h2>
              <p className="mx-auto mt-3 max-w-xl opacity-90">
                Sign in to your restaurant dashboard and publish your first QR
                menu today.
              </p>
              <Button size="lg" variant="secondary" asChild className="mt-6">
                <Link href="/login">
                  Go to dashboard
                  <ArrowRightIcon className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <UtensilsCrossedIcon className="size-3.5" />
            </span>
            <span className="font-medium text-foreground">MenuQR</span>
            <span>© 2026</span>
          </div>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-foreground">
              Restaurant login
            </Link>
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
