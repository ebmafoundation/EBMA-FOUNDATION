import ContentManager from "../component/ContentManager";
import UploadField from "../component/UploadField";
import { useResourceStore } from "../store/contentStore";

function ResourceFields({ item }) {
  return (
    <>
      <label className="field">
        Title
        <input name="reportTitel" defaultValue={item?.reportTitel} autoFocus={!!item} required />
      </label>
      <label className="field">
        Description
        <textarea name="reportText" rows={6} defaultValue={item?.reportText} required />
      </label>
      <UploadField label="Report PDF" name="pdf" accept="application/pdf" hint="PDF" current={item?.pdfUrl} />
    </>
  );
}

function ResourceSummary({ item }) {
  return (
    <div className="min-w-0 wrap-anywhere">
      <h3 className="font-semibold">{item.reportTitel || "Untitled report"}</h3>
      <p className="my-1 line-clamp-2 text-sm text-slate-600">{item.reportText}</p>
      {item.pdfUrl && <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer"
        className="text-sm font-semibold text-teal-800 underline underline-offset-2">View PDF</a>}
    </div>
  );
}

export default function Resources() {
  const store = useResourceStore();
  return <ContentManager store={store} heading="Resources" noun="resource" titleKey="reportTitel"
    Fields={ResourceFields} Summary={ResourceSummary} />;
}
