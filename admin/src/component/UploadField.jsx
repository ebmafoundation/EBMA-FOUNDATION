function validateFile(event) {
  const input = event.currentTarget;
  const file = input.files[0];
  let error = "";
  if (file) {
    if (!input.accept.split(",").includes(file.type)) error = "Choose a supported file type.";
    else if (!file.size) error = "The file is empty.";
    else if (file.size > 10 * 1024 * 1024) error = "Choose a file up to 10 MB.";
  }
  input.setCustomValidity(error);
  if (error) input.reportValidity();
}

export default function UploadField({ name, label, accept, current, hint }) {
  return (
    <div className="space-y-1.5">
      <label className="field">
        {label}
        <input type="file" name={name} accept={accept} required={!current}
          onChange={validateFile} aria-describedby={name + "-hint"} />
      </label>
      <p className="text-sm text-slate-600" id={name + "-hint"}>
        {hint} up to 10 MB.
        {current && <> Leave blank to keep the{" "}
          <a href={current} target="_blank" rel="noopener noreferrer" className="text-teal-800 underline">
            current file
          </a>.</>}
      </p>
    </div>
  );
}
