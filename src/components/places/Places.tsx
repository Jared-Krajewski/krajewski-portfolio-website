import { useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { placePath, placeSlug, places, tilesPath } from "../../utils/places";
import PlaceWorld from "./PlaceWorld";
import PlacesGlobe from "./PlacesGlobe";

/**
 * The globe at /places, or every photo as tiles at /places/photos, with /places/:placeName
 * opening on top of either one. Loaded when first needed.
 */
export default function Places() {
  const { pathname } = useLocation();
  const place = places.find((item) => placePath(item) === pathname);
  const isHere = pathname.startsWith("/places");
  const [isTiled, setIsTiled] = useState(pathname === tilesPath);
  // Closing a place goes back to whichever view it was opened from.
  if (isHere && !place && isTiled !== (pathname === tilesPath)) setIsTiled(!isTiled);

  return (
    <>
      <PlacesGlobe openPlace={place} isTiled={isTiled} />
      <AnimatePresence>
        {place && <PlaceWorld key={placeSlug(place)} place={place} home={isTiled ? tilesPath : "/places"} />}
      </AnimatePresence>
    </>
  );
}
