import ContentManager from "../component/ContentManager";
import UploadField from "../component/UploadField";
import { useBlogStore } from "../store/contentStore";

function BlogFields({ item }) {
  return (
    <>
      <label className="field">
        Title
        <input name="blogTitel" defaultValue={item?.blogTitel} autoFocus={!!item} required />
      </label>
      <label className="field">
        Content
        <textarea name="blogContent" rows={7} defaultValue={item?.blogContent} required />
      </label>
      <UploadField label="Cover image" name="blogimage" accept="image/png,image/jpeg,image/webp"
        hint="PNG, JPG or WebP" current={item?.blogImageLink} />
      <label className="field">
        Status
        <select name="blogState" defaultValue={item?.blogState || "draft"}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </label>
    </>
  );
}

function BlogSummary({ item }) {
  return (
    <>
      {item.blogImageLink && <img key={item.blogImageLink} src={item.blogImageLink} loading="lazy" alt=""
        onError={event => { event.currentTarget.hidden = true; }}
        className="h-12 w-16 shrink-0 rounded-lg bg-mint object-cover" />}
      <div className="min-w-0">
        <h3 className="font-semibold wrap-anywhere">{item.blogTitel}</h3>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
          item.blogState === "published" ? "bg-mint text-teal-800" : "bg-slate-100 text-slate-700"
        }`}>{item.blogState || "Draft"}</span>
      </div>
    </>
  );
}

export default function Blogs() {
  const store = useBlogStore();
  return <ContentManager store={store} heading="Blogs" noun="blog" titleKey="blogTitel"
    Fields={BlogFields} Summary={BlogSummary} />;
}
