/** Gets the globe on its way as soon as someone looks like they'll open it. */
export const prepareGlobe = () => {
  void import("../places/Places");
  void import("../places/globe").then(({ fetchEarth }) => fetchEarth());
};
