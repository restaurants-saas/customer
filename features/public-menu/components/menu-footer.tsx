/**
 * Public menu footer. The legal links are placeholders (no legal pages exist yet)
 * and point at "#".
 */
export function MenuFooter({ restaurantName }: { restaurantName?: string }) {
  const name = restaurantName ?? "Restaurant";
  const year = 2024;

  return (
    <footer className="mt-8 border-t bg-background">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-lg font-semibold text-primary">{name}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            © {year} {name} Restaurant. Powered by MenuQR.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <a href="#" className="transition-colors hover:text-foreground">
            Privacy Policy
          </a>
          <a href="#" className="transition-colors hover:text-foreground">
            Terms of Service
          </a>
          <a href="#" className="transition-colors hover:text-foreground">
            Contact Us
          </a>
        </nav>
      </div>
    </footer>
  );
}
