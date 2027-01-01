/** Saves text as a file through a temporary object URL. */
export function downloadFile(filename: string, content: string, mime = "text/plain"): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
