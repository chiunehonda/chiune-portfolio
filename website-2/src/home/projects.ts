import { projectById } from "@/data/portfolio";

export interface Project {
  id: string;
  /** Career-Ops record. A project only shows while its record is public. */
  record: string;
  name: string;
  /** One sentence for the full-screen pages. */
  line: string;
  /** Short label for lists. */
  note: string;
  skills: string;
  /** once = a film rendered from the CAD, loop = real footage. Otherwise a photograph. */
  film?: "once" | "loop";
  at?: string;
  tileAt?: string;
  /** Has its own full-screen page on Projects and a place in the opening. */
  lead?: boolean;
}

export const projects: Project[] = ([
  { id: "subc", record: "subc-drivetrain", name: "SUBC drivetrain", line: "Lighter gearbox plates for a contra-rotating submarine drivetrain.", note: "Submarine gearbox", skills: "dms", film: "once", lead: true },
  { id: "star", record: "starsolutions-engineering-internship", name: "RF adapter", line: "A connector designed to remove a cable and a failure mode.", note: "Star Solutions internship", skills: "de", film: "once", lead: true },
  { id: "echo", record: "sonous-acoustic-drone-sensing", name: "Sonous Echo", line: "A sensor that hears drones and points to them.", note: "Drone sensing by sound", skills: "dre", at: "40% 60%", lead: true },
  { id: "solar", record: "ubc-solar-suspension-rockers", name: "Suspension rocker", line: "An aluminum twin-plate concept for a solar car.", note: "UBC Solar", skills: "dms", film: "once", lead: true },
  { id: "arm", record: "so-101-robot-arm", name: "Robot arm", line: "An SO-101 arm, assembled, wired and run from Python.", note: "SO-101 build", skills: "re", film: "loop", at: "60% 50%", lead: true },
  { id: "sparky", record: "sparky-scout", name: "Sparky Scout", line: "A robot car designed to lead students to class.", note: "Campus guide robot", skills: "re", film: "loop", at: "50% 70%", tileAt: "50% 75%", lead: true },
  { id: "maglev", record: "maglev", name: "MagLev", line: "A small model held in mid-air for 24 hours by a circuit I built.", note: "Levitating device", skills: "dme", film: "loop", at: "31% 50%", lead: true },
  { id: "v6", record: "v6-engine", name: "V6 engine", line: "An engine assembly with linked pistons, crankshaft and valves.", note: "CAD assembly", skills: "d" },
  { id: "radiator", record: "radiator-conjugate-heat-transfer", name: "Radiator heat transfer", line: "A simulation of heat moving from coolant to air.", note: "ANSYS Fluent study", skills: "s" },
  { id: "hydro", record: "hydroelectric-generator", name: "Hydroelectric generator", line: "A spoon turbine and gearbox that lit an LED.", note: "Turbine and gearbox prototype", skills: "d" },
  { id: "apsc", record: "apsc-101-study-system", name: "APSC 101 study system", line: "A searchable study guide used by more than 30 students.", note: "Study guide and quizzes", skills: "e", at: "50% 0%" },
] satisfies Project[]).filter((project) => projectById[project.record]);

export const leads = projects.filter((project) => project.lead);
export const count = projects.length;
export const categories = [["all", "All"], ["d", "Mechanical design"], ["m", "Machining"], ["s", "Simulation"], ["r", "Robotics"], ["e", "Electronics and software"]] as const;
