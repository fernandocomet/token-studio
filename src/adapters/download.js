// Replaces the claude.ai `downloads` capability: a plain browser download.
export const download = {
  async save({ filename, data }) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mimeFor(filename) });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};

function mimeFor(name) {
  if (/\.json$/i.test(name)) return "application/json";
  if (/\.css$/i.test(name)) return "text/css";
  if (/\.(md|mdx)$/i.test(name)) return "text/markdown";
  if (/\.html$/i.test(name)) return "text/html";
  return "text/plain";
}
