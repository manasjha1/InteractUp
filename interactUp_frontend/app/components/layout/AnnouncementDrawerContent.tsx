import { ArrowRight, X } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import {
  announcementStatusLabels,
  type Announcement,
} from "~/lib/firebase";
import { AppLink } from "~/components/ui/AppLink";

export function AnnouncementDrawerContent({
  open,
  onOpenChange,
  announcements,
  loading,
  error,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  announcements: Announcement[];
  loading: boolean;
  error: string | null;
}) {
  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => onOpenChange(nextOpen)}
      swipeDirection="right"
    >
      <DrawerContent className="border-black/10 bg-white text-black shadow-2xl">
        <div className="flex min-h-0 flex-1 flex-col">
          <DrawerHeader className="border-b border-black/10 px-6 pb-5 pt-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <DrawerTitle className="text-xl font-semibold text-black">
                  Announcements
                </DrawerTitle>
                <DrawerDescription className="mt-1 text-sm text-black/55">
                  Competitions, events, and opportunities
                </DrawerDescription>
              </div>
              <DrawerClose
                render={
                  <button
                    type="button"
                    aria-label="Close announcements"
                    className="grid size-9 shrink-0 place-items-center rounded-full text-black/60 hover:bg-black/5 hover:text-black"
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                }
              />
            </div>
          </DrawerHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-3">
            {error ? (
              <p className="m-0 py-5 text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : loading ? (
              <p className="m-0 py-5 text-sm text-black/60" role="status">
                Loading announcements…
              </p>
            ) : announcements.length === 0 ? (
              <p className="m-0 py-5 text-sm text-black/60">
                No announcements yet.
              </p>
            ) : (
              <ul className="m-0 list-none p-0">
                {announcements.slice(0, 5).map((announcement) => (
                  <li key={announcement.id}>
                    <AppLink
                      href={`/announcements/${encodeURIComponent(announcement.slug)}`}
                      onClick={() => onOpenChange(false)}
                      className="flex items-start justify-between gap-3 border-b border-black/5 px-1 py-4 text-inherit no-underline transition-colors last:border-b-0 hover:text-[#ff5230] focus-visible:outline focus-visible:outline-[#a574f4]"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">
                          {announcement.title}
                        </span>
                        <span className="mt-1 block text-xs capitalize text-black/55">
                          {announcementStatusLabels[announcement.status]}
                        </span>
                      </span>
                      <ArrowRight
                        size={16}
                        className="mt-0.5 shrink-0 text-[#ff5230]"
                        aria-hidden="true"
                      />
                    </AppLink>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <footer className="mt-auto border-t border-black/10 px-6 py-4">
            <AppLink
              href="/announcements"
              onClick={() => onOpenChange(false)}
              className="flex items-center justify-between text-sm font-semibold text-black no-underline hover:text-[#ff5230]"
            >
              View all announcements
              <ArrowRight size={16} aria-hidden="true" />
            </AppLink>
          </footer>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
