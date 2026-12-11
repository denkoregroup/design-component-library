import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BetweenShowsHero, {
  type BetweenShowsPhoto,
} from "@/registry/new-york/blocks/hero-04/hero-04";

const photo = (n: number): BetweenShowsPhoto => ({
  src: `/p${n}.jpg`,
  alt: `Photo ${n}`,
  width: 800,
  height: 1000,
});
const photos = (count: number) => Array.from({ length: count }, (_, i) => photo(i + 1));

function mockMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: reduced && query.includes("reduce"),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

const shown = () => screen.getAllByRole("img").map((img) => img.getAttribute("alt"));

beforeEach(() => {
  vi.useFakeTimers();
  mockMotion(false);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("BetweenShowsHero", () => {
  it("renders only what the props give it", () => {
    render(<BetweenShowsHero headline="A headline" photos={photos(3)} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("A headline");
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(document.querySelector("figcaption")).toBeNull();
  });

  it("renders eyebrow, body and links from props, main link first", () => {
    render(
      <BetweenShowsHero
        headline="H"
        eyebrow="Eyebrow"
        body="Body copy"
        links={[
          { label: "One", href: "/one" },
          { label: "Two", href: "/two" },
        ]}
        photos={photos(3)}
      />,
    );
    expect(screen.getByText("Eyebrow")).toBeTruthy();
    expect(screen.getByText("Body copy")).toBeTruthy();
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["/one", "/two"]);
    expect(links[0].className).toContain("bg-primary");
    expect(links[1].className).not.toContain("bg-primary");
  });

  it("hangs at most three photos, with alt text from props", () => {
    render(<BetweenShowsHero headline="H" photos={photos(6)} />);
    expect(shown()).toEqual(["Photo 1", "Photo 2", "Photo 3"]);
  });

  it("works with fewer than three photos and with none", () => {
    const { unmount } = render(<BetweenShowsHero headline="H" photos={photos(1)} />);
    expect(shown()).toEqual(["Photo 1"]);
    unmount();
    render(<BetweenShowsHero headline="H" photos={[]} />);
    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });

  it("loads the first frame eagerly and the rest lazily", () => {
    render(<BetweenShowsHero headline="H" photos={photos(3)} />);
    const loading = screen.getAllByRole("img").map((i) => i.getAttribute("loading"));
    expect(loading).toEqual(["eager", "lazy", "lazy"]);
  });

  it("swaps one frame at a time, in order", () => {
    render(<BetweenShowsHero headline="H" photos={photos(5)} intervalMs={1000} />);
    act(() => void vi.advanceTimersByTime(1000));
    expect(shown()).toEqual(["Photo 4", "Photo 2", "Photo 3"]);
    act(() => void vi.advanceTimersByTime(1000));
    expect(shown()).toEqual(["Photo 4", "Photo 5", "Photo 3"]);
    act(() => void vi.advanceTimersByTime(1000));
    expect(shown()).toEqual(["Photo 4", "Photo 5", "Photo 1"]);
  });

  it("never shows the same photo twice at once", () => {
    render(<BetweenShowsHero headline="H" photos={photos(4)} intervalMs={1000} />);
    for (let i = 0; i < 12; i++) {
      act(() => void vi.advanceTimersByTime(1000));
      expect(new Set(shown()).size).toBe(3);
    }
  });

  it("does not move when there is nothing more to show", () => {
    render(<BetweenShowsHero headline="H" photos={photos(3)} intervalMs={1000} />);
    act(() => void vi.advanceTimersByTime(5000));
    expect(shown()).toEqual(["Photo 1", "Photo 2", "Photo 3"]);
  });

  it("stays still when the visitor prefers reduced motion", () => {
    mockMotion(true);
    render(<BetweenShowsHero headline="H" photos={photos(6)} intervalMs={1000} />);
    act(() => void vi.advanceTimersByTime(5000));
    expect(shown()).toEqual(["Photo 1", "Photo 2", "Photo 3"]);
  });

  it("only plays the fade for visitors who allow motion", () => {
    render(<BetweenShowsHero headline="H" photos={photos(3)} />);
    const cls = screen.getAllByRole("img")[0].className;
    expect(cls).toContain("motion-safe:animate-");
  });

  it("stops its timer when it unmounts", () => {
    const set = vi.spyOn(window, "setInterval");
    const clear = vi.spyOn(window, "clearInterval");
    const { unmount } = render(<BetweenShowsHero headline="H" photos={photos(6)} />);
    const id = set.mock.results[0].value;
    unmount();
    expect(clear).toHaveBeenCalledWith(id);
  });
});
