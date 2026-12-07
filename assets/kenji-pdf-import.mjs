export async function extractPdfText(file, limit) {
  if (file.size > 2_000_000) throw new Error("Choose a PDF under 2 MB.");

  let pdfjs;
  try {
    pdfjs = await import("/assets/pdfjs/pdf.min.mjs");
  } catch {
    throw new Error("PDF reader unavailable. Try again after reloading.");
  }
  pdfjs.GlobalWorkerOptions.workerSrc = "/assets/pdfjs/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    isEvalSupported: false,
    useWasm: false,
    disableFontFace: true,
    cMapUrl: "/assets/pdfjs/cmaps/",
    cMapPacked: true,
    stopAtErrors: true
  });
  const timeout = setTimeout(() => { void task.destroy().catch(() => {}); }, 15_000);
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 30) throw new Error("Choose a PDF with 30 pages or fewer.");
    const pages = [];
    let length = 0;
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      const text = content.items.map(item => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "")).join("").trim();
      page.cleanup();
      if (!text) continue;
      length += text.length + (pages.length ? 2 : 0);
      if (length > limit) throw new Error("PDF text exceeds the draft limit. Choose a shorter excerpt.");
      pages.push(text);
    }
    if (!pages.length) throw new Error("No selectable text was found. Scanned pages need OCR before import.");
    return pages.join("\n\n");
  } catch (error) {
    if (error.name === "PasswordException") throw new Error("Unlock the PDF before importing it.");
    if (error.name === "InvalidPDFException") throw new Error("Choose a valid PDF.");
    if (task.destroyed) throw new Error("PDF extraction timed out. Choose a smaller PDF.");
    throw error;
  } finally {
    clearTimeout(timeout);
    await task.destroy();
  }
}
