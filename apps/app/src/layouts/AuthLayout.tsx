import { Outlet } from "react-router-dom";

type Props = {
  variant?: "split" | "centered";
};

const year = new Date().getFullYear();

function Logo({ className = "h-10 w-auto" }: { className?: string }) {
  return <img src="/images/logo.svg" alt="Agreega" className={className} />;
}

export function AuthLayout({ variant = "split" }: Props) {
  if (variant === "centered") {
    return (
      <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#252b30] bg-[url('/images/login-background.png')] bg-cover bg-center px-4 py-8">
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative z-10 flex w-full max-w-md flex-col items-center">
          <Logo className="mb-8 h-16 w-auto" />

          <section className="w-full rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
            <Outlet />
          </section>

          <footer className="mt-8 text-center text-xs text-white/70">
            © {year} Agreega
          </footer>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen bg-background">
      <section className="relative hidden flex-1 items-center justify-center overflow-hidden bg-[#252b30] bg-[url('/images/login-background.png')] bg-cover bg-center md:flex">
        <div className="absolute inset-0 bg-black/45" />

        <Logo className="relative z-10 h-20 w-auto" />
      </section>

      <section className="flex min-h-screen w-full flex-col items-center justify-center px-5 py-8 md:w-105 md:shrink-0 md:px-8 lg:w-120">
        <header className="mb-8 md:hidden">
          <Logo />
        </header>

        <div className="w-full max-w-sm p-6 sm:p-8">
          <Outlet />
        </div>

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          © {year} Agreega
        </footer>
      </section>
    </main>
  );
}
