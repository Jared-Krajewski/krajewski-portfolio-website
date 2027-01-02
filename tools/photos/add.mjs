// Puts new photos and videos on the places page. Run with `bun run photos`; see photos/README.md.
import { createHash } from "node:crypto";
import { execFile, spawnSync } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
import exifr from "exifr";
import sharp from "sharp";
import { milesBetween, nameFor } from "./names.mjs";

const run = promisify(execFile);
const site = process.env.SITE ?? fileURLToPath(new URL("../../", import.meta.url));
const inbox = process.env.PHOTOS ?? join(site, "photos");
const outbox = join(site, "public/photos");
const listFile = join(site, "src/data/places.json");
const scratch = mkdtempSync(join(tmpdir(), "photos-"));

/** Photos this close together, in miles, share a place on the map. */
const SAME_PLACE = 15;
/** A file with no location borrows one from whatever was taken within this many hours of it. */
const SAME_OUTING = 2;

const isImage = (file) => /\.(jpe?g|png|heic|heif|webp|avif|tiff?)$/i.test(file);
const isVideo = (file) => /\.(mov|mp4|m4v|webm)$/i.test(file);
const bare = (name) => slugOf(name.replace(/^Near /, ""));
const slugOf = (name) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
/** Within about 3 miles, so the map never points at a front door. */
const blur = (degrees) => Math.round(degrees * 10) / 10;

/** Runs `work` on everything, a few at a time. */
const each = async (items, atOnce, work) => {
  const queue = items.entries();
  await Promise.all(
    Array.from({ length: atOnce }, async () => {
      for (const [index, item] of queue) await work(item, index);
    }),
  );
};

/** Every photo and video, however deep the folders go. */
const filesIn = (folder) => {
  const entries = readdirSync(folder, { withFileTypes: true }).filter(({ name }) => !name.startsWith("."));
  const names = entries.filter((entry) => entry.isFile()).map(({ name }) => name);
  const stills = new Set(names.filter(isImage).map((name) => basename(name, extname(name)).toLowerCase()));
  return [
    ...names
      // Live Photos come with a few seconds of video under the same name. The photo is enough.
      .filter((name) => isImage(name) || (isVideo(name) && !(/\.mov$/i.test(name) && stills.has(basename(name, extname(name)).toLowerCase()))))
      .map((name) => join(folder, name)),
    ...entries.filter((entry) => entry.isDirectory()).flatMap(({ name }) => filesIn(join(folder, name))),
  ];
};

/** A folder can say where its files are from, as "Nara, Japan @ 34.7, 135.8". */
const readFolder = (file) => {
  const match = basename(dirname(file)).match(/^(.+?)\s*@\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)$/);
  if (!match) return {};
  const [name, ...region] = match[1].split(",").map((part) => part.trim());
  return { spot: { lat: +match[2], lon: +match[3] }, label: { name, region: region.join(", ") } };
};

/** "2024:08:31 21:40:02" and "2024-08-31T21:40:02+0200" both become the time on a clock there. */
const clock = (date) => date?.match(/^(\d{4})[:-](\d\d)[:-](\d\d)[T ](\d\d:\d\d:\d\d)/)?.slice(1).join("-").replace(/-(?=\d\d:)/, "T");
const read = async (file) => {
  const { size } = statSync(file);
  const hash = createHash("sha1");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  const found = { file, size, hash: hash.digest("hex").slice(0, 8), video: isVideo(file) };
  if (found.video) {
    const about = spawnSync(ffmpeg.path, ["-hide_banner", "-i", file], { encoding: "utf8" }).stderr;
    const gps = about.match(/location[^:\n]*:\s*([+-][\d.]+)([+-][\d.]+)/i);
    const utc = about.match(/creation_time\s*:\s*(\S+)/)?.[1];
    found.spot = gps ? { lat: +gps[1], lon: +gps[2] } : undefined;
    found.taken = clock(about.match(/creationdate\s*:\s*(\S+)/i)?.[1] ?? (utc && new Date(utc).toLocaleString("sv")));
    found.isHdr = /arib-std-b67|smpte2084/.test(about);
    found.side = Math.max(...(about.match(/Video:.*?(\d{3,5})x(\d{3,5})/)?.slice(1).map(Number) ?? [0]));
  } else {
    const [gps, tags] = await Promise.all([
      exifr.gps(file).catch(() => null),
      exifr.parse(file, { pick: ["DateTimeOriginal", "CreateDate", "SubSecTimeOriginal", "Make", "Model"], reviveValues: false }).catch(() => null),
    ]);
    found.spot = Number.isFinite(gps?.latitude) ? { lat: gps.latitude, lon: gps.longitude } : undefined;
    // With no camera or location beside it, a date usually comes from whatever app saved the file.
    if (found.spot || tags?.Make || tags?.Model) found.taken = clock(tags?.DateTimeOriginal ?? tags?.CreateDate);
    const fraction = String(tags?.SubSecTimeOriginal ?? "").match(/^\d+/)?.[0];
    if (tags?.DateTimeOriginal && found.taken && Number(fraction)) found.taken += `.${fraction}`;
  }
  // Some cameras write 0, 0 when they don't know.
  if (found.spot && !found.spot.lat && !found.spot.lon) found.spot = undefined;
  const folder = readFolder(file);
  return folder.spot ? { ...found, ...folder } : found;
};

/** A rough sketch of a picture: where it gets darker from left to right, and its colors. Survives resizing and converting. */
const sketch = async (file, video) => {
  let picture = file;
  if (video) {
    picture = (await run(ffmpeg.path, ["-loglevel", "error", "-i", file, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { encoding: "buffer", maxBuffer: 1e8 })).stdout;
  } else if (/\.hei[cf]$/i.test(file)) {
    picture = join(scratch, `${createHash("sha1").update(file).digest("hex")}.jpg`);
    await run("sips", ["-s", "format", "jpeg", "-Z", "400", file, "--out", picture]);
  }
  const [pixels, colors] = await Promise.all([
    sharp(picture).rotate().greyscale().resize(17, 16, { fit: "fill" }).raw().toBuffer(),
    sharp(picture).rotate().removeAlpha().toColourspace("srgb").resize(12, 12, { fit: "fill" }).raw().toBuffer(),
  ]);
  return { shades: Array.from({ length: 256 }, (_, i) => pixels[i + (i >> 4)] > pixels[i + (i >> 4) + 1]), colors };
};
const sideOf = async (file) => {
  if (/\.hei[cf]$/i.test(file)) return Math.max(...(await run("sips", ["-g", "pixelWidth", "-g", "pixelHeight", file])).stdout.match(/\d+$/gm).map(Number));
  const { width, height } = await sharp(file).metadata();
  return Math.max(width, height);
};

/** Whether two files are the same shot, going by when they were taken and then by how they look. */
const isSameShot = (a, b) => {
  if (Boolean(a.video) !== Boolean(b.video) || !a.sketch || !b.sketch) return false;
  const [x, y] = [a.taken ?? "", b.taken ?? ""];
  const difference = a.sketch.shades.filter((dark, i) => dark !== b.sketch.shades[i]).length / 256;
  const shift = a.sketch.colors.reduce((sum, color, i) => sum + Math.abs(color - b.sketch.colors[i]), 0) / a.sketch.colors.length;
  if (x.length > 10 && y.length > 10) {
    if (x.slice(0, 19) !== y.slice(0, 19)) return false;
    // The same thousandth of a second is the same shot, even if one has been cropped.
    return (x.length > 19 && x === y) || (!(x.length > 19 && y.length > 19) && difference < 0.3);
  }
  // Copies sent through a chat app usually lose their time. Different photos can look alike when they're
  // mostly sky, but then the colors give them away.
  return !(x && y && x.slice(0, 10) !== y.slice(0, 10)) && difference < 0.12 && shift < 16;
};

/** Square, for when they're all shown together. */
const makeTile = (picture, id, video) =>
  sharp(picture)
    .rotate()
    // A video plays on top of its still, and those only ever crop from the middle.
    .resize({ width: 400, height: 400, fit: "cover", position: video ? "centre" : sharp.strategy.attention })
    .webp({ quality: 68 })
    .toFile(join(outbox, `${id}-tile.webp`));
/** A light copy of a video, for playing in one of those tiles. */
const makeSmallClip = (id) =>
  run(ffmpeg.path, ["-y", "-loglevel", "error", "-i", join(outbox, `${id}.webm`), "-vf", "scale=400:400:force_original_aspect_ratio=increase:force_divisible_by=2", "-c:v", "libvpx-vp9", "-crf", "40", "-b:v", "300k", "-row-mt", "1", "-threads", "8", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p", join(outbox, `${id}-small.webm`)]);

/** Everything saved here has its hidden details (location and camera) left behind. */
const convert = async ({ file, video, isHdr }, id) => {
  let picture = file;
  if (video) {
    let source = file;
    if (isHdr) {
      // Only the Mac's own converter gets an iPhone's HDR colors right.
      source = join(scratch, `${id}.mov`);
      await run("avconvert", ["--preset", "PresetHighestQuality", "--source", file, "--output", source, "--replace"]);
    }
    const clip = join(outbox, `${id}.webm`);
    await run(ffmpeg.path, ["-y", "-loglevel", "error", "-i", source, "-map", "0:v:0", "-an", "-map_metadata", "-1", "-vf", "fps=30,scale=1280:1280:force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "1300k", "-row-mt", "1", "-threads", "8", "-deadline", "good", "-cpu-used", "3", "-pix_fmt", "yuv420p", clip]);
    await makeSmallClip(id);
    picture = join(scratch, `${id}.png`);
    await run(ffmpeg.path, ["-y", "-loglevel", "error", "-i", clip, "-vf", "thumbnail", "-frames:v", "1", picture]);
    if (source !== file) rmSync(source);
  } else if (/\.hei[cf]$/i.test(file)) {
    picture = join(scratch, `${id}.jpg`);
    await run("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "95", file, "--out", picture]);
  }
  const save = (size, quality, options, suffix) =>
    sharp(picture).rotate().resize({ width: size, height: size, fit: "inside", withoutEnlargement: true, ...options }).webp({ quality }).toFile(join(outbox, `${id}${suffix}.webp`));
  const [{ width, height }] = await Promise.all([
    save(1600, 74, {}, ""),
    save(800, 70, {}, "-small"),
    makeTile(picture, id, video),
    save(220, 76, { fit: "cover", position: sharp.strategy.attention, withoutEnlargement: false }, "-dot"),
  ]);
  if (picture !== file) rmSync(picture);
  return { width, height };
};

mkdirSync(outbox, { recursive: true });
const places = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : [];
const save = () => {
  const list = places.filter((place) => place.photos.length);
  // Oldest first, with any that have no date at the end.
  list.forEach((place) => place.photos.sort((a, b) => (a.taken ?? "9999").localeCompare(b.taken ?? "9999")));
  writeFileSync(listFile, `${JSON.stringify(list, null, 2)}\n`);
  return list;
};

const files = filesIn(inbox);
const found = [];
if (files.length) console.log(`Looking through ${plural(files.length, "file")}...`);
await each(files, 8, async (file) => found.push(await read(file)));
found.sort((a, b) => (a.taken ?? "").localeCompare(b.taken ?? "") || a.file.localeCompare(b.file));

// Skips what's already on the map, and the second copy of anything that's in the folder twice.
const known = new Set(places.flatMap((place) => place.photos.map(({ id }) => id.slice(-8))));
const unseen = found.filter(({ hash }) => !known.has(hash) && known.add(hash));

// The same shot can come back as a different file: resized, edited, or in another format.
const shots = unseen.length
  ? places.flatMap((place) => place.photos.map((photo) => ({ ...photo, photo, place, side: Math.max(photo.width, photo.height) })))
  : [];
await each([...shots, ...unseen], 6, async (shot) => {
  const source = shot.file ?? join(outbox, `${shot.id}${shot.video ? ".webm" : "-small.webp"}`);
  shot.sketch = await sketch(source, shot.video).catch(() => undefined);
  if (shot.file && !shot.video) shot.side = await sideOf(source).catch(() => 0);
});
for (const item of [...unseen].sort((a, b) => b.side - a.side)) {
  const index = shots.findIndex((shot) => isSameShot(item, shot));
  const twin = shots[index];
  if (!twin) {
    shots.push(item);
  } else if (twin.photo && twin.side < (item.video ? 1280 : 1600) && item.side > twin.side * 1.2) {
    // This one's sharper than the copy on the site, so it takes over.
    Object.assign(item, { replaces: twin.photo, home: twin.place, taken: item.taken ?? twin.taken });
    shots[index] = item;
  } else {
    item.copyOf = twin;
    twin.spot ??= item.spot;
    twin.taken ??= item.taken;
  }
}
const fresh = unseen.filter(({ copyOf }) => !copyOf);

const located = found.filter(({ spot, taken }) => spot && taken);
const lost = [];
for (const item of fresh) {
  if (item.spot || item.home) continue;
  const hoursFrom = (other) => Math.abs(Date.parse(`${item.taken}Z`) - Date.parse(`${other.taken}Z`)) / 36e5;
  const nearest = item.taken && located.reduce((best, other) => (!best || hoursFrom(other) < hoursFrom(best) ? other : best), undefined);
  if (nearest && hoursFrom(nearest) <= SAME_OUTING) Object.assign(item, { spot: nearest.spot, label: nearest.label });
  else lost.push(item);
}

// Each file joins the closest place on the map, or starts a new one.
const groups = [];
const byDistance = (spot, list) =>
  list.map((item) => ({ item, miles: milesBetween(spot, item) })).sort((a, b) => a.miles - b.miles)[0] ?? { miles: Infinity };
for (const item of fresh.filter(({ spot, home }) => spot && !home)) {
  const label = item.label ?? nameFor(item.spot);
  const isSame = ({ name, region }) => bare(name) === bare(label.name) && region === label.region;
  let home = places.find(isSame);
  if (!home && !item.label) {
    const { item: place, miles } = byDistance(item.spot, [...places, ...groups]);
    if (miles <= SAME_PLACE) home = place;
  }
  home ??= groups.find((group) => group.labels.some(isSame));
  if (!home) groups.push((home = { ...item.spot, labels: [], spots: [], photos: [] }));
  home.labels?.push(label);
  home.spots?.push(item.spot);
  item.home = home;
}
for (const { labels, spots, photos } of groups) {
  const count = (label) => labels.filter(({ name }) => name === label.name).length;
  const common = labels.reduce((best, label) => (count(label) > count(best) ? label : best));
  const { name, region } = labels.find((label) => label.name === common.name.replace(/^Near /, "")) ?? common;
  const middle = (key) => blur(spots.reduce((sum, spot) => sum + spot[key], 0) / spots.length);
  const isTaken = places.some((place) => slugOf(place.name) === slugOf(name));
  const place = { name: isTaken && region ? `${name}, ${region}` : name, region, lat: middle("lat"), lon: middle("lon"), photos };
  places.push(place);
  fresh.filter(({ home }) => home?.photos === photos).forEach((item) => (item.home = place));
}

const ready = fresh.filter(({ home }) => home);
const broken = [];
let done = 0;
const add = async (item) => {
  const { file, hash, home, video, taken } = item;
  const id = `${slugOf(home.name)}-${hash}`;
  try {
    const size = await convert(item, id);
    const alt = item.replaces?.alt;
    home.photos.push({ id, ...size, ...(video && { video }), ...(taken && { taken }), ...(alt && { alt }) });
    if (item.replaces) home.photos.splice(home.photos.indexOf(item.replaces), 1);
  } catch (error) {
    broken.push(`${relative(inbox, file)} (${String(error.stderr || error.message).trim().split("\n")[0]})`);
  }
  done += 1;
  console.log(`  ${done} of ${ready.length}  ${home.name}: ${basename(file)}`);
  // So stopping partway through doesn't lose what's finished.
  if (done % 20 === 0) save();
};
await each(ready.filter(({ video }) => !video), 4, add);
await each(ready.filter(({ video }) => video), 1, add);

const list = save();
// Anything no longer in places.json comes off the site too.
const shown = list.flatMap((place) => place.photos);
const kept = new Set(shown.map(({ id }) => id));
for (const { id, video } of shown) {
  if (!existsSync(join(outbox, `${id}-tile.webp`))) await makeTile(join(outbox, `${id}.webp`), id, video);
  if (video && !existsSync(join(outbox, `${id}-small.webm`))) await makeSmallClip(id);
}
const photoOf = (file) => file.replace(/(-small|-tile|-dot)?\.web[pm]$/, "");
let bytes = 0;
for (const file of readdirSync(outbox)) {
  const path = join(outbox, file);
  if (kept.has(photoOf(file))) bytes += statSync(path).size;
  else rmSync(path);
}
rmSync(scratch, { recursive: true });

// Once a file's copies are safely saved, the original goes in the Trash, along with the extras Apple
// exports beside it: a Live Photo's video and the .aae file that lists edits.
const stem = (name) => basename(name, extname(name)).toLowerCase();
const idOf = ({ hash, id, copyOf }) => [...kept].find((photo) => photo === id || (hash && photo.endsWith(`-${hash}`))) ?? (copyOf && idOf(copyOf));
const isSaved = (item) => {
  const { video } = item;
  const id = idOf(item);
  return id && [".webp", "-small.webp", "-tile.webp", "-dot.webp", ...(video ? [".webm", "-small.webm"] : [])].every((end) => existsSync(join(outbox, id + end)));
};
const originals = found.filter(isSaved).flatMap(({ file, video }) => [
  file,
  ...readdirSync(dirname(file))
    .filter((name) => stem(name) === stem(file) && (/\.aae$/i.test(name) || (!video && /\.mov$/i.test(name))))
    .map((name) => join(dirname(file), name)),
]);
let isTidy = true;
try {
  const queue = [...new Set(originals)];
  while (queue.length) await run("trash", queue.splice(0, 200));
} catch {
  isTidy = false;
}
const removeEmpty = (folder) => {
  for (const entry of readdirSync(folder, { withFileTypes: true })) if (entry.isDirectory() && !entry.name.startsWith(".")) removeEmpty(join(folder, entry.name));
  if (folder !== inbox && readdirSync(folder).every((name) => name === ".DS_Store")) rmSync(folder, { recursive: true });
};
if (isTidy) removeEmpty(inbox);

const megabytes = (size) => `${(size / 1e6).toFixed(size < 1e7 ? 1 : 0)} MB`;
const added = ready.filter(isSaved);
console.log(`\nAdded ${plural(added.length, "file")}. ${kept.size} on the map from ${plural(list.length, "place")}, ${megabytes(bytes)} in all.`);
if (added.length) console.log(`The new ones were ${megabytes(added.reduce((sum, { size }) => sum + size, 0))} before converting.`);
if (originals.length) console.log(isTidy ? "The originals are in the Trash." : "Couldn't move the originals to the Trash, so they're still in the folder.");
const inPlace = (place) => (place ? `one in ${place.name}` : "another in the folder");
const copies = [
  // The very same file
  ...found.filter((item) => !unseen.includes(item)).map(({ file, hash }) => ({ file, same: inPlace(list.find((place) => place.photos.some(({ id }) => id.endsWith(hash)))) })),
  ...unseen.filter(({ copyOf }) => copyOf).map(({ file, copyOf }) => ({ file, same: copyOf.file ? relative(inbox, copyOf.file) : inPlace(copyOf.place) })),
];
const sharper = added.filter(({ replaces }) => replaces);
const show = (items) => items.slice(0, 12).map((item) => `\n  ${item}`).join("") + (items.length > 12 ? `\n  and ${items.length - 12} more` : "");
if (sharper.length) console.log(`\n${sharper.length} replaced a smaller copy that was already on the map:${show(sharper.map(({ file }) => relative(inbox, file)))}`);
if (copies.length)
  console.log(`\nSkipped ${copies.length} that ${copies.length === 1 ? "is a copy" : "are copies"}:${show(copies.map(({ file, same }) => `${relative(inbox, file)} (same as ${same})`))}`);
if (lost.length)
  console.log(`\nNo location is saved in ${plural(lost.length, "file")}, so ${lost.length === 1 ? "it isn't" : "they aren't"} on the map. photos/README.md says how to add one.${show(lost.map(({ file }) => relative(inbox, file)))}`);
if (broken.length) console.log(`\nCouldn't convert ${plural(broken.length, "file")}:${show(broken)}`);
