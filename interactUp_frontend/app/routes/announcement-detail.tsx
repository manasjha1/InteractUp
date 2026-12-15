import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { Navbar } from "~/components/layout/Navbar";
import { useFirebaseAuth } from "~/lib/useFirebaseAuth";
import {
  announcementStatusLabels,
  getAnnouncement,
  getAnnouncements,
  type Announcement,
} from "~/lib/firebase";
import { InkButton } from "~/components/ui/InkButton";
import { AppLink } from "~/components/ui/AppLink";

function getSoftSkillItems(value: string) {
  return value
    .split(/\s+-\s+|\r?\n/)
    .map((skill) => skill.replace(/^\s*[-•]\s*/, "").trim())
    .filter(Boolean);
}

function getRelatedAnnouncements(
  current: Announcement,
  candidates: Announcement[],
) {
  const currentSkills = new Set(
    getSoftSkillItems(current.softSkillFocus).map((skill) => skill.toLowerCase()),
  );

  return candidates
    .filter((candidate) => candidate.slug !== current.slug)
    .map((candidate, index) => ({
      candidate,
      index,
      sharedSkills: getSoftSkillItems(candidate.softSkillFocus).filter((skill) =>
        currentSkills.has(skill.toLowerCase()),
      ).length,
    }))
    .sort(
      (left, right) =>
        right.sharedSkills - left.sharedSkills || left.index - right.index,
    )
    .slice(0, 4)
    .map(({ candidate }) => candidate);
}

export function meta() {
  return [{ title: "Announcement — InteractUp" }];
}

export default function AnnouncementDetailPage() {
  const { slug } = useParams();
  const { user, loading: authLoading } = useFirebaseAuth();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [relatedAnnouncements, setRelatedAnnouncements] = useState<Announcement[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [relatedError, setRelatedError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const path = `/announcements/${encodeURIComponent(slug ?? "")}`;
      navigate(`/login?redirect=${encodeURIComponent(path)}`, {
        replace: true,
      });
      return;
    }
    if (!slug) {
      setError("Announcement not found.");
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    setRelatedAnnouncements([]);
    setRelatedLoading(true);
    setRelatedError(null);
    void getAnnouncement(slug)
      .then((item) => {
        if (!active) return;
        setAnnouncement(item);
        void getAnnouncements()
          .then((items) => {
            if (active) setRelatedAnnouncements(getRelatedAnnouncements(item, items));
          })
          .catch((caughtError: unknown) => {
            if (active) {
              setRelatedError(
                caughtError instanceof Error
                  ? caughtError.message
                  : "Related announcements could not be loaded.",
              );
            }
          })
          .finally(() => {
            if (active) setRelatedLoading(false);
          });
      })
      .catch((caughtError: unknown) => {
        if (active) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Announcement could not be loaded.",
          );
        }
        if (active) setRelatedLoading(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, navigate, slug, user]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen px-5 pb-20 pt-28 text-black sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <article className="max-w-3xl">
            <AppLink
              href="/announcements"
              className="inline-flex items-center gap-2 text-sm text-black/60 no-underline transition-colors hover:text-black"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              All announcements
            </AppLink>

            {authLoading || !user || loading ? (
              <p role="status" className="mt-10 text-sm text-black/60">
                {authLoading || !user ? "Checking your account…" : "Loading announcement…"}
              </p>
            ) : error ? (
              <div className="mt-10 rounded-3xl border p-4 md:p-8">
                <h1 className="m-0 text-2xl font-semibold">Announcement unavailable</h1>
                <p role="alert" className="mb-0 mt-3 text-sm text-red-700">{error}</p>
              </div>
            ) : announcement ? (
              <div className="mt-8 rounded-[28px] p-6 sm:p-10">
                <span className="inline-flex rounded-full px-3 py-1 font-mono-nc font-medium text-[10px] uppercase tracking-widest text-red-500">
                  {announcementStatusLabels[announcement.status]}
                </span>
                <h1 className="mb-0 mt-5 text-2xl md:text-4xl font-medium tracking-tighter">
                  {announcement.title}
                </h1>
                <section className="mt-6" aria-labelledby="announcement-details-title">
                  <h2 id="announcement-details-title" className="m-0 text-sm font-medium capitalize tracking-wide">
                    Details
                  </h2>
                  <p className="mb-0 mt-2 whitespace-pre-wrap text-base leading-relaxed text-black/70">
                    {announcement.details}
                  </p>
                </section>
                {announcement.softSkillFocus && (
                  <section className="mt-7 rounded-2xl flex-1" aria-labelledby="announcement-focus-title">
                    <h2 id="announcement-focus-title" className="m-0 text-sm font-medium tracking-wide">
                      Soft skill focus
                    </h2>
                    <ul className="mb-0 mt-3 grid grid-cols-1 gap-2 p-0 text-sm leading-relaxed text-black/70">
                      {getSoftSkillItems(announcement.softSkillFocus).map((skill, index) => (
                        <li
                          key={`${skill}-${index}`}
                          className="flex min-w-0 items-center gap-2 rounded-xl  px-3 py-2 whitespace-nowrap"
                        >
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-[#2d2625]"
                          />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {announcement.actionLabel && announcement.actionUrl && (
                  <InkButton
                    href={announcement.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-black px-6 text-sm font-semibold text-white no-underline transition-colors hover:bg-[#ff5230]"
                  >
                    {announcement.actionLabel}
                  </InkButton>
                )}
              </div>
            ) : null}
          </article>
          {announcement && !loading && !error && (
            <aside
              aria-labelledby="related-announcements-title"
              className="mt-8 lg:sticky lg:top-28"
            >
              <h2
                id="related-announcements-title"
                className="m-0 text-lg font-semibold tracking-tight"
              >
                Related announcements
              </h2>
              {relatedLoading ? (
                <p className="mt-4 text-sm text-black/60" role="status">
                  Finding related announcements…
                </p>
              ) : relatedError ? (
                <p className="mt-4 text-sm text-red-700" role="alert">
                  {relatedError}
                </p>
              ) : relatedAnnouncements.length === 0 ? (
                <p className="mt-4 text-sm text-black/60">
                  No other announcements yet.
                </p>
              ) : (
                <ul className="mt-4 grid list-none gap-3 p-0">
                  {relatedAnnouncements.map((related) => (
                    <li key={related.id}>
                      <AppLink
                        href={`/announcements/${encodeURIComponent(related.slug)}`}
                        className="block rounded-2xl border border-black/10 p-4 text-inherit no-underline transition-colors hover:border-black/25 hover:bg-black/2.5 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-[#a574f4]"
                      >
                        <span className="font-mono-nc text-[10px] uppercase tracking-widest text-red-500">
                          {announcementStatusLabels[related.status]}
                        </span>
                        <h3 className="mb-0 mt-2 text-base font-semibold leading-snug">
                          {related.title}
                        </h3>
                        <p className="mb-0 mt-2 line-clamp-2 text-sm leading-relaxed text-black/60">
                          {related.details}
                        </p>
                      </AppLink>
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          )}
        </div>
      </main>
    </>
  );
}
