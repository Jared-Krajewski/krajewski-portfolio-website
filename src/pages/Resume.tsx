import { Download } from "lucide-react";
import SheetPage from "../components/site/SheetPage";

export default function Resume() {
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = "/resume/krajewski_resume.pdf#toolbar=0";
    link.download = "Jared_Krajewski_Resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <SheetPage
      title="Resume"
      action={
        <button
          onClick={handleDownload}
          className="flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-[#c93f16] px-5 text-[17px] font-extrabold text-white shadow-[0_4px_0_#7d2209] hover:bg-[#b53711] active:translate-y-[3px] active:shadow-none md:mb-2 md:px-7 md:text-[19px]"
        >
          <Download className="h-5 w-5" />
          <span className="hidden sm:inline">Download</span> PDF
        </button>
      }
    >
      <div className="space-y-7">
          {/* Header */}
          <div>
            <h2 className="text-[34px] font-extrabold leading-none tracking-[-.03em] md:text-[48px]">
              JARED KRAJEWSKI
            </h2>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[16px] font-semibold">
              <span>Portland, Oregon, USA</span>
              <span>Portfolio: jaredkrajewski.com</span>
              <span>jared.krajewski.dev@gmail.com</span>
              <a
                href="https://github.com/Jared-Krajewski"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                github.com/Jared-Krajewski
              </a>
              <a
                href="https://www.linkedin.com/in/jared-krajewski/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                linkedin.com/in/jared-krajewski
              </a>
            </div>
          </div>

          {/* Summary */}
          <section>
            <h2 className="mb-3 border-b-[3px] border-[#c93f16] pb-1.5 text-[21px] font-extrabold tracking-[-.01em]">
              SUMMARY
            </h2>
            <p className="text-[17px] font-medium leading-[1.55]">
              Software engineer specializing in IoT, edge systems, and
              infrastructure-backed applications. Production experience spans
              embedded firmware, backend services, Linux infrastructure, and
              full-stack web/mobile development. Backed by a decade in EMS and
              medical device field service, with experience troubleshooting
              complex systems and supporting customer-facing deployments.
              Experienced taking products from prototype to production and
              shipping mobile, web, and IoT applications used in real-world
              environments.
            </p>
          </section>

          {/* Skills */}
          <section>
            <h2 className="mb-3 border-b-[3px] border-[#c93f16] pb-1.5 text-[21px] font-extrabold tracking-[-.01em]">
              SKILLS
            </h2>
            <div className="space-y-1.5 text-[17px] font-medium leading-[1.5]">
              <div>
                <span className="font-extrabold">Languages:</span> TypeScript,
                JavaScript, Go, Python, C++, Shell
              </div>
              <div>
                <span className="font-extrabold">Frontend & Mobile:</span> React,
                React Native, Expo, Tailwind CSS, SVG, D3.js
              </div>
              <div>
                <span className="font-extrabold">Backend & APIs:</span> Node.js,
                Bun, Express, Echo, REST APIs, WebSockets, Supabase, OAuth/JWT
              </div>
              <div>
                <span className="font-extrabold">Infrastructure:</span> Linux,
                Docker & Compose, GitHub Actions, CI/CD, Nginx, Make, Grafana
              </div>
              <div>
                <span className="font-extrabold">Data:</span> PostgreSQL,
                InfluxDB, Redis, SQL, MariaDB, SQLite
              </div>
              <div>
                <span className="font-extrabold">IoT & Embedded:</span> Arduino,
                ESP32, BLE, WiFi, MQTT
              </div>
            </div>
          </section>

          {/* Work Experience */}
          <section>
            <h2 className="mb-3 border-b-[3px] border-[#c93f16] pb-1.5 text-[21px] font-extrabold tracking-[-.01em]">
              WORK EXPERIENCE
            </h2>

            <div className="space-y-7">
              {/* Job 1 */}
              <div>
                <div className="mb-2 flex flex-col justify-between gap-x-6 sm:flex-row">
                  <div>
                    <h3 className="text-[20px] font-extrabold leading-tight">
                      LATERAL.systems
                    </h3>
                    <p className="text-[17px] font-extrabold">
                      Software Engineer (contract)
                    </p>
                  </div>
                  <div className="shrink-0 text-[16px] font-medium opacity-80 sm:text-right">
                    <p>November 2023 - November 2025</p>
                    <p>Portland, OR</p>
                  </div>
                </div>
                <ul className="ml-5 list-disc space-y-1.5 text-[17px] font-medium leading-[1.5] marker:text-[#c93f16]">
                  <li>
                    Led end-to-end development of a production IoT platform at
                    an early-stage AgTech startup, taking the system from
                    prototype to first customer pilot.
                  </li>
                  <li>
                    Owned platform infrastructure, building Dockerized
                    development environments, CI/CD pipelines, automated health
                    checks, and deployment workflows that reduced deployment
                    times by ~60%.
                  </li>
                  <li>
                    Diagnosed and resolved complex production failures across
                    embedded firmware, networking, and cloud infrastructure,
                    including BLE/WiFi antenna-sharing contention on
                    Arduino-based devices.
                  </li>
                  <li>
                    Led deployment of customer-facing pilots supporting
                    heterogeneous sensor systems, telemetry pipelines,
                    operational dashboards, and frontend applications.
                  </li>
                  <li>
                    Conducted end-to-end and hardware-in-the-loop testing while
                    participating in code reviews to improve platform
                    reliability prior to customer deployments.
                  </li>
                </ul>
              </div>

              {/* Career Transition */}
              <div>
                <div className="mb-2 flex flex-col justify-between gap-x-6 sm:flex-row">
                  <div>
                    <h3 className="text-[20px] font-extrabold leading-tight">
                      Career Transition - Independent Study
                    </h3>
                    <p className="text-[17px] font-extrabold">
                      Software Engineering
                    </p>
                  </div>
                  <div className="shrink-0 text-[16px] font-medium opacity-80 sm:text-right">
                    <p>March 2022 - November 2023</p>
                  </div>
                </div>
              </div>

              {/* Job 2 */}
              <div>
                <div className="mb-2 flex flex-col justify-between gap-x-6 sm:flex-row">
                  <div>
                    <h3 className="text-[20px] font-extrabold leading-tight">
                      STERIS
                    </h3>
                    <p className="text-[17px] font-extrabold">
                      Field Service Representative
                    </p>
                  </div>
                  <div className="shrink-0 text-[16px] font-medium opacity-80 sm:text-right">
                    <p>August 2018 - March 2022</p>
                    <p>Hartford, CT</p>
                  </div>
                </div>
                <ul className="ml-5 list-disc space-y-1.5 text-[17px] font-medium leading-[1.5] marker:text-[#c93f16]">
                  <li>
                    Primary technical contact for regional healthcare territory;
                    installed, maintained, and calibrated complex medical
                    sterilization equipment in OR/SPD environments.
                  </li>
                  <li>
                    Led high-pressure technical troubleshooting and consultative
                    discussions with clinical and administrative stakeholders.
                  </li>
                </ul>
              </div>

              {/* Job 3 */}
              <div>
                <div className="mb-2 flex flex-col justify-between gap-x-6 sm:flex-row">
                  <div>
                    <h3 className="text-[20px] font-extrabold leading-tight">
                      Ambulance Service of Manchester
                    </h3>
                    <p className="text-[17px] font-extrabold">
                      Paramedic | Jan 2015 – Oct 2018
                      <br />
                      Emergency Medical Technician | Aug 2013 – Jan 2015
                    </p>
                  </div>
                  <div className="shrink-0 text-[16px] font-medium opacity-80 sm:text-right">
                    <p>August 2013 - October 2018</p>
                    <p>Manchester, CT</p>
                  </div>
                </div>
                <ul className="ml-5 list-disc space-y-1.5 text-[17px] font-medium leading-[1.5] marker:text-[#c93f16]">
                  <li>
                    Delivered advanced prehospital care and clinical
                    decision-making in time-critical, high-stress environments.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Projects */}
          <section>
            <h2 className="mb-3 border-b-[3px] border-[#c93f16] pb-1.5 text-[21px] font-extrabold tracking-[-.01em]">
              PROJECTS
            </h2>
            <div className="space-y-2">
              <div>
                <p className="text-[17px] font-medium leading-[1.55]">
                  <span className="font-extrabold">trailscale.io:</span>{" "}
                  Cross-platform backpacking gear and trip planning application
                  built with React Native and TypeScript. Published across iOS,
                  Android, and web with offline-first data modeling, interactive
                  gear analytics, and shareable user profiles.
                </p>
              </div>
              <div>
                <p className="text-[17px] font-medium leading-[1.55]">
                  <span className="font-extrabold">
                    isatrainblocking12th.com:
                  </span>{" "}
                  Built a real-time transit monitor utilizing CV (SSIM, edge
                  detection) and AI vision models to detect rail obstructions
                  from live municipal feeds. Implemented image hashing, caching,
                  and state hysteresis to optimize API usage and eliminate
                  status flapping.
                </p>
              </div>
            </div>
          </section>
          <p className="text-[16px] font-medium opacity-80">
            Last updated: June 2026
          </p>
      </div>
    </SheetPage>
  );
}
