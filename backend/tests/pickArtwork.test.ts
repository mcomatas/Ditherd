import { test, expect } from "bun:test";
import { pickArtwork } from "../src/lib/igdb.ts";

const KEY_ART = 2, ARTWORK = 1, KEY_ART_WITH_LOGO = 3, CONCEPT_ART = 4, LOGO = 6, ICON = 12;

const art = (name: string, artwork_type: number, width = 1920, height = 1080, alpha_channel = false) =>
  ({ id: 1, url: `//images.igdb.com/t_thumb/${name}.jpg`, artwork_type, width, height, alpha_channel });

const screenshot = (name: string, width = 1920, height = 1080) =>
  ({ id: 1, url: `//images.igdb.com/t_thumb/${name}.jpg`, width, height });

const pick = (images: Pick<Parameters<typeof pickArtwork>[0], "artworks" | "screenshots">) =>
  pickArtwork({ id: 1, name: "Test Game", ...images });

const url = (name: string) => `https://images.igdb.com/t_1080p/${name}.jpg`;

test("picks by type, whatever order IGDB lists them in", () => {
  const all = [art("concept", CONCEPT_ART), art("withLogo", KEY_ART_WITH_LOGO), art("artwork", ARTWORK), art("keyArt", KEY_ART)];
  expect(pick({ artworks: all })).toBe(url("keyArt"));
  expect(pick({ artworks: all.slice(0, 3) })).toBe(url("artwork"));
  expect(pick({ artworks: all.slice(0, 2) })).toBe(url("withLogo"));
  expect(pick({ artworks: all.slice(0, 1) })).toBe(url("concept"));
});

test("a better type wins over a wider image", () => {
  const artworks = [art("wide", ARTWORK, 3840, 1240), art("keyArt", KEY_ART)];
  expect(pick({ artworks })).toBe(url("keyArt"));
});

test("picks the widest when the types match", () => {
  const artworks = [art("small", KEY_ART, 1280, 720), art("wide", KEY_ART, 3840, 1240), art("medium", KEY_ART)];
  expect(pick({ artworks })).toBe(url("wide"));
});

test("skips logos, icons and see-through images", () => {
  const artworks = [art("logo", LOGO, 5981, 920), art("icon", ICON), art("seeThrough", KEY_ART, 1920, 1080, true)];
  expect(pick({ artworks })).toBeNull();
  expect(pick({ artworks: [...artworks, art("concept", CONCEPT_ART)] })).toBe(url("concept"));
});

test("skips images that are too small or not wide enough", () => {
  expect(pick({ artworks: [art("small", KEY_ART, 1199, 600)] })).toBeNull();
  expect(pick({ artworks: [art("square", KEY_ART, 2000, 2000)] })).toBeNull();
  expect(pick({ artworks: [art("justBigEnough", KEY_ART, 1200, 720)] })).toBe(url("justBigEnough"));
});

test("falls back to the first wide screenshot", () => {
  const screenshots = [screenshot("tiny", 320, 240), screenshot("first"), screenshot("second")];
  expect(pick({ artworks: [art("logo", LOGO)], screenshots })).toBe(url("first"));
  expect(pick({ screenshots })).toBe(url("first"));
  expect(pick({ artworks: [art("concept", CONCEPT_ART)], screenshots })).toBe(url("concept"));
});

test("returns null when there's nothing to use", () => {
  expect(pick({})).toBeNull();
  expect(pick({ artworks: [], screenshots: [screenshot("tiny", 320, 240)] })).toBeNull();
});
