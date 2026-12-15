import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Dot } from "lucide-react";
import { useNavigate } from "react-router";
import { Navbar } from "~/components/layout/Navbar";
import { AppLink } from "~/components/ui/AppLink";
import { useFirebaseAuth } from "~/lib/useFirebaseAuth";
import {
  announcementStatusLabels,
  getAnnouncements,
  type Announcement,
} from "~/lib/firebase";

export function meta() {
  return [
    { title: "Announcements — InteractUp" },
    {
      name: "description",
      content: "Competitions, events, and opportunities from InteractUp.",
    },
  ];
}

export default function AnnouncementsPage() {
  const { user, loading: authLoading } = useFirebaseAuth();
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent("/announcements")}`, {
        replace: true,
      });
      return;
    }

    let active = true;
    void getAnnouncements()
      .then((items) => {
        if (active) setAnnouncements(items);
      })
      .catch((caughtError: unknown) => {
        if (active) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Announcements could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, navigate, user]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#efefed] px-5 pb-20 pt-28 text-black sm:px-8">
        <div className="mx-auto max-w-5xl">
          <AppLink
            href="/"
            className="inline-flex items-center gap-2 text-sm text-black/60 no-underline transition-colors hover:text-black"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to InteractUp
          </AppLink>
          <header className="mb-9 mt-8 max-w-2xl">
            <p className="m-0 font-mono-nc font-medium text-xs uppercase tracking-[0.18em] text-[#eb6f23]">
              InteractUp updates
            </p>
            <h1 className="m-0 mt-3 text-3xl md:text-4xl lg:text-5xl font-medium tracking-tighter">
              Announcements
            </h1>
            <p className="mb-0 mt-4 text-base leading-relaxed text-black/60">
              Find competitions, events, and opportunities to build your
              confidence and practical skills.
            </p>
          </header>

          {authLoading || !user || loading ? (
            <p role="status" className="text-sm text-black/60">
              {authLoading || !user ? "Checking your account…" : "Loading announcements…"}
            </p>
          ) : error ? (
            <p role="alert" className="text-sm text-red-700">{error}</p>
          ) : announcements.length === 0 ? (
            <div className="rounded-3xl border border-black/10 bg-transparent p-8 text-sm text-black/60">
              No announcements have been posted yet. Check back soon.
            </div>
          ) : (
            <div className="grid gap-4 grid-cols-1">
              {announcements.map((announcement) => (
                <AppLink
                  key={announcement.id}
                  href={`/announcements/${encodeURIComponent(announcement.slug)}`}
                  className="group rounded-3xl  bg-transparent p-6 text-inherit no-underline transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-[#a574f4]"
                >
                  <span className="flex items-center justify-end gap-1 rounded-full px-3 py-1 font-mono-nc font-medium text-[10px] uppercase tracking-widest text-red-500">
                    <Dot className="size-10 text-red-500" /> {announcementStatusLabels[announcement.status]}
                  </span>
                  <h2 className="mb-0 mt-5 text-2xl font-semibold tracking-tight">
                    {announcement.title}
                  </h2>
                  <p className="mb-0 mt-3 line-clamp-3 text-sm leading-relaxed text-black/60">
                    {announcement.details}
                  </p>
                  <p className="mb-0 mt-5 text-xs font-semibold text-[#ff5230] flex items-center gap-1">
                    View announcement <ArrowUpRight
                      size={18}
                      className="shrink-0 text-[#ff5230] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </p>
                </AppLink>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
