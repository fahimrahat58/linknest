"use client";

import { useEffect, useState, FormEvent } from "react";

interface LinkItem {
  _id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
}

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  async function fetchLinks() {
    try {
      setError("");

      const res = await fetch(`${API}/api/links`);

      if (!res.ok) throw new Error("Could not load links.");

      setLinks(await res.json());
    } catch {
      setError("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLinks();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const res = await fetch(`${API}/api/links`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ originalUrl: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Could not create link.");
      }

      setUrl("");
      await fetchLinks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function copyLink(link: LinkItem) {
    const shortUrl = `${API}/${link.shortCode}`;

    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(link._id);

      window.setTimeout(() => {
        setCopiedId((current) => (current === link._id ? "" : current));
      }, 2000);
    } catch {
      setError("Could not copy link. Check browser permissions.");
    }
  }

  async function deleteLink(id: string) {
    if (!window.confirm("Are you sure you want to delete this link?")) {
      return;
    }

    try {
      setError("");

      const res = await fetch(`${API}/api/links/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed.");

      await fetchLinks();
    } catch {
      setError("Could not delete link.");
    }
  }

  const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0);

  return (
    <main className="min-h-screen bg-[#080d1a] px-4 py-12 text-white sm:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-bold tracking-widest text-emerald-400">
            SMART LINK MANAGEMENT
          </div>

          <h1 className="text-4xl font-extrabold sm:text-5xl">
            Link<span className="text-emerald-400">Nest</span>
          </h1>

          <p className="mt-3 text-slate-400">
            Shorten your links. Track every click.
          </p>
        </header>

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label="Total Links" value={links.length} />
          <Stat label="Total Clicks" value={totalClicks} />
          <div className="col-span-2 sm:col-span-1">
            <Stat
              label="Average Clicks"
              value={links.length ? Math.round(totalClicks / links.length) : 0}
            />
          </div>
        </section>

        {/* Create link */}
        <section className="mb-9 rounded-2xl border border-slate-800 bg-[#111a2b] p-5 sm:p-7">
          <h2 className="mb-2 text-xl font-bold">Shorten a URL</h2>

          <p className="mb-5 text-sm text-slate-400">
            Paste your long URL and create a shareable short link.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/your/long/url"
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-[#080f1e] px-4 py-3.5 text-sm outline-none transition focus:border-emerald-500"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {saving ? "Creating..." : "Shorten URL →"}
            </button>
          </form>
        </section>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Link list */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Your Links</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage and track your shortened URLs.
              </p>
            </div>

            <span className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-300">
              {links.length} links
            </span>
          </div>

          {loading ? (
            <p className="py-12 text-center text-slate-400">Loading links...</p>
          ) : links.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 py-16 text-center">
              <p className="text-4xl">🔗</p>
              <h3 className="mt-4 font-semibold">No links yet</h3>
              <p className="mt-2 text-sm text-slate-500">
                Create your first short link above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {links.map((link) => {
                const shortUrl = `${API}/${link.shortCode}`;

                return (
                  <article
                    key={link._id}
                    className="rounded-2xl border border-slate-800 bg-[#111a2b] p-5 transition hover:border-slate-700"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <a
                          href={shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all font-semibold text-emerald-400 hover:text-emerald-300"
                        >
                          {shortUrl}
                        </a>

                        <p className="mt-2 break-all text-sm text-slate-400">
                          {link.originalUrl}
                        </p>

                        <p className="mt-3 text-xs text-slate-500">
                          Created:{" "}
                          {new Date(link.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                        <span className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm font-semibold text-blue-400">
                          ↗ {link.clicks} clicks
                        </span>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => copyLink(link)}
                            className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
                          >
                            {copiedId === link._id ? "Copied!" : "Copy"}
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteLink(link._id)}
                            className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/20"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-14 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          Built with Next.js, Express & MongoDB · LinkNest 🚀
        </footer>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111a2b] p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-bold text-emerald-400">{value}</p>
    </div>
  );
}
