// Turns coordinates into a name for the map without asking anyone online. Towns come from
// GeoNames (CC BY 4.0) through the all-the-cities package, national parks from Natural Earth
// (public domain).
import { readFileSync } from "node:fs";
import cities from "all-the-cities";

const parks = JSON.parse(readFileSync(new URL("parks.json", import.meta.url), "utf8"));
const countries = new Intl.DisplayNames("en", { type: "region" });
const states = Object.fromEntries(
  "AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC District of Columbia,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming"
    .split(",")
    .map((line) => [line.slice(0, 2), line.slice(3)]),
);
const provinces = { "01": "Alberta", "02": "British Columbia", "03": "Manitoba", "04": "New Brunswick", "05": "Newfoundland and Labrador", "07": "Nova Scotia", "08": "Ontario", "09": "Prince Edward Island", 10: "Quebec", 11: "Saskatchewan", 12: "Yukon", 13: "Northwest Territories", 14: "Nunavut" };

const RAD = Math.PI / 180;
export const milesBetween = (a, b) => {
  const h = Math.sin(((b.lat - a.lat) * RAD) / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(((b.lon - a.lon) * RAD) / 2) ** 2;
  return 7918 * Math.asin(Math.min(1, Math.sqrt(h)));
};

const isInside = ({ lat, lon }, shape) => {
  let inside = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [x, y] = shape[i];
    const [u, v] = shape[j];
    if (y > lat !== v > lat && lon < ((u - x) * (lat - y)) / (v - y) + x) inside = !inside;
  }
  return inside;
};
/** The park outlines are rough, so just outside one counts too. */
const parkAt = (spot) =>
  parks.find((park) => park.shapes.some((shape) => isInside(spot, shape))) ??
  parks.find((park) => park.shapes.some((shape) => shape.some(([lon, lat]) => milesBetween(spot, { lat, lon }) < 2)));

/** The closest town, leaning toward ones people have heard of. */
const townNear = (spot) => {
  let best;
  for (const reach of [1, 8, 180]) {
    for (const city of cities) {
      const [lon, lat] = city.loc.coordinates;
      if (Math.abs(lat - spot.lat) > reach) continue;
      const miles = milesBetween(spot, { lat, lon });
      const score = miles - 3 * Math.log10(Math.max(1000, city.population));
      if (!best || score < best.score) best = { city, miles, score };
    }
    if (best && best.miles < reach * 69) return best;
  }
  return best;
};

const regionOf = (city) =>
  (city.country === "US" && states[city.adminCode]) || (city.country === "CA" && provinces[city.adminCode]) || countries.of(city.country);

export const nameFor = (spot) => {
  const { city, miles } = townNear(spot);
  const region = regionOf(city);
  const park = parkAt(spot);
  if (park) return { name: park.name.replace(/ and Preserve$/, ""), region };
  const town = city.name.replace(/-(shi|ku|machi|chō)$/, "");
  return { name: miles > 12 ? `Near ${town}` : town, region };
};
