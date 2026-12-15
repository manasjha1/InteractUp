import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, LayoutDashboard, LogOut, Menu, UserRound, UsersRound, Flame, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Observer,
  prefersReducedMotion,
  registerGsapPlugins,
  smoothScrollTo,
} from "~/lib/gsap";
import { InkButton } from "../ui/InkButton";
import { BrandLogo } from "~/components/ui/BrandLogo";
import { AnnouncementNotifications } from "./AnnouncementNotifications";
import { useFirebaseAuth } from "~/lib/useFirebaseAuth";
import { getFirebaseErrorMessage, logout } from "~/lib/firebase";
import { AppLink } from "~/components/ui/AppLink";

const MotionAppLink = motion.create(AppLink);

export const navigationItems = [
  { label: "How it Works", href: "/how-it-works" },
  { label: "Speaker Booth", href: "/booth" },
  { label: "Circle Match", href: "/circle-match" },
  { label: "Streak Arena", href: "/streak-arena" },
  { label: "Dashboard", href: "/dashboard" },
] as const;

export function NavLink({
  href,
  children,
  onClick,
  instant = false,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
  instant?: boolean;
  className?: string;
}) {
  const location = useLocation();
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith("/#") && location.pathname === "/") {
      const targetId = href.slice(1);
      const el = document.querySelector<HTMLElement>(targetId);
      if (el) {
        e.preventDefault();
        if (instant) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
        else smoothScrollTo(el, 24);
      }
    }
    onClick?.();
  };

  return (
    <AppLink
      href={href}
      onClick={handleClick}
      data-cursor="Open"
      className={`transition-colors duration-300 ${className}`}
    >
      {children}
    </AppLink>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`header-brand ${compact ? "header-brand-compact" : ""}`}>
      <BrandLogo size={compact ? 40 : 48} />
    </div>
  );
}

function ProfileButton({
  user,
  mobile = false,
  onNavigate,
}: {
  user: NonNullable<ReturnType<typeof useFirebaseAuth>["user"]>;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const label = user.displayName || "InteractUp member";
  const initial = (user.displayName || user.email || "I").trim().slice(0, 1).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (event.target instanceof Node && !anchorRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setSigningOut(true);
    setError(null);
    try {
      await logout();
      setOpen(false);
      onNavigate?.();
      navigate("/login", { replace: true });
    } catch (caughtError) {
      setError(getFirebaseErrorMessage(caughtError));
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className={`profile-menu-anchor ${mobile ? "profile-menu-anchor-mobile" : ""}`} ref={anchorRef}>
      <button
        type="button"
        aria-label={`Open profile menu for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => { setOpen((current) => !current); setError(null); }}
        className={mobile ? "mobile-profile-link" : "header-profile-button"}
      >
        {user.photoURL ? (
          <img className="header-profile-avatar" src={user.photoURL} alt="" />
        ) : (
          <span className="header-profile-avatar header-profile-avatar-fallback" aria-hidden="true">
            {initial || <UserRound size={16} />}
          </span>
        )}
      </button>

      {open && (
        <div className="profile-menu-popover" role="menu" aria-label="Account menu">
          <div className="profile-menu-identity">
            {user.photoURL ? (
              <img className="profile-menu-photo" src={user.photoURL} alt="" />
            ) : (
              <span className="profile-menu-photo profile-menu-initial" aria-hidden="true">{initial}</span>
            )}
            <div className="profile-menu-user-copy">
              <strong>{label}</strong>
              <span>{user.email || "No email address"}</span>
            </div>
          </div>

          <div className="profile-menu-links">
            <AppLink href="/dashboard" role="menuitem" onClick={onNavigate}>
              <LayoutDashboard size={17} aria-hidden="true" />Dashboard
            </AppLink>
            <AppLink href="/booth" role="menuitem" onClick={onNavigate}>
              <BookOpen size={17} aria-hidden="true" />Speaker Booth
            </AppLink>
            <AppLink href="/circle-match" role="menuitem" onClick={onNavigate}>
              <UsersRound size={17} aria-hidden="true" />Circle Match
            </AppLink>
            <AppLink href="/streak-arena" role="menuitem" onClick={onNavigate}>
              <Flame size={17} aria-hidden="true" />Streak Arena
            </AppLink>
          </div>

          {error && <p className="profile-menu-error" role="alert">{error}</p>}
          <button className="profile-menu-logout" type="button" role="menuitem" onClick={handleLogout} disabled={signingOut}>
            <LogOut size={17} aria-hidden="true" />{signingOut ? "Signing out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}

export function DesktopNavigation({
  instant = false,
  user,
}: {
  instant?: boolean;
  user: ReturnType<typeof useFirebaseAuth>["user"];
}) {
  const visibleNavigationItems = navigationItems.filter(
    (item) => item.href !== "/dashboard" || user,
  );

  return (
    <nav
      aria-label="Main navigation"
      className="hidden items-center gap-1 lg:flex"
    >
      {visibleNavigationItems.map((item) => (
        <NavLink
          key={item.href}
          href={item.href}
          instant={instant}
          className="nav-link group relative rounded-full px-3.5 py-2.5 text-[13px] font-medium text-white/70 hover:bg-white hover:text-black"
        >
          <span className="relative block overflow-hidden">
            <span className="block transition-transform duration-300 ease-[cubic-bezier(0.6,0,0.2,1)] group-hover:-translate-y-full">
              {item.label}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.6,0,0.2,1)] group-hover:translate-y-0"
            >
              {item.label}
            </span>
          </span>
        </NavLink>
      ))}
    </nav>
  );
}

export function MobileNavigation({
  open,
  onClose,
  user,
  loading,
  simple = false,
}: {
  open: boolean;
  onClose: () => void;
  user: NonNullable<ReturnType<typeof useFirebaseAuth>["user"]> | null;
  loading: boolean;
  simple?: boolean;
}) {
  const visibleNavigationItems = navigationItems.filter(
    (item) => item.href !== "/dashboard" || user,
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-navigation"
          initial={simple ? false : { opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={simple ? { opacity: 1, y: 0 } : { opacity: 0, y: -18 }}
          transition={{ duration: simple ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto absolute inset-x-0 top-0 z-[-1] max-h-dvh min-h-[70vh] overflow-y-auto rounded-b-[36px] bg-black px-5 pb-8 pt-24 text-white shadow-2xl lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {visibleNavigationItems.map((item, index) => (
              <MotionAppLink
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  onClose();
                  if (simple && item.href.startsWith("/#")) {
                    const target = document.querySelector<HTMLElement>(item.href.slice(1));
                    if (target) {
                      event.preventDefault();
                      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
                    }
                  }
                }}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: simple ? 0 : 0.08 + index * 0.035, duration: simple ? 0 : 0.3 }}
                className="border-b border-white/10 py-3.5 text-[24px] font-semibold uppercase tracking-[-0.04em]"
              >
                {item.label}
              </MotionAppLink>
            ))}
            <div className="mt-7 grid grid-cols-2 gap-3">
              {loading ? null : user ? (
                <ProfileButton user={user} mobile onNavigate={onClose} />
              ) : (
                <>
                  <NavLink
                    href="/login"
                    onClick={onClose}
                    className="flex min-h-12 items-center justify-center rounded-full border border-white/15 text-sm font-medium text-white"
                  >
                    Log in
                  </NavLink>
                  <NavLink
                    href="/register"
                    onClick={onClose}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-black"
                  >
                    Join free <ArrowUpRight size={16} aria-hidden="true" />
                  </NavLink>
                </>
              )}
            </div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Navbar({ simple = false }: { simple?: boolean } = {}) {
  const { user, loading } = useFirebaseAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [navTheme, setNavTheme] = useState<"dark" | "light">("dark");
  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;

  useEffect(() => {
    if (!simple || typeof window === "undefined") return;

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".home-page main > section"),
    );
    const updateTheme = () => {
      const sectionAtHeader = sections.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= 40 && bounds.bottom > 40;
      });
      setNavTheme(
        sectionAtHeader?.classList.contains("home-band-dark") ? "light" : "dark",
      );
    };

    updateTheme();
    window.addEventListener("scroll", updateTheme, { passive: true });
    window.addEventListener("resize", updateTheme);
    return () => {
      window.removeEventListener("scroll", updateTheme);
      window.removeEventListener("resize", updateTheme);
    };
  }, [simple]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // GSAP Observer for NiceCrate scroll-direction auto-hide/reveal
  useEffect(() => {
    if (simple || typeof window === "undefined" || prefersReducedMotion()) return;
    registerGsapPlugins();

    const obs = Observer.create({
      type: "wheel,touch,scroll",
      tolerance: 10,
      onDown: () => {
        if (menuOpenRef.current) return;
        if (window.scrollY > 140) setNavHidden(true);
      },
      onUp: () => {
        setNavHidden(false);
      },
    });

    const handleTopCheck = () => {
      if (window.scrollY < 90) setNavHidden(false);
    };
    window.addEventListener("scroll", handleTopCheck, { passive: true });

    return () => {
      obs.kill();
      window.removeEventListener("scroll", handleTopCheck);
    };
  }, [simple]);

  return (
    <header
      data-hero-nav="true"
      data-nav-theme={navTheme}
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 ${navHidden && !menuOpen ? "is-nav-hidden" : ""
        }`}
    >
      <svg className="absolute size-0" aria-hidden="true">
        <filter
          id="nav-shape"
          x="-10%"
          y="-50%"
          width="120%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </svg>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-19 will-change-transform block"
        style={{ filter: "url(#nav-shape)" }}
      >
        <div className="nav-surface transition-all absolute -inset-x-10 -top-6 h-12 rounded-b-3xl bg-[#0a0a0a]" />
        <div className="nav-surface transition-all absolute left-6 top-0 h-18 w-34 rounded-b-3xl bg-[#0a0a0a]" />
        <div className="nav-surface transition-all absolute right-6 top-0 h-18 w-fit rounded-b-3xl bg-[#0a0a0a] lg:w-190" />
      </div>

      <div className="relative hidden h-19 items-center justify-between px-6 lg:flex">
        <AppLink
          href="/"
          aria-label="InteractUp home"
          onClick={() => setMenuOpen(false)}
          data-cursor="Open"
          className="pointer-events-auto flex h-16 w-34 items-center justify-center overflow-hidden bg-transparent"
        >
          <Brand />
        </AppLink>

        <nav
          aria-label="Main navigation"
          className="pointer-events-auto flex h-13 items-center gap-1 rounded-b-3xl px-2"
        >
          <DesktopNavigation instant={simple} user={user} />
          <div className="nav-divider ml-1 flex shrink-0 items-center gap-1 border-l border-white/10 pl-2">
            {loading ? null : user ? (
              <>
                <AnnouncementNotifications />
                <ProfileButton user={user} />
              </>
            ) : (
              <>
                <NavLink
                  href="/login"
                  className="nav-muted rounded-full px-3 py-2.5 text-[13px] font-medium text-white/70 hover:text-white"
                >
                  Log in
                </NavLink>
                <InkButton
                  href="/register"
                  variant="purple"
                  className="min-h-10! py-1! pl-4! pr-1.5! text-xs!"
                >
                  Join free
                </InkButton>
              </>
            )}
          </div>
        </nav>
      </div>

      <div className="relative flex h-17 items-start justify-between px-4 pt-2.5 lg:hidden">
        <AppLink
          href="/"
          aria-label="InteractUp home"
          onClick={() => setMenuOpen(false)}
          className="pointer-events-auto flex h-14 w-30 items-center justify-center overflow-hidden rounded-b-[20px] bg-transparent shadow-none"
        >
          <Brand compact />
        </AppLink>
        <div className="pointer-events-auto flex items-center gap-1">
          {!loading && user && <AnnouncementNotifications />}
          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            className="nav-menu-trigger grid h-12 w-12 place-items-center rounded-b-[20px] bg-[#0a0a0a] text-white"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <MobileNavigation
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        loading={loading}
        simple={simple}
      />
    </header>
  );
}
