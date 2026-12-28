/* ============================================================
   EVERYTHING YOU READ ON THE SITE LIVES IN THIS FILE.
   Two ways to change it:
   1. Edit the text between the quotes here, save, refresh the page.
   2. Open the page with  #edit  at the end of the address, click any
      text, type, then press "Save content.js" and replace this file.
   Maths: write LaTeX. Inside a sentence put it between $ signs.
   To add a derivation, copy one block in "notes" and change it.
   ============================================================ */
const tex = String.raw;
window.CONTENT = {

  author: {
    name: "Saif Ali",    // your name, shown at the top and in the footer
    role: "",            // for example: "Aerospace engineering applicant"
    links: [{ label: "LinkedIn", url: "https://www.linkedin.com/in/saif-ali-mech" }],
    copyright: "© 2026 Saif Ali. All rights reserved."
  },

  hero: {
    title: "A fully reusable rocket, flown by its own code",
    text: "I designed and programmed a two-stage launch vehicle in a real-time physics simulation. It carries a 99.5-tonne satellite to orbit, then the booster and the ship each guide themselves home and land upright.",
    stats: [
      { value: "7,830 t", label: "at liftoff" },
      { value: "140 MN", label: "thrust from 35 engines" },
      { value: "3.05 km/s", label: "orbital speed" },
      { value: "Mach 9.2", label: "at re-entry" },
      { value: "2 of 2", label: "stages land upright" }
    ]
  },

  about: {
    title: "About this project",
    text: "This is a fully reusable rocket that I designed and programmed myself. Its job is to carry up to 250 tonnes to orbit, then bring both stages back to land.",
    more: "I built it to learn. I calculated the weight, the number of engines, the thrust and the fuel, then programmed the flight step by step. I worked from public information such as books, used dynamics and physics equations, and flew a lot of test flights.",
    facts: [
      { value: "3 to 4 months", label: "of work, between 2024 and 2025" },
      { value: "250 t", label: "maximum payload to orbit" },
      { value: "99.5 t", label: "payload in the flight shown here" },
      { value: "5 to 10 m", label: "landing distance from the target" }
    ],
    problemsTitle: "The main problems",
    problems: [
      { name: "The heat shield can melt", text: "Heating rises very quickly with speed. I hold the ship at a high angle to the airflow, which increases drag, so it slows down high up where the air is thin and the heating is lower. The booster also spends some fuel to slow down before it reaches thick air." },
      { name: "Keeping enough fuel to land", text: "Fuel is limited, and some has to be left for the hover and the landing. I let drag do as much of the slowing and steering as possible, because it costs no fuel." },
      { name: "Every payload changes the flight", text: "Lifting 250 tonnes to orbit takes far more fuel than lifting 10, and that changes everything after it. I wrote the program around the payload weight, so the burns, the glide and the landing adjust to it." },
      { name: "Knowing where it will come down", text: "I had to research orbits and coordinate systems, then program a small simulation that predicts the path down to the point of impact. The program compares that point with the target and uses the difference to correct the flight." },
      { name: "Stopping the engines at the right moment", text: "With all 35 engines firing, a very small delay moves the landing point a long way. So the booster finishes its return burn on only five engines, which makes the error much smaller." }
    ],
    problemsMore: "There were many more. If you want to talk about any of them, get in touch.",
    learnedTitle: "What I learned",
    learned: [
      { name: "Vectors", text: "Using position, velocity and direction vectors in a program, to know where the rocket is, where it is going and where to point it." },
      { name: "3D coordinates", text: "Working with x, y, z positions measured from the centre of the planet, and with local north, east and up, and changing from one to the other." },
      { name: "Control systems", text: "Programming PID control, and guiding a vehicle to a target by correcting its error again and again." },
      { name: "Aerodynamics", text: "Using lift and drag on purpose: gliding further, braking, and steering with the flaps, especially during re-entry." },
      { name: "Flight physics", text: "How gravity, thrust, mass and orbits work together, and how much fuel a mission needs." },
      { name: "Testing", text: "A small input can change the whole flight. I learned to find the cause, fix it and fly again." }
    ],
    nextTitle: "What comes next",
    next: "I want to remove the landing legs and build a better hover control, so the rocket can be caught in mid-air.",
    videos: "I recorded all the flight videos on this page myself, inside the simulation."
  },

  map: {
    title: "One launch, two landings",
    text: "The booster turns around at the edge of space and flies back to the launch site. The ship goes on to orbit, releases its payload, then aims its fall at a landing pad 1,700 km ahead."
  },

  film: {
    title: "Mission film",
    text: "The whole flight in two minutes, with the governing equation and the live readings beside each phase. Turn the sound on."
  },

  vehicle: {
    title: "The vehicle",
    text: "The stack is 131 m tall and 10 m in diameter. Both stages burn methane and liquid oxygen, and both carry small thrusters so they can turn where there is no air to push against.",
    facts: [
      { value: "131 m", label: "full stack height" },
      { value: "10.0 m", label: "body diameter, 17.3 m across the fins" },
      { value: "5,930 t", label: "booster at liftoff, with propellant" },
      { value: "1,900 t", label: "ship at ignition, with payload" },
      { value: "99.5 t", label: "test satellite, 9.23 m tall and 2.37 m wide" }
    ]
  },

  engines: {
    title: "One engine design, three nozzles",
    text: "Every engine is the same family. What changes is the nozzle, because the best exit pressure depends on where the engine works. You can see the difference in the exhaust.",
    list: [
      { name: "Booster engine", count: "35 on the booster", img: "eng_boost", thrust: "4,003 kN", isp: "304 s", flow: "1,344 kg/s", ve: "2.80 km/s", ratio: "9.87", pe: "435 kPa",
        text: "Exit pressure is more than four times the air pressure, so the jet keeps expanding after it leaves the nozzle and flares outward." },
      { name: "Ship centre engine", count: "3 on the ship", img: "eng_sl", thrust: "6,623 kN", isp: "322 s", flow: "2,100 kg/s", ve: "3.02 km/s", ratio: "12.96", pe: "303 kPa",
        text: "The compromise nozzle. It works in vacuum and is still stable at sea level, so these are the engines that land the ship." },
      { name: "Ship vacuum engine", count: "3 on the ship", img: "eng_vac", thrust: "4,895 kN", isp: "310 s", flow: "1,608 kg/s", ve: "3.15 km/s", ratio: "46.32", pe: "58.2 kPa",
        text: "Exit pressure is below sea-level air pressure, so the air squeezes the jet and a shock diamond appears. In vacuum it gives the most speed per kilogram." }
    ],
    note: "Thrust, specific impulse and pressures are the simulator's readings at sea level, 99.8 kPa."
  },

  groups: [
    { id: "launch", title: "Launch", text: "From a standstill to 1.27 km/s in 85 seconds." },
    { id: "booster", title: "The booster comes home", text: "Turn around, kill the outbound speed, fall 104 km and stop at zero metres." },
    { id: "ship", title: "The ship goes to orbit and back", text: "Reach orbit, release the payload, then lose 3 km/s of speed to the atmosphere and land." }
  ],

  chapters: [
    { group: "launch", clip: "liftoff", chart: "twr",
      title: "Liftoff",
      text: "The program asks for the payload mass, points the vehicle straight up and opens all 35 engines. Thrust is 1.83 times the weight, so it leaves the pad at once. As propellant burns off, the same thrust pushes less mass and the ratio climbs past 3.6.",
      tex: tex`\frac{T}{W}=\frac{n\,T_e}{m\,g}=\frac{140\ \text{MN}}{7830\ \text{t}\times 9.79\ \text{m/s}^2}=1.83`,
      caption: "Thrust-to-weight ratio during the booster burn" },

    { group: "launch", clip: "ascent", chart: "maxq",
      title: "Gravity turn and max-Q",
      text: "Pitch follows vertical speed: 85° at 100 m/s, 70° at 200, 65° at 300 and 60° at 400. Turning early saves propellant, but turning hard in thick air would overload the vehicle. The peak load comes 49 seconds after liftoff, at Mach 1.59 and 11.4 km.",
      tex: tex`q=\tfrac12\,\rho\,v^{2},\qquad q_{\max}=46.5\ \text{kPa}`,
      caption: "Dynamic pressure, from measured air density and speed" },

    { group: "launch", clip: "staging", chart: "dv",
      title: "Cutoff and separation",
      text: "The engines stop when the predicted peak of the arc reaches 100 km. Five seconds later the stages part and the ship lights its six engines at 36.1 MN. The burn was worth 2.00 km/s on paper and gave 1.27 km/s of speed. Most of the difference went into holding the vehicle up against gravity.",
      tex: tex`\Delta v = I_{sp}\,g_0\,\ln\frac{m_0}{m_1}=306.5\times 9.807\times\ln\frac{7830}{4020}=2.00\ \text{km/s}`,
      caption: "Ideal speed from the rocket equation against measured speed" },

    { group: "booster", clip: "flip", chart: "coast",
      title: "Flip",
      text: "At 85 km the booster turns to face the launch pad using its thrusters and five engines at 20% throttle. The attitude loop is a proportional-derivative controller with the gains below. The return burn then waits until two seconds before the top of the arc.",
      tex: tex`u = K_p\,e + K_i\!\int\! e\,dt + K_d\,\dot e,\qquad K_p=10,\; K_i=0,\; K_d=25`,
      caption: "Booster vertical speed falling to zero at the top of the arc, 104.6 km" },

    { group: "booster", clip: "boostback", chart: "boostback",
      title: "Boostback burn",
      text: "The program works out how long the booster will fall and how far away the pad is. Dividing the two gives the return speed it needs. All 35 engines reverse the motion, then 20 shut down, then 10 more, so the last few metres per second are added gently.",
      tex: tex`t_f=\sqrt{\frac{2h}{g}},\qquad x=\sqrt{d^{2}-h^{2}},\qquad v_x^{*}=\frac{x}{t_f}`,
      caption: "Horizontal speed, positive toward the pad, against the computed target" },

    { group: "booster", clip: "entry", chart: "entry",
      title: "Falling back through the atmosphere",
      text: "The booster falls engines first, locked to the opposite of its velocity. It reaches 1,370 m/s, just over Mach 4, before the air is thick enough to matter. At 30 km the five centre engines light at 10% throttle.",
      tex: tex`\ddot h=-g+\frac{\rho v^{2}C_D A}{2m}`,
      caption: "Speed against altitude during the fall" },

    { group: "booster", clip: "burn", chart: "burn",
      title: "Landing burn",
      text: "This is the core of the landing program. At every instant it computes the constant deceleration that would bring the booster to rest exactly at the ground, adds gravity, and sets the throttle to match. The recorded descent follows the curve until about 5 km, where the program hands over to the sink-rate law below.",
      tex: tex`\delta=\left(\frac{v_y^{2}}{2\,(h-h_c)}+g\right)\frac{m}{T_{\max}}-0.01`,
      caption: "Measured descent against the constant-deceleration curve" },

    { group: "booster", clip: "boosterland", chart: "vboost",
      title: "Booster touchdown",
      text: "Lower down the throttle switches to holding a chosen sink rate, while small tilts of the body steer it over the pad centre. The legs come out, the engines hold 5 m/s down, and the booster stands on the pad, 507 tonnes and still.",
      tex: tex`\delta=\frac{\left(g+\dot h^{*}-\dot h\right)m}{T_{\max}\,\sin\theta}`,
      caption: "Vertical speed: measured, and as commanded by the program" },

    { group: "ship", clip: "shipburn", chart: "apo",
      title: "Climb to orbit",
      text: "While the booster heads home the ship keeps burning until its arc peaks above 300 km, coasts, then burns along the horizon until the low point is above 100 km. The final orbit is 336 by 113 km.",
      tex: tex`v=\sqrt{\mu\left(\frac{2}{r}-\frac{1}{a}\right)}=3.05\ \text{km/s at } 322\ \text{km}`,
      caption: "Peak height of the ship's arc during the first burn" },

    { group: "ship", clip: "payload", chart: "orbit",
      title: "Payload release",
      text: "At 326 km the cargo bay opens and the ship backs away from the satellite on its thrusters. The mass reading drops from 714 to 616 tonnes, and every later burn uses the new mass automatically.",
      tex: tex`T=2\pi\sqrt{\frac{a^{3}}{\mu}}=48.2\ \text{min},\qquad a=1499\ \text{km}`,
      caption: "The orbit drawn to scale around the planet" },

    { group: "ship", clip: "orbit", chart: "trim",
      title: "Lowering the orbit",
      text: "Before coming home the ship trims its orbit to 95 km. Throttle is proportional to the remaining error, which makes the error shrink exponentially. The apoapsis settles on 95.0 km with no overshoot.",
      tex: tex`\delta=\frac{r_a-r_a^{*}}{r_{a,0}-r_a^{*}}\;\Rightarrow\; r_a(t)-r_a^{*}\propto e^{-t/\tau},\quad \tau\approx 3.9\ \text{s}`,
      caption: "Apoapsis height: measured points and the exponential" },

    { group: "ship", clip: "deorbit", chart: "impact",
      title: "Deorbit burn",
      text: "The burn starts 1,700 km from the landing pad. Many times a second the program solves the orbit for the point where it meets the ground, turns that point by the planet's rotation, and compares it with the pad. The engines cut when the predicted miss is within 100 km.",
      tex: tex`\cos\nu=\frac{1}{e}\left(\frac{h^{2}}{\mu R}-1\right),\quad \tan\frac{E}{2}=\sqrt{\frac{1-e}{1+e}}\tan\frac{\nu}{2},\quad t=\frac{E-e\sin E}{n}`,
      caption: "The descent orbit to scale. Its low point is 131 km below the surface" },

    { group: "ship", clip: "reentry", chart: "heat", chart2: "miss",
      title: "Re-entry",
      text: "The ship meets the atmosphere at Mach 9.2, belly first. The nose shield peaks at 1,348 °C. Holding a high angle gives lift as well as drag, so the ship levels off near 50 km and stretches its glide. The predicted miss closes from 176 km short to within about 20 km.",
      tex: tex`\dot q\;\propto\;\sqrt{\rho}\;v^{3}`,
      caption: "Nose shield temperature, with the heating estimate for comparison",
      caption2: "Predicted miss distance through re-entry. Negative means short of the pad" },

    { group: "ship", clip: "descent", chart: "schedule", chart2: "miss2",
      title: "Steering with drag",
      text: "Below 20 km the engines are off and the flaps do the work. If the ship is going to overshoot, it pitches up and brakes. If it is going to fall short, it pitches down and glides. The predicted miss stays within one kilometre for the last 17 km of altitude.",
      tex: tex`\varepsilon=\lvert \mathbf r_{\text{impact}}-\mathbf r\rvert-\lvert \mathbf r_{\text{pad}}-\mathbf r\rvert`,
      caption: "Commanded pitch as a function of predicted miss",
      caption2: "Measured miss distance on the way down" },

    { group: "ship", clip: "shipflip", chart: "shipburn",
      title: "Ship landing burn",
      text: "At 1,100 m the ship swings upright and lights its engines at 34.7 MN. That is eight times its weight, so most of its 210 m/s is gone in about six seconds.",
      tex: tex`a=\frac{T}{m}-g=\frac{34.7\ \text{MN}}{438\ \text{t}}-9.79=69\ \text{m/s}^{2}`,
      caption: "Speed against altitude, from 22 km down to the end of the burn" },

    { group: "ship", clip: "shipland", chart: "vship",
      title: "Ship touchdown",
      text: "The same sink-rate law as the booster, retuned for a lighter vehicle. The ship drops, catches itself, and holds 8 m/s down to the centre of the landing pad. Both stages are back.",
      tex: tex`\mathbf a_{\perp}=\operatorname{clamp}\!\big(\mathbf r_{\perp},\,\sqrt{r_\perp+2}-2\big)-\operatorname{clamp}\!\big(\mathbf v_{\perp},\,k\big)`,
      caption: "Vertical speed during the final drop and touchdown" }
  ],

  guidance: {
    title: "The flight software",
    text: "Each stage carries its own program, written in the simulator's block language. The two programs find each other by radio message at separation, then fly independently. Through the burns and the descent, throttle and attitude come from the laws below.",
    clips: [
      { clip: "code_booster", title: "Booster: return and landing", text: "Boostback targeting, staged engine shutdown and the landing-burn loop." },
      { clip: "code_ship", title: "Ship: impact prediction", text: "The orbit solved for its ground impact point, then rotated with the planet." },
      { clip: "code_orbit", title: "Ship: orbit control", text: "Propellant management and the proportional orbit-lowering burns." }
    ],
    laws: [
      { name: "Vertical Rate", tex: tex`\delta=\dfrac{(g+\dot h^{*}-\dot h)\,m}{T_{\max}\sin\theta}`, text: "Throttle that holds a chosen climb or sink rate at any tilt." },
      { name: "Pitch", tex: tex`\theta=\arccos\!\Big(\operatorname{clamp}\big(\tfrac{a\,m}{T},0,1\big)\Big)`, text: "Tilt that turns part of the thrust into the sideways acceleration asked for." },
      { name: "Heading", tex: tex`\psi=\operatorname{atan2}(\mathbf a\!\cdot\!\hat{\mathbf e},\ \mathbf a\!\cdot\!\hat{\mathbf n})\bmod 360^{\circ}`, text: "Compass direction of that acceleration, from the local east and north vectors." },
      { name: "Distance", tex: tex`d=r\,\arccos(\hat{\mathbf r}_1\!\cdot\!\hat{\mathbf r}_2)`, text: "Great-circle distance to the pad along the curved surface." },
      { name: "Course correction", tex: tex`\psi_c=\psi_{\text{pad}}+\operatorname{clamp}(\varepsilon_\times,\ \pm 25^{\circ})`, text: "Steers against sideways drift from the line to the pad." },
      { name: "Roll angle", tex: tex`u=\operatorname{atan2}(\mathbf v\!\cdot\!\hat{\mathbf p},\ \mathbf v\!\cdot\!\hat{\mathbf y})-4\,\omega_z`, text: "Keeps the heat shield facing the airflow, with damping on the roll rate." }
    ],
    ratesTitle: "What the code asked for, and what the vehicle did",
    ratesText: "Sink rates commanded by the landing program next to the readings from the flight.",
    rates: [
      { phase: "Booster, approach above 400 m", cmd: -30, got: -30.0 },
      { phase: "Booster, moving over the pad", cmd: -0.5, got: -0.5 },
      { phase: "Booster, final 60 m", cmd: -5, got: -5.0 },
      { phase: "Ship, moving over the pad", cmd: -0.5, got: -0.5 }
    ]
  },

  lab: {
    title: "Physics lab",
    text: "Three of the ideas behind the flight, running live. Move the sliders.",
    burn: { title: "Land the booster", text: "This runs the same throttle law as the flight program. The starting values are the real ones from the booster's landing burn, and the dots are what the real booster did." },
    nozzle: { title: "Why the nozzles differ", text: "Thrust depends on the pressure outside. Climb and watch each jet change shape and strength. The dots are the booster engine's thrust as read during the ascent." },
    predictor: { title: "Where will it come down?", text: "Slow down in orbit and the low point drops below the ground. The program finds where the path meets the surface, and how long that takes." }
  },

  checks: {
    title: "Does the flight obey the equations?",
    text: "I took readings from one part of the flight, predicted another, and compared. Nothing here was fitted.",
    rows: [
      { what: "Booster engine thrust in vacuum", how: "Sea-level thrust plus the pressure it no longer pushes against", pred: "4,074 kN", meas: "4,073 kN", diff: "0.02%" },
      { what: "Speed change in the boostback burn", how: "Rocket equation, 2,010 t down to 1,320 t at 309 s", pred: "1,274 m/s", meas: "1,277 m/s", diff: "0.2%" },
      { what: "Orbital speed at 322 km", how: "Vis-viva, using only the orbit's size and period", pred: "3.05 km/s", meas: "3.05 km/s", diff: "0.1%" },
      { what: "Surface gravity of the planet", how: "Kepler's third law applied to the ship's orbit", pred: "9.79 m/s²", meas: "9.79 m/s²", diff: "0.1%" },
      { what: "All 35 engines together in vacuum", how: "35 times one engine", pred: "142.6 MN", meas: "143 MN", diff: "0.3%" },
      { what: "Deceleration in the booster landing burn", how: "Constant-deceleration law from 22.6 km and 1,150 m/s, plus gravity", pred: "38.9 m/s²", meas: "39.8 m/s²", diff: "2%" }
    ]
  },

  notesTitle: "The mathematics, step by step",
  notesText: "Short derivations of the laws that fly the vehicle.",
  notes: [
    { title: "Landing burn throttle",
      text: "Take a constant deceleration $a$ that removes all vertical speed over the remaining height. From $v^2=2as$ the needed deceleration follows directly. The engines must supply that and also hold the weight, so divide by the largest acceleration the engines can give. The height $h_c$ is the distance from the reference point to the feet of the legs, and the small 0.01 keeps the throttle just under the limit so there is margin to add thrust later.",
      tex: tex`a=\frac{v_y^{2}}{2(h-h_c)}\quad\Rightarrow\quad T=m\,(a+g)\quad\Rightarrow\quad \delta=\left(\frac{v_y^{2}}{2(h-h_c)}+g\right)\frac{m}{T_{\max}}-0.01` },
    { title: "Boostback target speed",
      text: "At the top of the arc vertical speed is zero, so the fall time depends only on height. The straight-line distance $d$ to the pad and the height $h$ form a right triangle that gives ground range $x$. The booster must cover $x$ in the fall time. Drag slows it on the way down, so the program adds a correction $b$ of 108 m/s, or 70 m/s for payloads over 300 tonnes.",
      tex: tex`h=\tfrac12 g t_f^{2}\;\Rightarrow\; t_f=\sqrt{2h/g},\qquad v_{\text{cutoff}}=\frac{\sqrt{d^{2}-h^{2}}}{\sqrt{2h/g}}+b` },
    { title: "Holding a sink rate",
      text: "Ask for an acceleration equal to the speed error over one second, add gravity, and turn it into thrust. When the body is tilted at pitch $\\theta$ only $T\\sin\\theta$ points up, so the throttle is divided by $\\sin\\theta$.",
      tex: tex`T\sin\theta-mg=m\,(\dot h^{*}-\dot h)\;\Rightarrow\;\delta=\frac{m\,(g+\dot h^{*}-\dot h)}{T_{\max}\sin\theta}` },
    { title: "Steering over the pad",
      text: "Position error and velocity are first projected onto the local horizontal plane. The first term pulls toward the pad and grows with the square root of distance, which is the shape of a constant-deceleration approach. The second term is damping. The result is an acceleration vector, which sets heading and tilt.",
      tex: tex`\mathbf a_\perp=\underbrace{\operatorname{clamp}\!\big(\mathbf r_\perp,\ \max(0,\sqrt{r_\perp+2}-2)\big)}_{\text{toward the pad}}-\underbrace{\operatorname{clamp}(\mathbf v_\perp,\ k)}_{\text{damping}}` },
    { title: "Why the orbit trim is exponential",
      text: "Near periapsis the apoapsis falls at a rate proportional to throttle. The throttle is set proportional to the remaining error $x$, so the error obeys the simplest differential equation there is. The recorded apoapsis follows it with a time constant of about 3.9 s.",
      tex: tex`x=r_a-r_a^{*},\qquad \dot x=-K\,\delta=-\frac{K}{x_0}\,x\quad\Rightarrow\quad x(t)=x_0\,e^{-t/\tau},\quad \tau=\frac{x_0}{K}` },
    { title: "Impact point prediction",
      text: "With drag ignored the path is a Kepler orbit. The orbit equation gives the angle $\\nu$ at which the radius equals the ground radius $R$. That becomes eccentric anomaly $E$, then mean anomaly, then time. The position is rotated into space by the argument of periapsis, inclination and right ascension, and finally by the angle the planet turns before impact.",
      tex: tex`\begin{aligned}r(\nu)&=\frac{h^2/\mu}{1+e\cos\nu}=R,\qquad M=E-e\sin E,\qquad \Delta t=\frac{M-M_0}{n}\\[6pt]\mathbf r_{\text{imp}}&=R_z(\omega_p\Delta t)\,R_z(\Omega)\,R_x(i)\,R_z(\omega)\,\mathbf r_{pf}\end{aligned}` },
    { title: "Thrust and outside pressure",
      text: "Thrust has a momentum part and a pressure part. From the sea-level readings the booster nozzle's exit area comes out as 0.715 m². Setting the outside pressure to zero then predicts the vacuum thrust.",
      tex: tex`\begin{aligned}T&=\dot m\,v_e+(p_e-p_a)A_e\;\Rightarrow\; A_e=\frac{4003-3763}{435-99.8}=0.715\ \text{m}^2\\[6pt]T_{vac}&=3763+435\times0.715=4074\ \text{kN}\end{aligned}` }
  ],

  contact: {
    title: "Connect with me",
    text: "If you have a question about this project or want to discuss any part of it, send me an email.",
    emails: [
      { label: "Personal email", address: "saif.mechx@gmail.com" },
      { label: "University email", address: "saif.ali23031@coeng.uobaghdad.edu.iq" }
    ]
  },

  method: {
    title: "How this was made",
    items: [
      { name: "Simulation", text: "Built and flown in Juno: New Origins, a real-time physics simulator. The planet is Droo, with a radius of 1,274.5 km and a surface gravity of 9.79 m/s²." },
      { name: "Flight software", text: "Two programs written in Vizzy, the simulator's block language, one on each stage. The impact predictor is a two-body orbital routine with its own documentation inside the program, connected here to the deorbit cutoff and the flap schedule." },
      { name: "Data", text: "Every graph uses values read once per second from the simulator's own instruments in the recordings. Dynamic pressure, ideal speed and the heating estimate are calculated from those readings." },
      { name: "Footage", text: "The clips come from several test flights of the same design, with the original sound removed. The booster landing was recorded on a separate flight with an earlier engine tune, and parts of the re-entry and descent ran at two to three times normal speed." }
    ]
  }
};
