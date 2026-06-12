import { Download, FileText } from "lucide-react";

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
    <div className="max-w-[1400px] mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Resume
          </h1>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-6 py-3 bg-linkedin-blue text-white rounded-full hover:bg-blue-700 transition-colors font-semibold"
        >
          <Download className="w-5 h-5" />
          Download PDF
        </button>
      </div>

      {/* Resume Content */}
      <div className="flex justify-center">
        <div className="bg-white dark:bg-gray-800 shadow-xl max-w-[850px] w-full p-16 space-y-2 border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="pb-2 text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
              JARED KRAJEWSKI
            </h1>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>Portland, Oregon, USA</span>
              <span className="mx-2">|</span>
              <span>Portfolio: jaredkrajewski.com</span>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <span>jared.krajewski.dev@gmail.com</span>
              <span className="mx-2">|</span>
              <a
                href="https://github.com/Jared-Krajewski"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-linkedin-blue"
              >
                github.com/Jared-Krajewski
              </a>
              <span className="mx-2">|</span>
              <a
                href="https://www.linkedin.com/in/jared-krajewski/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-linkedin-blue"
              >
                linkedin.com/in/jared-krajewski
              </a>
            </div>
          </div>

          {/* Summary */}
          <section className="mt-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2 border-b-2 border-gray-800 dark:border-gray-300 pb-1">
              SUMMARY
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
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
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2 border-b-2 border-gray-800 dark:border-gray-300 pb-1">
              SKILLS
            </h2>
            <div className="space-y-1.5 text-gray-700 dark:text-gray-300 text-sm">
              <div>
                <span className="font-semibold">Languages:</span> TypeScript,
                JavaScript, Go, Python, C++, Shell
              </div>
              <div>
                <span className="font-semibold">Frontend & Mobile:</span> React,
                React Native, Expo, Tailwind CSS, SVG, D3.js
              </div>
              <div>
                <span className="font-semibold">Backend & APIs:</span> Node.js,
                Bun, Express, Echo, REST APIs, WebSockets, Supabase, OAuth/JWT
              </div>
              <div>
                <span className="font-semibold">Infrastructure:</span> Linux,
                Docker & Compose, GitHub Actions, CI/CD, Nginx, Make, Grafana
              </div>
              <div>
                <span className="font-semibold">Data:</span> PostgreSQL,
                InfluxDB, Redis, SQL, MariaDB, SQLite
              </div>
              <div>
                <span className="font-semibold">IoT & Embedded:</span> Arduino,
                ESP32, BLE, WiFi, MQTT
              </div>
            </div>
          </section>

          {/* Work Experience */}
          <section>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2 border-b-2 border-gray-800 dark:border-gray-300 pb-1">
              WORK EXPERIENCE
            </h2>

            <div className="space-y-3">
              {/* Job 1 */}
              <div>
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      LATERAL.systems
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm italic">
                      Software Engineer (contract)
                    </p>
                  </div>
                  <div className="text-right text-gray-600 dark:text-gray-400 text-sm">
                    <p>November 2023 - November 2025</p>
                    <p>Portland, OR</p>
                  </div>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-gray-700 dark:text-gray-300 ml-4 text-sm">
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
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      Career Transition - Independent Study
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm italic">
                      Software Engineering
                    </p>
                  </div>
                  <div className="text-right text-gray-600 dark:text-gray-400 text-sm">
                    <p>March 2022 - November 2023</p>
                  </div>
                </div>
              </div>

              {/* Job 2 */}
              <div>
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      STERIS
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm italic">
                      Field Service Representative
                    </p>
                  </div>
                  <div className="text-right text-gray-600 dark:text-gray-400 text-sm">
                    <p>August 2018 - March 2022</p>
                    <p>Hartford, CT</p>
                  </div>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-gray-700 dark:text-gray-300 ml-4 text-sm">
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
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      Ambulance Service of Manchester
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm italic">
                      Paramedic | Jan 2015 – Oct 2018
                      <br />
                      Emergency Medical Technician | Aug 2013 – Jan 2015
                    </p>
                  </div>
                  <div className="text-right text-gray-600 dark:text-gray-400 text-sm">
                    <p>August 2013 - October 2018</p>
                    <p>Manchester, CT</p>
                  </div>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-gray-700 dark:text-gray-300 ml-4 text-sm">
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
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2 border-b-2 border-gray-800 dark:border-gray-300 pb-1">
              PROJECTS
            </h2>
            <div className="space-y-2">
              <div>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  <span className="font-semibold">trailscale.io:</span>{" "}
                  Cross-platform backpacking gear and trip planning application
                  built with React Native and TypeScript. Published across iOS,
                  Android, and web with offline-first data modeling, interactive
                  gear analytics, and shareable user profiles.
                </p>
              </div>
              <div>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  <span className="font-semibold">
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
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4 text-sm text-gray-600 dark:text-gray-400">
        <FileText className="w-5 h-5" />
        <span>Last updated: June 2026</span>
      </div>
    </div>
  );
}
