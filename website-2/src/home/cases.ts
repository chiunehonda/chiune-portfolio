// Case study content, condensed from the text and records already on the real site (Career-Ops facts).
// size: big = the headline fact, small = supporting detail, otherwise a chapter. lay: how its pictures sit.
// Picture: file, caption, "fit" for drawings and CAD that must not be cropped, optional crop position.
import type { ModelName } from "./stages";
export type Pic = [string, string, ("fit" | "")?, string?];
export type Part = { h: string; p: string[]; big?: [string, string]; steps?: [string, string][]; pics?: Pic[]; size?: "big" | "small"; lay?: "full" | "beside" | "compare" | "row"; model?: [ModelName, string]; links?: [string, string][] };
export type Case = { from: string; when: string; tools: string; lead: string; parts: Part[]; };
export const cases: Record<string, Case> = {
  subc: {
    from: "SUBC, student team", when: "2025–2026", tools: "SolidWorks, static FEA, mill, lathe, waterjet",
    lead: "SUBC races a human-powered submarine. I worked on lighter gearbox plates and a frame backplate for the drivetrain that carries the pilot’s power to two counter-rotating propellers.",
    parts: [
      { h: "A lighter bottom plate", size: "big", lay: "compare", big: ["2.35 to 1.45 lb", "Modelled mass, uncut against pocketed. A 38% reduction in CAD."], p: ["I compared the uncut plate with a pocketed version, and also studied an X-rib layout at 1.51 lb.", "The stress plots document design iteration. They do not establish a safety factor or a tested plate."], pics: [["subc-pocket", "Pocketed concept, 1.45 lb modelled", "fit"], ["subc-uncut", "Uncut baseline, 2.35 lb modelled", "fit"], ["subc-xrib", "X-rib alternative, 1.51 lb modelled", "fit"]] },
      { h: "Take the gearbox apart", size: "small", p: ["This is the SolidWorks assembly, with the bottom plate picked out in white. It shows a design iteration."], model: ["subc", "SUBC drivetrain assembly"] },
      { h: "Where the loads came from", size: "small", lay: "beside", p: ["I worked out the loads for the stress studies from the pilot’s power, the gear geometry and the support reactions."], steps: [["Gear input", "110 W per propeller at 90 RPM through a 24:12 tooth pair gives 180 RPM out."], ["Gear forces", "137.7 lbf tangential, resolved into 22.4 lbf radial and 44.8 lbf axial."], ["Plate reactions", "A separate plate case gives 54.9 and 108.0 lbf at the supports."]], pics: [["subc-gear", "Static FEA on the bevel gear and set-screw interface", "fit"]] },
      { h: "Frame backplate, from CAD to the mill", lay: "row", p: ["I modelled the backplate, drew it with its pocket, centre bore and mounting holes, then worked on the part at the mill."], links: [["View the drawing (PDF)", "/media/projects/subc-backplate-drawing.pdf"], ["Download the SolidWorks model", "/media/projects/subc-backplate-model.sldprt"]], pics: [["subc-drawing", "Machining drawing for the frame backplate", "fit"]] },
      { h: "Built with the team", lay: "full", p: ["The team manufactured and assembled the drivetrain around these parts, then took the submarine to the pool."], pics: [["subc-build", "Fitting the drivetrain into the machined housing"], ["subc-gearbox", "The machined bevel gearbox"], ["subc-pool", "Poolside setup"]] },
      { h: "What I would test next", size: "small", lay: "beside", p: ["Rank bearing misalignment, fastener loosening, seal leakage and gear wear in a formal DFMEA, then use it to plan an instrumented endurance test."], pics: [["subc-hull", "The drivetrain installed beside the hull"]] },
    ],
  },
  star: {
    from: "Star Solutions, internship", when: "July to August 2026", tools: "SolidWorks, DFMA, 3D printing, Keysight E5071C VNA, Microsoft Visio",
    lead: "Users could over-torque the existing RF connector stack and damage the chassis. I designed one chassis-mounted NEX10-to-SMA part to remove that failure mode and an intermediate cable.",
    parts: [
      { h: "Check the fit before the metal", lay: "row", p: ["I modelled the adapter around panel thickness, thread engagement, access to the inside nut and cable clearance.", "A 3D-printed prototype went into the real chassis first. It supports the packaging. It does not establish RF performance."], pics: [["star-fit", "The black printed prototype in the chassis wall"], ["star-print", "3D-printed prototype"]] },
      { h: "The adapter in CAD", size: "small", p: ["The CAD model behind the finished adapter, with its body and mounting hardware."], model: ["star", "NEX10-to-SMA chassis adapter"] },
      { h: "Drawing to finished part", lay: "full", p: ["I prepared a three-sheet manufacturing drawing for supplier review and received the finished metal part.", "Supplier quotations came to $18.71 each at 100 parts and $13.72 at 300."], pics: [["star-metal", "The finished metal adapter"], ["star-drawing", "One sheet of the three-sheet drawing", "fit"]] },
      { h: "A separate job: testing RF splitters", size: "big", lay: "compare", big: ["24 measurements", "All passed the applicable limits, with a 2.0% mean deviation from datasheet typicals."], p: ["I tested two four-way splitters at 4.01 GHz on a vector network analyzer, measuring insertion loss, isolation and VSWR."], pics: [["star-rf", "Measured results against datasheet typicals", "fit"], ["star-vna", "Keysight E5071C network analyzer"], ["star-chassis", "RF connections inside the chassis"]] },
      { h: "Mapping every cable", lay: "beside", p: ["I drew the cable and block diagram for the COMPAC-N, an LTE network in a box. It follows each numbered cable between the antenna ports, bandpass filters, baseband board, power amplifiers, CPU and power supplies, so the chassis can be wired from one page."], pics: [["star-cables", "Cable and block diagram for the COMPAC-N chassis", "fit"]] },
      { h: "Technical skills", size: "small", p: ["What I used across the internship."], steps: [["Mechanical design", "SolidWorks, DFMA, thread engagement and panel-mount design."], ["Prototyping and drawings", "3D-printed fit checks and a three-sheet manufacturing drawing."], ["RF testing", "Vector network analyzer, S-parameters: insertion loss, isolation, VSWR and amplitude unbalance."], ["Systems documentation", "Cable and block diagrams in Microsoft Visio."], ["Sourcing", "Supplier quotations, minimum order quantities and lead times."]] },
      { h: "Before production", size: "small", p: ["The adapter would still need sample qualification, a tolerance review, and environmental and assembly checks."] },
    ],
  },
  echo: {
    from: "Sonous Systems, co-founder and CTO", when: "2026, in progress", tools: "SolidWorks, Raspberry Pi, Python, PANNs CNN14",
    lead: "Echo listens for small drones and reports where the sound is coming from. I co-founded Sonous Systems to build it, and I work on the enclosure, the electronics and the detection model.",
    parts: [
      { h: "Heard in the field", size: "big", lay: "row", big: ["100 to 200 m", "Distances at which our custom microphone array picked up drones in recent field tests."], p: ["These are test observations. We have not validated an operating range yet. An early prototype managed about 30 m in August 2026."], pics: [["@clip:echo-night-test", "Night test: the live bearing display with a drone in the air"], ["@clip:echo-day-test", "Daytime test: the same display with a drone overhead"], ["@clip:echo-first-test", "An early prototype in the park, summer 2026"]] },
      { h: "Packaging the node", lay: "row", p: ["I designed the enclosure in SolidWorks so the microphones, electronics, mounting and service access work as one system.", "For cold weather I also looked at shedding heat, keeping water out of the sound ports and battery limits."], pics: [["echo-top", "Selected enclosure design, production in progress", "fit"], ["echo-cad", "Side view with the internal arrangement", "fit"]] },
      { h: "Inside the node", size: "small", p: ["The Echo assembly in CAD. Take it apart to see how the lid, microphones and electronics fit together."], model: ["echo", "Echo sensing node"] },
      { h: "From sound to a bearing", size: "small", lay: "beside", p: ["The software chain runs from raw microphones to an operator’s screen."], steps: [["Capture", "Raw audio on 8 channels at 48 kHz, on a Raspberry Pi."], ["Classify", "A PANNs CNN14 model separates electric rotors, piston engines and background. One second of audio takes 0.26 to 0.36 s."], ["Find the direction", "Differences between the raw channels give a bearing."], ["Display", "A live map shows the bearing to the operator."]], pics: [["echo-night", "The array and its live display during a night test"], ["echo-breadboard", "Raspberry Pi and microphone circuit on the bench"], ["echo-pi", "Bench wiring for multichannel capture"]] },
      { h: "What the model can do", size: "big", big: ["0.914 ROC-AUC", "On electric-rotor sounds, offline, across 5,354 held-out one-second windows."], p: ["Across all three classes it scores 0.67 macro F1. False alarms are still too frequent for deployment, so that is what we are working on."] },
      { h: "Testing arrays before building them", size: "small", lay: "beside", p: ["I specified a Python model of how sound reaches the microphones, with air absorption, ground reflection and background noise. We used it to compare three array layouts, and 26 physics checks keep it honest.", "A custom board for an 8-microphone array is in development, with its own analog front end, motion and GPS sensors, and an input for ground vibration."], pics: [["echo-rig", "The custom array on the field"]] },
      { h: "Mobile Echo", lay: "full", p: ["A rover carries the node to a listening position, stops its motors so they do not drown out the sound, then listens. It is a concept we are still developing."], pics: [["@clip:echo-drive", "Mobile Echo on the move, from the Sonous product film"], ["echo-rover", "The node mounted on the rover"]] },
      { h: "Camp Roberts, awards and funding", lay: "full", p: ["We field-tested Echo at JIFX 27-1 in Camp Roberts, California.", "Sonous won the Next Stage Award at UBC BizTech KickStart 2026, was selected for Cohort 2 of Alacrity Canada’s ARC Lab, and received $3,500 from the UBC Innovative Projects Fund."], links: [["Visit Sonous", "https://sonous.ca/"], ["See Mobile Echo", "https://sonous.ca/product.html"]], pics: [["echo-day", "Echo at Camp Roberts"], ["echo-sunset", "The node set out at sunset, same trip"], ["echo-award", "The Next Stage Award at KickStart 2026"]] },
      { h: "Next", size: "small", p: ["Measure bearing error, missed detections and false alarms against known sound positions, and bring up the custom board."] },
    ],
  },
  solar: {
    from: "UBC Solar", when: "September 2026 to present", tools: "ANSYS FEA, SolidWorks, lathe, mill",
    lead: "The rocker links a solar car’s wheel to its shock. I am helping UBC Solar’s vehicle dynamics team look for a lighter one that keeps its strength, stiffness and motion ratio.",
    parts: [
      { h: "The part to beat", size: "small", lay: "beside", p: ["The existing rocker is steel. It is the baseline for mass, packaging and load path."], pics: [["solar-steel", "The existing steel rocker, used as the baseline", "fit"]] },
      { h: "D1, a twin-plate concept", lay: "full", p: ["D1 uses paired aluminum plates and connecting features. It gives the team a concrete shape to compare with carbon-fibre options in ANSYS.", "No material or geometry has been selected, and no mass saving is claimed."], pics: [["@end", "D1 aluminum twin-plate concept, rendered from CAD"]] },
      { h: "How D1 goes together", size: "small", p: ["Two plates, with the connecting features between them. This is a candidate design, not a selected or built rocker."], model: ["solar", "D1 aluminum twin-plate rocker"] },
      { h: "Spacers for the current car", size: "big", big: ["0.01 mm", "Tolerance on the spacers I machined for the previous-generation rockers."], p: ["I made them on a lathe and mill. They are separate from the new design."] },
      { h: "Next", size: "small", p: ["Use the FEA comparison to choose a candidate, then plan manufacturing and physical testing."] },
    ],
  },
  arm: {
    from: "Personal project", when: "2026, redesign in progress", tools: "LeRobot, Python 3.12, Ubuntu on WSL2, Feetech STS3215 bus servos, CAD, FEA",
    lead: "I assembled, wired and calibrated an SO-101 arm, then ran it from Python. It is now the baseline for a stronger claw, and next for teaching the arm by demonstration.",
    parts: [
      { h: "Leader and follower", lay: "row", p: ["Moving the leader arm by hand drives the follower. Body joints are sent in degrees and the gripper as a percentage of its range, which is how two grippers with different travel still open and close together."], pics: [["@clip:arm-teleop", "Teleoperation from the leader, bottom right, to the follower"], ["@film", "Live motion test"]] },
      { h: "From loose parts", lay: "full", p: ["The build started with printed links, servos, fasteners and wiring laid out on a table. The SO-101 is an open-source design with five arm joints and a gripper."], pics: [["arm-table", "Printed links, servos and wiring before assembly"], ["arm-built", "The assembled baseline arm"]] },
      { h: "Take the arm apart", size: "small", p: ["The open-source SO-101 assembly, with one servo at every joint. Six share a single serial line, so each needs its own ID before the arm can be wired together."], model: ["arm", "SO-101 follower arm"] },
      { h: "Bringing up the code", size: "small", p: ["I run the arm with LeRobot 0.6.1, Hugging Face’s open-source robotics library, in its own Python 3.12 environment on Ubuntu under WSL2."], steps: [["lerobot-find-port", "Find which USB serial port belongs to the leader and which to the follower."], ["lerobot-setup-motors", "Write IDs 1 to 6 to the servos, one motor on the bus at a time."], ["lerobot-calibrate", "Record a homing offset and travel limits for every joint, on both arms."], ["lerobot-teleoperate", "Read the leader’s joint positions and send them to the follower as goal positions."]] },
      { h: "The hard part was calibration", size: "big", lay: "row", big: ["0.088° per tick", "Each servo’s 12-bit magnetic encoder splits a turn into 4,096 positions. Both arms have to agree on what those positions mean."], p: ["The two arms are assembled by hand, so the same pose reads differently on each. Calibration sets a homing offset from a mid-range pose, then records the minimum and maximum as I sweep each joint through its travel.", "It took several runs. I had to redo motor IDs, fix serial port permissions in Linux and recalibrate both arms before the follower tracked the leader."], pics: [["arm-calibration", "My saved calibration for both arms, 15 August 2026", "fit"]] },
      { h: "Redesigning the claw", lay: "compare", p: ["The original gripper is the reference. The new claw and handle are in CAD, with stress analysis of the claw under way.", "These are works in progress. No grip improvement is claimed yet."], pics: [["arm-claw", "Claw geometry under redesign", "fit"], ["arm-handle", "Handle concept", "fit"], ["arm-grip", "The original gripper"]] },
      { h: "Looking into: teaching it with AI", size: "small", p: ["I am exploring imitation learning, where the arm learns a task from demonstrations instead of hand-written motion. I have not recorded a dataset or trained a policy yet."], steps: [["Demonstrate", "Teleoperate a task many times, logging joint states and camera frames as episodes."], ["Train", "Fit a policy to those episodes. One option in LeRobot is ACT, Action Chunking with Transformers, which predicts short sequences of actions instead of one step at a time."], ["Evaluate", "Run the policy on the follower and count successes from new starting positions."]] },
      { h: "Next", size: "small", p: ["Finish the claw and handle, compare them under realistic loads, then test them against the working baseline."] },
    ],
  },
  sparky: {
    from: "Team project", when: "October 2026, in progress", tools: "ROS 2 Jazzy, Nav2, RTAB-Map, YOLO, stereo cameras, electronics, app design",
    lead: "Sparky Scout is a robot car designed to lead students to their classroom at SFU Burnaby. I worked on the chassis and electronics, the stereo camera housing, camera testing and the phone app.",
    parts: [
      { h: "From RC car to robot", lay: "row", p: ["We started with a stock RC car, opened it up and wired in our own control electronics.", "It steers like a real car, so it cannot turn on the spot. The route planning is built around that."], pics: [["sparky-wire", "Wiring into the chassis"], ["@clip:sparky-motors", "First motor test on the bench"], ["sparky-car", "The chassis with its electronics fitted"]] },
      { h: "Two cameras to judge distance", lay: "row", p: ["Two webcams sit side by side as a stereo pair. The housing holds them rigidly, because the smallest shift throws off the depth.", "I recorded the first stereo footage and wrote the recording script we used to test them."], pics: [["sparky-front", "The stereo cameras in the front of the housing"], ["sparky-box", "Testing the housing with live camera views"], ["sparky-stereo", "A calibration frame. The known grid gives each camera’s lens and position"]] },
      { h: "Teaching it what it sees", size: "big", lay: "row", big: ["4,777 detections", "In 2,276 frames sampled from three recorded walks across campus. A raw count, with repeats, not an accuracy score."], p: ["The team ran a YOLOE open-vocabulary detector over the footage, looking for desks, chairs, doors, elevators and people. The bottom of each box is projected onto the floor to estimate distance.", "Objects are meant to feed the navigation costmap, and people the speed limit. It still gets things wrong, such as calling a sign a whiteboard."], pics: [["sparky-yolo", "Detector output from a walk through the Academic Quadrangle", "fit"]] },
      { h: "Follow Scout", lay: "row", p: ["In the app you pick a room, call the car and follow it. It can also find the nearest washroom, elevator or exit, and offers a step-free route."], pics: [["sparky-app-home", "Choose where to go"], ["sparky-app-confirm", "Call a Scout"], ["sparky-app-guide", "Follow it"], ["sparky-app-arrived", "Arrive at the room"]] },
      { h: "A map the car can drive", size: "big", big: ["96 of 98", "Classrooms the planner can reach, from a map of 1,923 rooms and destinations in three buildings."], p: ["The team built the map from SFU’s public floor data. In the first simulation tests the car finished 7 of 8 trips and stopped about half a metre from the door."], links: [["View the code on GitHub", "https://github.com/chiunehonda/SparkScout"]] },
      { h: "Driven in simulation first", lay: "beside", p: ["The simulator runs the real Nav2 navigation servers on the campus floor map. It tests planning and control. The cameras and detector are not part of it."], steps: [["50 m, one turn", "4 of 5 trips arrived, in about 80 seconds each."], ["275 m, three turns", "2 of 2 arrived, in about 7.5 minutes."], ["Up an elevator, through two doors", "1 of 1 arrived, about half a metre from the door."]], pics: [["sparky-route", "The planner’s 277 m route from the Convocation Mall entrance to room AQ 3150", "fit"]] },
      { h: "Next", size: "small", p: ["Lead a student to a door with the real car. So far, self-driving has only been tested in simulation."] },
    ],
  },
  maglev: {
    from: "MECH 220, UBC Mechanical Engineering", when: "Completed", tools: "Lathe, mill, CNC router, waterjet, press brake, spot welder, soldering",
    lead: "A miniature Engineering Cairn hangs in mid-air under an electromagnet. I machined the aluminum, built the enclosure, soldered the board and tuned the control loop that keeps it there.",
    parts: [
      { h: "It stayed up", size: "big", lay: "row", big: ["24 hours", "Continuous levitation on the finished device."], p: ["Nothing holds the cairn except a circuit that corrects itself constantly. A full day in the air means the loop is stable."], pics: [["maglev-front", "The cairn held below the electromagnet"], ["maglev-desk", "The finished device"]] },
      { h: "Why it is hard", size: "small", p: ["The closer a magnet gets to the coil, the harder it is pulled. Too much current and it snaps up, too little and it falls. Left alone, it never settles."] },
      { h: "Machined aluminum", lay: "beside", pics: [["maglev-mount", "The turned coil mount"]], p: ["I made the coil mount and the board stand on the lathe, mill, drill press and CNC router, working to the tolerances on the drawings. They came out well.", "The fit matters here. The coil, the sensor and the magnet have to line up, or the loop cannot hold. The stand also draws heat out of the transistor that drives the coil."] },
      { h: "Sheet metal enclosure", lay: "beside", pics: [["maglev-arm", "The bent enclosure and curved arm"]], p: ["I cut the flat pattern on the waterjet, bent it on the press brake and joined it with the spot welder. The curved arm carries the coil out over the cairn."] },
      { h: "A control loop without code", size: "small", lay: "beside", pics: [["maglev-board", "The hand-soldered analog board"]], p: ["I soldered the board by hand from the schematic and tested it. It is fully analog, with no microcontroller."], steps: [["Sense", "A Hall effect sensor reads the magnetic field, which shows how close the magnet is."], ["Compare", "Op-amps measure how far that is from the set height, and how fast it is changing."], ["Correct", "A transistor adjusts the coil current to pull the magnet back."], ["Tune", "I set two dials, gain and offset, until the cairn hovered without buzzing or dropping."]] },
    ],
  },
  v6: {
    from: "Personal project", when: "2025", tools: "SolidWorks",
    lead: "I modelled a V6 to understand how geometry, constraints and four-stroke timing work together in one moving system.",
    parts: [
      { h: "Turn the crank and it all moves", size: "big", lay: "row", big: ["150+ mates", "Linking more than 55 modelled parts: crankshaft, pistons, camshaft and valves."], p: ["Turning the crank by hand drives linked piston and valve motion. It is a working CAD assembly, not a manufactured or running engine."], pics: [["v6-block", "The engine block", "fit"], ["v6-rod", "Connecting rod with a toolpath study", "fit"]] },
      { h: "Next", size: "small", p: ["Interference checks, tolerance stacks and a manufacturability review on selected parts."] },
    ],
  },
  radiator: {
    from: "Independent project", when: "2026", tools: "ANSYS Fluent, SolidWorks",
    lead: "I built a simplified model of a radiator passage to study how coolant flow and air affect the heat it removes.",
    parts: [
      { h: "The baseline result", size: "big", big: ["About 1.03 kW", "Estimated heat removed at 0.139 kg/s of coolant, entering at 373 K and leaving at about 371.2 K."], p: ["This is the simplified case, with air represented as a convection boundary. It has not been compared with an experiment."] },
      { h: "Setting up the model", size: "small", lay: "beside", p: ["The mesh has 903,945 tetrahedral elements across water and air domains.", "The aluminum tube wall is 1 mm thick, with the energy equation and standard k-epsilon turbulence."], pics: [["rad-model", "Radiator model with the coolant path and fins", "fit"], ["rad-residuals", "Residuals during a solution run", "fit"]] },
      { h: "Adding the air", lay: "row", p: ["I then added an external air domain to see how heat moves from coolant to air. For now this is a picture of the flow, not a validated result."], pics: [["rad-air", "Air velocity and tube temperature in the explicit-air case", "fit"]] },
      { h: "Next", size: "small", p: ["Mesh independence, boundary sensitivity, a proper fin and core model, then comparison with an experiment or accepted reference."] },
    ],
  },
  hydro: {
    from: "APSC design project", when: "Completed", tools: "Gear design, prototyping, DC circuit",
    lead: "The task was to turn slow-moving water into enough speed and voltage to light an LED.",
    parts: [
      { h: "Enough to light the LED", size: "big", lay: "row", big: ["4.7 V", "Peak voltage measured in the prototype test."], p: ["It is a peak reading, not a measure of continuous power or efficiency."], pics: [["hydro-test", "The turbine, gears and motor during testing"], ["hydro-kit", "The finished prototype with its parts"]] },
      { h: "Five times faster", p: ["A turbine made from spoons drives a 75-tooth gear, which turns a 15-tooth gear on a DC motor used as the generator."] },
      { h: "Next", size: "small", p: ["Measure flow, shaft speed, torque and loaded voltage, then fix gear slip, turbine imbalance and splash exposure."] },
    ],
  },
  apsc: {
    from: "Independent project", when: "2026", tools: "HTML, CSS, JavaScript",
    lead: "Notes, quizzes and references for APSC 101 were scattered. I turned them into one guide that is quick to search and practise with.",
    parts: [
      { h: "Used by classmates", size: "big", lay: "row", big: ["30+ students", "Used the guide and quizzes for APSC 101."], p: ["That shows real use. I have not measured its effect on grades."], links: [["Open the study guide", "/projects/apsc101-study-guide.html"], ["Open the practice quiz", "/projects/apsc101-practice-midterm.html"]], pics: [["apsc-guide", "Study guide with topic search"], ["apsc-quiz", "Practice quiz with an answer revealed"]] },
      { h: "87 files, one place", p: ["I reorganized 87 source files into structured notes, formula references, concept cards and quizzes. Search and answer reveals run in the browser, with no backend."] },
      { h: "Next", size: "small", p: ["Watch where students fail to find an answer, reorganize around that, and measure quiz recall over time."] },
    ],
  },
};
