import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ExternalLink, Pencil, Plus, X } from "lucide-react";
import { Navbar } from "~/components/layout/Navbar";
import { AppLink } from "~/components/ui/AppLink";
import { useFirebaseAuth } from "~/lib/useFirebaseAuth";
import {
  createAnnouncement,
  getAdminAnnouncements,
  getFirebaseErrorMessage,
  updateAnnouncement,
  type Announcement,
  type AnnouncementInput,
  type AnnouncementPublicationStatus,
  type AnnouncementStatus,
  announcementStatusLabels,
} from "~/lib/firebase";

const emptyForm: AnnouncementInput = {
  title: "",
  details: "",
  softSkillFocus: "",
  status: "active",
  publicationStatus: "draft",
  actionLabel: "",
  actionUrl: "",
};

const statuses: { value: AnnouncementStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "live", label: "Live" },
  { value: "ongoing", label: "Ongoing" },
  { value: "closed", label: "closed" },
];

const publicationStatuses: {
  value: AnnouncementPublicationStatus;
  label: string;
}[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
];

export function meta() {
  return [{ title: "Manage announcements — InteractUp" }];
}

export default function AdminAnnouncementsPage() {
  const { user, loading: authLoading } = useFirebaseAuth();
  const [access, setAccess] = useState<
    "loading" | "unauthenticated" | "ready" | "forbidden" | "error"
  >("loading");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [form, setForm] = useState<AnnouncementInput>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setAccess("unauthenticated");
      return;
    }

    let active = true;
    void getAdminAnnouncements()
      .then((items) => {
        if (!active) return;
        setAnnouncements(items);
        setAccess("ready");
      })
      .catch((caughtError: unknown) => {
        if (!active) return;
        const message = getFirebaseErrorMessage(caughtError);
        setError(message);
        setAccess(
          message.includes("Administrator access")
            ? "forbidden"
            : "error",
        );
      });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError(null);
    setNotice(null);
  }

  function editAnnouncement(announcement: Announcement) {
    setEditingId(announcement.id);
    setForm({
      title: announcement.title,
      details: announcement.details,
      softSkillFocus: announcement.softSkillFocus,
      status: announcement.status,
      publicationStatus: announcement.publicationStatus ?? "published",
      actionLabel: announcement.actionLabel ?? "",
      actionUrl: announcement.actionUrl ?? "",
    });
    setError(null);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = editingId
        ? await updateAnnouncement(editingId, form)
        : await createAnnouncement(form);
      setAnnouncements((current) => [
        saved,
        ...current.filter((item) => item.id !== saved.id),
      ]);
      setNotice(
        form.publicationStatus === "draft"
          ? "Draft saved."
          : "Announcement saved and visible to members.",
      );
      setForm(emptyForm);
      setEditingId(null);
    } catch (caughtError) {
      setError(getFirebaseErrorMessage(caughtError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#efefed] px-5 pb-20 pt-28 text-black sm:px-8">
        <div className="mx-auto max-w-6xl">
          <AppLink
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-black/60 no-underline transition-colors hover:text-black"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Dashboard
          </AppLink>
          <header className="mb-9 mt-8">
            <p className="m-0 font-mono-nc text-xs uppercase tracking-[0.18em] text-[#a574f4]">
              Admin workspace
            </p>
            <h1 className="m-0 mt-3 text-4xl font-semibold tracking-tighter sm:text-5xl">
              Announcements
            </h1>
            <p className="mb-0 mt-3 max-w-2xl text-sm leading-relaxed text-black/60">
              Set the event status and publishing status independently. Drafts remain
              private; published announcements appear in the notification menu.
            </p>
          </header>

          {authLoading || access === "loading" ? (
            <p role="status" className="text-sm text-black/60">
              Checking administrator access…
            </p>
          ) : access === "unauthenticated" ? (
            <div className="rounded-3xl border border-black/10 bg-white p-7">
              <h2 className="m-0 text-xl font-semibold">Sign in required</h2>
              <p className="mb-0 mt-2 text-sm text-black/60">
                Sign in with an administrator account to manage announcements.
              </p>
              <AppLink
                href="/login?redirect=%2Fadmin%2Fannouncements"
                className="mt-5 inline-flex rounded-full bg-black px-5 py-3 text-sm font-semibold text-white no-underline hover:bg-[#ff5230]"
              >
                Sign in
              </AppLink>
            </div>
          ) : access === "forbidden" ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700">
              Administrator access is required to manage announcements.
            </p>
          ) : access === "error" ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700">
              {error}
            </p>
          ) : (
            <>
              <section className="mb-10 rounded-3xl border border-black/10 bg-white p-5 shadow-[0_12px_35px_rgba(0,0,0,0.04)] sm:p-8" aria-labelledby="announcement-form-title">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <h2 id="announcement-form-title" className="m-0 text-xl font-semibold">
                      {editingId ? "Edit announcement" : "Post an announcement"}
                    </h2>
                    <p className="mb-0 mt-1 text-sm text-black/55">
                      Add the event details and the action members can take.
                    </p>
                  </div>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium text-black/60 hover:bg-black/5 hover:text-black"
                    >
                      <X size={14} aria-hidden="true" />
                      Cancel edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium md:col-span-2">
                    Competition / Event Title
                    <input
                      required
                      maxLength={180}
                      value={form.title}
                      onChange={(event) => setForm({ ...form, title: event.target.value })}
                      className="min-h-12 rounded-xl border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#a574f4] focus:ring-2 focus:ring-[#a574f4]/20"
                      placeholder="e.g. InteractUp Public Speaking Challenge"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium">
                    Status
                    <select
                      value={form.status}
                      onChange={(event) => {
                        const status = statuses.find(
                          (option) => option.value === event.target.value,
                        )?.value;
                        if (status) setForm({ ...form, status });
                      }}
                      className="min-h-12 rounded-xl border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#a574f4] focus:ring-2 focus:ring-[#a574f4]/20"
                    >
                      {statuses.map((status) => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-2 text-sm font-medium">
                    Publishing status
                    <select
                      value={form.publicationStatus}
                      onChange={(event) => {
                        const publicationStatus = publicationStatuses.find(
                          (option) => option.value === event.target.value,
                        )?.value;
                        if (publicationStatus) {
                          setForm({ ...form, publicationStatus });
                        }
                      }}
                      className="min-h-12 rounded-xl border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#a574f4] focus:ring-2 focus:ring-[#a574f4]/20"
                    >
                      {publicationStatuses.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-2 text-sm font-medium md:col-span-2">
                    Details
                    <textarea
                      required
                      maxLength={20_000}
                      rows={5}
                      value={form.details}
                      onChange={(event) => setForm({ ...form, details: event.target.value })}
                      className="rounded-xl border border-black/15 bg-white px-4 py-3 text-sm leading-relaxed outline-none focus:border-[#a574f4] focus:ring-2 focus:ring-[#a574f4]/20"
                      placeholder="Share dates, eligibility, location, and what participants can expect."
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium md:col-span-2">
                    Soft Skill Focus
                    <textarea
                      required
                      maxLength={500}
                      rows={2}
                      value={form.softSkillFocus}
                      onChange={(event) => setForm({ ...form, softSkillFocus: event.target.value })}
                      className="rounded-xl border border-black/15 bg-white px-4 py-3 text-sm leading-relaxed outline-none focus:border-[#a574f4] focus:ring-2 focus:ring-[#a574f4]/20"
                      placeholder="e.g. Teamwork and Collaboration - Leadership Skills - Active Listening"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium">
                    Action button label
                    <input
                      required
                      maxLength={80}
                      value={form.actionLabel}
                      onChange={(event) => setForm({ ...form, actionLabel: event.target.value })}
                      className="min-h-12 rounded-xl border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#a574f4] focus:ring-2 focus:ring-[#a574f4]/20"
                      placeholder="Register now"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium">
                    Action destination URL
                    <input
                      required
                      type="url"
                      maxLength={2048}
                      value={form.actionUrl}
                      onChange={(event) => setForm({ ...form, actionUrl: event.target.value })}
                      className="min-h-12 rounded-xl border border-black/15 bg-white px-4 text-sm outline-none focus:border-[#a574f4] focus:ring-2 focus:ring-[#a574f4]/20"
                      placeholder="https://example.com/register"
                    />
                  </label>

                  {error && (
                    <p role="alert" className="m-0 text-sm text-red-700 md:col-span-2">
                      {error}
                    </p>
                  )}
                  {notice && (
                    <p role="status" className="m-0 text-sm text-green-700 md:col-span-2">
                    {notice}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3 md:col-span-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-black px-6 text-sm font-semibold text-white transition-colors hover:bg-[#ff5230] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Plus size={16} aria-hidden="true" />
                      {saving ? "Saving…" : editingId ? "Save changes" : "Save announcement"}
                    </button>
                  </div>
                </form>
              </section>

              <section aria-labelledby="announcement-list-title">
                <h2 id="announcement-list-title" className="mb-4 text-xl font-semibold">
                  Posted announcements
                </h2>
                {announcements.length === 0 ? (
                  <div className="rounded-3xl border border-black/10 bg-white p-7 text-sm text-black/60">
                    No announcements yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white">
                    <table className="w-full min-w-190 border-collapse text-left text-sm">
                      <thead className="bg-black/3 text-xs uppercase tracking-wide text-black/55">
                        <tr>
                          <th className="px-5 py-4 font-semibold">Competition / Event Title</th>
                          <th className="px-5 py-4 font-semibold">Status</th>
                          <th className="px-5 py-4 font-semibold">Details &amp; Soft Skill Focus</th>
                          <th className="px-5 py-4 font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {announcements.map((announcement) => (
                          <tr key={announcement.id} className="border-t border-black/8 align-top">
                            <td className="max-w-56 px-5 py-4 font-semibold">
                              {announcement.title}
                            </td>
                            <td className="px-5 py-4">
                              <span className="rounded-full bg-[#a574f4]/10 px-2.5 py-1 text-xs capitalize text-[#7045bd]">
                                {announcementStatusLabels[announcement.status]}
                                <span className="mt-2 block text-[10px] text-black/55">
                                  {announcement.publicationStatus === "draft"
                                    ? "Draft"
                                    : "Published"}
                                </span>
                              </span>
                            </td>
                            <td className="max-w-md px-5 py-4">
                              <p className="m-0 line-clamp-2 text-black/75">{announcement.details}</p>
                              <p className="mb-0 mt-2 text-xs text-black/55">
                                <span className="font-semibold text-black/70">Soft skills:</span>{" "}
                                {announcement.softSkillFocus}
                              </p>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => editAnnouncement(announcement)}
                                  className="inline-flex items-center gap-1 rounded-full border border-black/10 px-3 py-2 text-xs font-semibold hover:bg-black/5"
                                >
                                  <Pencil size={13} aria-hidden="true" />
                                  Edit
                                </button>
                                {announcement.publicationStatus === "published" && (
                                  <AppLink
                                    href={`/announcements/${encodeURIComponent(announcement.slug)}`}
                                    aria-label={`View ${announcement.title}`}
                                    className="grid size-8 place-items-center rounded-full text-black/60 hover:bg-black/5 hover:text-black"
                                  >
                                    <ExternalLink size={15} aria-hidden="true" />
                                  </AppLink>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </>
  );
}
