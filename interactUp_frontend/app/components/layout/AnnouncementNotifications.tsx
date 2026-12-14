import { Suspense, lazy, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { getAnnouncements, type Announcement } from "~/lib/firebase";

const AnnouncementDrawerContent = lazy(() =>
  import("./AnnouncementDrawerContent").then((module) => ({
    default: module.AnnouncementDrawerContent,
  })),
);

export function AnnouncementNotifications() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [drawerLoaded, setDrawerLoaded] = useState(false);

  useEffect(() => {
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
  }, []);

  function openDrawer() {
    setDrawerLoaded(true);
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Announcements${announcements.length ? ` (${announcements.length})` : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openDrawer}
        className="pointer-events-auto relative grid size-10 place-items-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a574f4]"
      >
        <Bell size={18} aria-hidden="true" />
        {announcements.length > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 size-2 rounded-full bg-[#ff5230]"
          />
        )}
      </button>
      {drawerLoaded && (
        <Suspense
          fallback={
            open ? (
              <div
                role="status"
                className="fixed inset-y-0 right-0 z-51 w-[min(90vw,24rem)] bg-white p-6 text-sm text-black shadow-2xl"
              >
                Loading announcements…
              </div>
            ) : null
          }
        >
          <AnnouncementDrawerContent
            open={open}
            onOpenChange={setOpen}
            announcements={announcements}
            loading={loading}
            error={error}
          />
        </Suspense>
      )}
    </>
  );
}
