# Adding photos to the places page

1. In Apple Photos, select what you want and choose **File > Export > Export Unmodified Original**. Export into this folder. Photos and videos can all go in together.
2. Run `bun run photos` from the top of the project.
3. Check it with `bun run dev`, then commit.

Each file goes on the map by the location and date saved inside it. Ones taken within 15 miles of each other share a place, named for the closest town or US national park. Photos become WebP and videos become WebM with no sound. The published copies leave out the exact location, and the pin is only good to about 3 miles.

Once a file is converted, its original moves from here to the Trash. Yours in Apple Photos isn't touched. Anything that couldn't be added stays here, so you can see what's left.

- **Added it already?** Copies are skipped, going by the time each was taken and how it looks. If the new one is sharper than what's on the site, it takes over.
- **Want the edited version?** Use **Export Photos** instead, and tick **Location Information**.
- **Better name?** Change `name` in `src/data/places.json`. New photos from nearby will still join it.
- **No location saved?** A file borrows one from anything taken within 2 hours of it. Otherwise, put it in a folder that says where: `Nara, Japan @ 34.7, 135.8`
- **Describing one?** Add `"alt": "what's in the picture"` to its entry in `src/data/places.json`. Screen readers read it out.
- **Taking one down?** Delete its entry from `src/data/places.json`, then run `bun run photos` again.

Town names come from [GeoNames](https://www.geonames.org) and park outlines from [Natural Earth](https://www.naturalearthdata.com). Both are looked up on your computer.
