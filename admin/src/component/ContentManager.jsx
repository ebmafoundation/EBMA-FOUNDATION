import { useEffect, useRef, useState } from "react";

export default function ContentManager({ store, heading, noun, titleKey, Fields, Summary }) {
  const { items, load, refresh, loading, loadError, save, saving, remove } = store;
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const editor = useRef(null);
  const busy = loading || saving;

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  function reset(item = null) {
    setEditing(item);
    setFormKey(key => key + 1);
    setMessage("");
    setError("");
    if (item) editor.current.scrollIntoView({ block: "start" });
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    const data = new FormData(event.currentTarget);
    for (const [key, value] of [...data]) {
      if (value instanceof File) {
        if (!value.name) data.delete(key);
      } else {
        if (!value.trim()) {
          setError("Fill in all text fields before saving.");
          return;
        }
        data.set(key, value.trim());
      }
    }
    try {
      await save(data, editing?._id);
      reset();
      setQuery("");
      setMessage(editing ? "Changes saved." : `New ${noun} added.`);
    } catch (error) {
      setError(error.message);
    }
  }

  async function confirmDelete(item) {
    if (busy || !window.confirm(`Delete “${item[titleKey] || "Untitled"}”? This cannot be undone.`)) return;
    setError("");
    setMessage("");
    try {
      await remove(item._id);
      if (editing?._id === item._id) reset();
      setMessage(`Deleted “${item[titleKey] || "Untitled"}”.`);
    } catch (error) {
      setError(error.message);
    }
  }

  const visible = items.filter(item => (item[titleKey] || "").toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(300px,360px)_minmax(0,1fr)]">
      {(message || error) && (
        <div className={`fixed top-4 left-1/2 z-10 flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-lg border border-l-4 px-4 py-3 wrap-anywhere shadow-lg ${error ? "error border-danger" : "border-aqua bg-white text-teal-900"}`}>
          <p role={error ? "alert" : "status"}>{error || message}</p>
          <button type="button" aria-label="Dismiss" className="px-2 text-xl" onClick={() => {
            setMessage("");
            setError("");
          }}>×</button>
        </div>
      )}
      <section className="panel min-w-0 scroll-mt-5" ref={editor}>
        <h2>{editing ? "Edit" : "Add"} {noun}</h2>
        <form key={formKey} onSubmit={submit}>
          <fieldset disabled={saving} className="mt-4 min-w-0 space-y-4">
            <Fields item={editing} />
            <div className="flex gap-2">
              <button className="primary" disabled={busy}>
                {saving ? "Saving…" : editing ? "Save changes" : `Add ${noun}`}
              </button>
              {editing && <button className="secondary" type="button" onClick={() => reset()}>Cancel</button>}
            </div>
          </fieldset>
        </form>
      </section>

      <section className="panel min-w-0" aria-busy={loading}>
        <div className="flex items-center justify-between gap-3">
          <h1>{heading} <span className="text-teal-700">({items.length})</span></h1>
          <button className="secondary" onClick={refresh} disabled={busy}>Refresh</button>
        </div>
        <input type="search" className="mt-4" value={query} onChange={event => setQuery(event.target.value)}
          placeholder="Search by title" aria-label={`Search ${heading.toLowerCase()} by title`} />
        {loading ? <p role="status" className="mt-4">Loading {heading.toLowerCase()}…</p>
          : loadError ? <p role="alert" className="error mt-4">{loadError}</p>
          : !visible.length ? (
            <p className="py-8 text-center text-slate-600">
              {items.length ? "No titles match your search." : `No ${heading.toLowerCase()} yet. Add your first ${noun} using the form.`}
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {visible.map(item => (
                <li key={item._id} className="flex flex-wrap items-center gap-3 py-4 last:pb-0">
                  <div className="flex min-w-[min(100%,12rem)] flex-1 items-center gap-3">
                    <Summary item={item} />
                  </div>
                  <div className="ml-auto flex gap-2">
                    <button className="secondary" disabled={busy} onClick={() => reset(item)}>Edit</button>
                    <button className="secondary text-danger hover:bg-red-50" disabled={busy}
                      onClick={() => confirmDelete(item)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
      </section>
    </div>
  );
}
