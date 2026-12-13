import { useEffect, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import LoadingImage from "./LoadingImage";

// pdf.js parses PDFs in a web worker. This form works with Vite and webpack 5.
GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const RENDER_WIDTH = 1900; // pixel width each PDF page is rasterized at

// Below this width the book shows one page at a time; at or above it
// (iPad and desktop) it shows two pages side by side.
const MOBILE_BREAKPOINT = 768;

// Every tech pack is US Letter on its side: 11 wide × 8.5 tall.
const PAGE_WIDTH = 1100; // largest a single page may grow to, in px
const PAGE_HEIGHT = Math.round(PAGE_WIDTH * (8.5 / 11)); // 850

// Draws one PDF page onto a canvas and returns it as an image blob URL.
async function renderPage(pdf, pageNumber, targetWidth) {
  const page = await pdf.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: targetWidth / base.width });

  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const canvasContext = canvas.getContext("2d");

  await page.render({ canvas, canvasContext, viewport }).promise;
  page.cleanup();

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.92),
  );
  return {
    url: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
  };
}

export default function PdfTechpack({ pdfUrl, alt, documentText }) {
  const [isMobile, setIsMobile] = useState(false);
  const [open, setOpen] = useState(false);
  const [pdf, setPdf] = useState(null);
  const [cover, setCover] = useState(null); // page 1: { url, width, height }
  const [pages, setPages] = useState(null); // every page, once all are rendered
  const [wantPages, setWantPages] = useState(false);
  const [error, setError] = useState(null);
  const urlsRef = useRef([]); // blob URLs to free on unmount

  useEffect(() => {
    const handleResize = () =>
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load the PDF and render only page 1 as the cover.
  useEffect(() => {
    let cancelled = false;
    setPdf(null);
    setCover(null);
    setPages(null);
    setError(null);

    const task = getDocument({ url: pdfUrl });
    task.promise
      .then(async (doc) => {
        if (cancelled) return;
        setPdf(doc);
        const first = await renderPage(doc, 1, RENDER_WIDTH);
        if (cancelled) return URL.revokeObjectURL(first.url);
        urlsRef.current.push(first.url);
        setCover(first);
      })
      .catch((err) => {
        console.error("PdfTechpack failed to load:", pdfUrl, err);
        if (!cancelled) setError(err);
      });

    return () => {
      cancelled = true;
      task.destroy();
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      urlsRef.current = [];
    };
  }, [pdfUrl]);

  // Render the remaining pages once the visitor shows interest
  // (hover, focus or click), so a grid of PDFs doesn't render everything up front.
  useEffect(() => {
    if (!wantPages || !pdf || !cover || pages) return;
    let cancelled = false;

    (async () => {
      const rest = [];
      for (let n = 2; n <= pdf.numPages; n++) {
        const p = await renderPage(pdf, n, RENDER_WIDTH);
        if (cancelled) return URL.revokeObjectURL(p.url);
        urlsRef.current.push(p.url);
        rest.push(p);
      }
      if (!cancelled) setPages([cover, ...rest]);
    })().catch((err) => {
      console.error("PdfTechpack failed to render pages:", pdfUrl, err);
      if (!cancelled) setError(err);
    });

    return () => {
      cancelled = true;
    };
  }, [wantPages, pdf, cover, pages]);

  // Close the modal with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function openBook() {
    if (!cover) return;
    setWantPages(true);
    setOpen(true);
  }

  return (
    <>
      {/* Cover (page 1 of the PDF) */}
      <div className="flex justify-center mb-4 w-full">
        <div
          className="group relative w-full aspect-[11/8.5] rounded-md overflow-hidden border border-black dark:border-white"
          onMouseEnter={() => setWantPages(true)}
          onFocus={() => setWantPages(true)}
        >
          {error ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-sm">
              <span>Couldn't load this document.</span>
              <code className="break-all text-xs opacity-70">
                {error.name}: {error.message}
              </code>
            </div>
          ) : cover ? (
            <LoadingImage
              src={cover.url}
              alt={alt}
              onClick={openBook}
              wrapperClassName="w-full h-full"
              placeholderClassName=""
              className="cursor-pointer w-full h-full object-cover"
            />
          ) : (
            <div className="h-full w-full animate-pulse bg-neutral-200 dark:bg-neutral-800" />
          )}

          {/* Hover hint */}
          {cover && !error && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="flex flex-col items-center gap-1 rounded-lg px-5 py-2 text-center text-white">
                {documentText && (
                  <span className="text-2xl font-bold">{documentText}</span>
                )}
                <span className="text-sm opacity-80">
                  Click to view PDF Booklet
                </span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setOpen(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
            aria-label="Close tech pack"
            className="absolute top-4 right-4 text-white text-2xl"
          >
            ✕
          </button>

          <div
            className="w-full mx-4 sm:mx-10 flex justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* react-pageflip doesn't handle pages being added after it mounts,
                so the book only appears once every page is ready. */}
            {pages ? (
              <HTMLFlipBook
                key={isMobile ? "mobile" : "desktop"} // remount when the layout changes
                width={PAGE_WIDTH}
                height={PAGE_HEIGHT}
                size="stretch"
                minWidth={280}
                maxWidth={PAGE_WIDTH}
                minHeight={Math.round(280 * (8.5 / 11))}
                maxHeight={PAGE_HEIGHT}
                drawShadow={true}
                flippingTime={800}
                usePortrait={isMobile} // one page on phones, two on iPad/desktop
                showCover={false}
                useMouseEvents={true}
                responsive={true}
                style={{ width: "100%", height: "auto" }}
              >
                {pages.map((page, i) => (
                  <div
                    key={i}
                    className="border border-black rounded-xl overflow-hidden bg-black flex items-center justify-center"
                  >
                    <img
                      src={page.url}
                      alt={`${alt} (page ${i + 1})`}
                      draggable={false}
                      className="object-contain w-full h-full"
                    />
                  </div>
                ))}
              </HTMLFlipBook>
            ) : (
              <span className="text-sm text-white">Loading document…</span>
            )}
          </div>
        </div>
      )}
    </>
  );
}
