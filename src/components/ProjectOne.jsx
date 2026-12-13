import { useState } from "react";
import LoadingImage from "./LoadingImage";
import PdfTechpack from "./PdfTechpack";

const pdfGarments = [
  {
    pdfUrl:
      "https://sthieme-portfolio-assets.s3.us-east-2.amazonaws.com/projects/SOAD_toxicity_25th/System_Of_A_Down_presentation_small.pdf",
    alt: "System Of A Down Graphic Delivery File",
    documentText: "Presentation",
  },
  {
    pdfUrl:
      "https://sthieme-portfolio-assets.s3.us-east-2.amazonaws.com/projects/SOAD_toxicity_25th/System_Of_A_Down_mockups_small.pdf",
    alt: "System Of A Down Design Mock Up PDF",
    documentText: "Mock-Ups",
  },
  // add more PDFs here...
];

const garment_photos = [
  {
    src: "https://sthieme-portfolio-assets.s3.us-east-2.amazonaws.com/produced_garments/_WARNER/SOAD_White.png",
    alt: "T-Shirt designed by me, alongside the Warner Music Group, for System Of A Down's TOXICITY album 25th Anniversary",
  },
];

export default function ProjectOne() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <div className="px-5 pb-2 md:w-[40%] w-full mx-auto">
        <div className="grid grid-cols-1 gap-4 py-3 mb-16">
          {garment_photos.map((garment, i) => (
            <LoadingImage
              key={i}
              src={garment.src}
              alt={garment.alt}
              wrapperClassName="w-full"
              placeholderClassName="min-h-[260px]"
              className="w-full h-auto hover:opacity-70"
            />
          ))}
        </div>
      </div>

      <div className="md:w-[80%] w-full px-3 mx-auto">
        <p className="text-xl font-semibold">
          Celebrating 25 years of System Of A Down's <i>Toxicity</i>
        </p>

        {/* Hidden on mobile until "Read more" is tapped; always shown from md up */}
        <div
          id="soad-details"
          className={`${expanded ? "block" : "hidden"} md:block`}
        >
          <p className="text-base">
            I worked as a freelance designer, alongside Warner Music's internal
            design team, to develop a collection celebrating 25 years of System
            Of A Down's <i>Toxicity</i>. The item imaged above was one of a few
            of my own designs that were made available for purchase by everyday
            consumers.
          </p>
          <br />
          <p className="text-base">
            I prefer to keep what you see on this site to images I can produce
            myself. I captured and treated the image above using my iPhone and
            Photoshop. Unfortunately, the major part of what was made was
            exclusively sold during their 2026 European tour, which I was unable
            to attend. Thus, I was not able to attain those items (yet) and
            haven't had the opportunity to photograph them.
          </p>
        </div>

        {/* Mobile-only toggle */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls="soad-details"
          className="md:hidden mt-1 text-sm underline opacity-80 py-4"
        >
          {expanded ? "Show less" : "Read more…"}
        </button>

        <br />
        <p className="text-base font-bold">
          Project Documents - full submissions
        </p>
        <p className="text-xs">
          Below, find documents with more graphics and mockups
        </p>
      </div>

      {/* <div className="md:w-[80%] w-full px-3 mx-auto">
        <p className="text-xl font-semibold">
          Celebrating 25 years of System Of A Down's <i>Toxicity</i>
        </p>
        <p className="text-l">
          I worked as a freelance designer, alongside Warner Music's internal
          design team, to develop a collection celebrating 25 years of System Of
          A Down's <i>Toxicity</i>. The item imaged above was one of a few of my
          own designs that were made available for purchase by every day
          consumers.
        </p>
        <br />
        <p className="text-l">
          I prefer to keep what you see on this site to images I can produce
          myself. I captured and treated the image above using my IPhone and
          Photoshop. Unfortuantely, The major part of what was made was
          exclusively sold during their 2026 European tour, which I was unable
          to attend. Thus, I was not able to attain those items (yet) and
          haven't had the opportunity to photograph them.
        </p>
        <br />
        <p className="text-l font-bold">Project Docuemnts - full submissions</p>
        <p className="text-xs">
          Below, find documents with more graphics and mockups
        </p>
      </div> */}

      <br />
      <div className="w-[90%] mx-auto grid md:grid-cols-2 lg:grid-cols-2 sm:grid-cols-1 gap-4">
        {pdfGarments.map((g) => (
          <PdfTechpack
            key={g.pdfUrl}
            pdfUrl={g.pdfUrl}
            alt={g.alt}
            documentText={g.documentText}
          />
        ))}
      </div>
    </div>
  );
}
