import BetweenShowsHero, {
  type BetweenShowsPhoto,
} from "@/registry/new-york/blocks/hero-04/hero-04";

// Preview only. Every word and image here is a stand-in; a real site passes its own.
function placeholder(n: number, w: number, h: number, tone: number): BetweenShowsPhoto {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<rect width="100%" height="100%" fill="oklch(${tone} 0 0)"/>` +
    `<text x="50%" y="50%" fill="oklch(0.985 0 0)" font-family="sans-serif" font-size="${Math.round(w / 14)}" text-anchor="middle">Photo ${n}</text>` +
    `</svg>`;
  return {
    src: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    alt: `Placeholder photo ${n}`,
    width: w,
    height: h,
    caption: `Caption ${n}`,
  };
}

const PHOTOS = [
  placeholder(1, 800, 1000, 0.45),
  placeholder(2, 600, 800, 0.55),
  placeholder(3, 900, 600, 0.4),
  placeholder(4, 800, 1000, 0.6),
  placeholder(5, 600, 800, 0.35),
  placeholder(6, 900, 600, 0.5),
];

export default function BetweenShowsHeroPreview() {
  return (
    <BetweenShowsHero
      eyebrow="Eyebrow text"
      headline="Headline goes here"
      body="Supporting text comes from the site that installs this component."
      links={[
        { label: "Primary link", href: "#" },
        { label: "Secondary link", href: "#" },
      ]}
      photos={PHOTOS}
    />
  );
}
