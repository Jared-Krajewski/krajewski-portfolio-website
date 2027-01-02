interface Job {
  year: string;
  title: string;
  company: string;
  url: string;
  years?: string;
}

/** The ground under the launch pad on the home page, newest layer first. Dates match the resume. */
export const jobs: Job[] = [
  {
    year: "Now",
    title: "Robot Ops Engineer",
    company: "Simbe Robotics",
    url: "https://www.simberobotics.com",
  },
  {
    year: "2023",
    title: "Software Engineer, contract",
    company: "LATERAL.systems",
    url: "https://lateral.systems",
    years: "2023 to 2025",
  },
  {
    year: "2018",
    title: "Field Service Representative",
    company: "STERIS",
    url: "https://www.steris.com",
    years: "2018 to 2022",
  },
  {
    year: "2013",
    title: "EMT, then paramedic",
    company: "Ambulance Service of Manchester",
    url: "https://ambulanceservicemanchester.com",
    years: "2013 to 2018",
  },
];
