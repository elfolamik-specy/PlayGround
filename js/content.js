// DEADWEIGHT — static game content: contracts, rebreather mixes, panels, endings.
// All copy lives here so the orchestrator (main.js) stays focused on systems.

export const GASES = [
  {
    id: 'heliox', name: 'HELIOX 80/20', tag: 'STANDARD',
    desc: 'Cold, predictable, easy on the lungs. Baseline reserve and nitrogen loading.',
    stats: ['11:00 RESERVE', 'N₂ LOAD ×1.0', 'MOVE ×1.00'],
    o2Time: 660, n2: 1.0, move: 1.0, tool: 1.0, purge: 0.18,
  },
  {
    id: 'trimix', name: 'TRIMIX 18/45', tag: 'DEEP MIX',
    desc: 'A longer reserve and far slower nitrogen loading. Thick gas makes every step heavier.',
    stats: ['13:30 RESERVE', 'N₂ LOAD ×0.55', 'MOVE ×0.92'],
    o2Time: 810, n2: 0.55, move: 0.92, tool: 1.0, purge: 0.18,
  },
  {
    id: 'air', name: 'AIR 21/79', tag: 'EMERGENCY FILL',
    desc: 'Cheap and fast to fill. Narcosis sets in twice as fast, but the arc welder burns hotter.',
    stats: ['12:00 RESERVE', 'N₂ LOAD ×2.0', 'TOOLS ×1.15'],
    o2Time: 720, n2: 2.0, move: 1.02, tool: 1.15, purge: 0.14,
  },
];

export const SHIFTS = [
  {
    id: 1,
    title: 'THE DESCENT',
    short: 'THE DESCENT',
    sector: 'DIVING BELL → MOON POOL',
    est: '6–9 MIN',
    threat: '1 CONTACT',
    threatRed: true,
    start: 'bell',
    task: 'Restore the bell bus, equalize the trunk, pass decompression, and seal the coolant leak in the Moon Pool.',
    brief: [
      'Bell 03 is bolted to the <b>Orpheus-4 manifold</b> at nine hundred and twenty feet. The trunk is pressure-locked and the main bus is dead.',
      'Throw all three breakers on the starboard panel. Clip into the <b>umbilical tether</b> before you touch the manual wheel. Hold the decompression mix until the chamber stabilizes — then get to the Moon Pool and weld the leaking coolant seam shut.',
    ],
    quoteBy: 'VANCE // SURFACE TENDER',
    quote: '“Nobody answers from the rig. That doesn’t mean nobody’s home. Keep your lamp low and your feet quiet.”',
    hazard: '<b>PRESSURE:</b> the trunk will not open until the chamber is equalized. The arc welder is loud. Very loud.',
    objectives: [
      'Throw the three main-bus breakers on the starboard panel',
      'Clip into the umbilical tether',
      'Turn the manual trunk wheel to equalize the bell',
      'Hold the rebreather mix through all three decompression stages',
      'Weld the leaking junction seam in the Moon Pool',
    ],
    gasNote: 'Choose the mix loaded into the bell rebreather.',
  },
  {
    id: 2,
    title: 'DEAD CIRCUIT',
    short: 'DEAD CIRCUIT',
    sector: 'MOON POOL / SECTOR A',
    est: '5–8 MIN',
    threat: '1 DORMANT CONTACT',
    threatRed: false,
    start: 'moonpool',
    task: 'Reset junction 04, recover the ceramic bus fuse from the galley, and bring Moon Pool power back to full.',
    brief: [
      'Junction 04 tripped when the seam blew. The Moon Pool is running on emergency bus only, and something in Sector A has been drawing current it shouldn’t.',
      'Reset the junction breaker on the Moon Pool floor, then head through <b>Sector A — Living Quarters</b>. The spare <b>ceramic bus fuse</b> is in the galley drawer. Bring it back and seat it in junction 04.',
    ],
    quoteBy: 'VANCE // SURFACE TENDER',
    quote: '“If you see a suit standing where it shouldn’t be, it isn’t a suit. Don’t talk to it. Don’t shine a lamp in its face.”',
    hazard: '<b>THE BENT:</b> dormant suits are scattered through this sector. Lamp light, welding and heavy boots wake them. Hold <kbd>SHIFT</kbd> to hold your breath and go quiet.',
    objectives: [
      'Reset the Moon Pool junction 04 breaker',
      'Take the ceramic bus fuse from the galley drawer in Living Quarters',
      'Return to the Moon Pool and fit the fuse into junction 04',
    ],
    gasNote: 'Rebreather mix for this shift.',
  },
  {
    id: 3,
    title: 'IRON BALLAST',
    short: 'IRON BALLAST',
    sector: 'SECTOR B — BALLAST CONTROL',
    est: '5–8 MIN',
    threat: '1 DORMANT CONTACT',
    threatRed: false,
    start: 'moonpool',
    task: 'Close all three sea-chest valves in Ballast Control, then vent the tanks from the console.',
    brief: [
      'The ballast trim is running away from us. Three sea chests feed the tanks and all of them are still open.',
      'Get down to <b>Sector B — Ballast Control</b>. Hold <kbd>E</kbd> at each valve wheel to crank sea chests <b>A</b>, <b>B</b> and <b>C</b> shut. Then hold the vent lever on the front-right console until the tank dumps. The steam leak on the starboard side is at 140°C — do not walk through the white.',
    ],
    quoteBy: 'VANCE // SURFACE TENDER',
    quote: '“You dump forty tons of seawater in a steel room, something’s going to come looking. Be somewhere else when it arrives.”',
    hazard: '<b>STEAM JET:</b> 140°C live leak near the starboard tanks. It cuts suit seals in seconds. The vent is loud enough to wake anything in the sector.',
    objectives: [
      'Close sea-chest valves A, B and C (hold E)',
      'Hold the vent lever on the console to dump the ballast tanks',
    ],
    gasNote: 'Rebreather mix for this shift.',
  },
  {
    id: 4,
    title: 'RUNAWAY',
    short: 'RUNAWAY',
    sector: 'SECTOR C — TURBINE CORE',
    est: '5–8 MIN',
    threat: '1 DORMANT CONTACT',
    threatRed: false,
    start: 'moonpool',
    task: 'Force the governor access panel, then pull the emergency brake before the turbine cooks the sector.',
    brief: [
      'Turbine 02 is overspeeding. Bearing temperature is climbing through ninety-one degrees and the rotor is still turning at full load.',
      'Get to <b>Sector C — Turbine Core</b>. The governor access panel is bolted to the west wall and needs the <b>prybar</b> — equip it with <kbd>3</kbd>, then hold <kbd>E</kbd> to lever the cover open. Reach in and pull the emergency brake. Stay off the hazard stripe in front of the rotor; the radiant heat will cook your seals.',
    ],
    quoteBy: 'VANCE // SURFACE TENDER',
    quote: '“The governor panel is loud, the rotor is louder, and you’re standing in the middle of a steel drum. Pull the brake and keep moving.”',
    hazard: '<b>RADIANT HEAT:</b> the rotor mouth reaches lethal temperature within the hazard stripe. Prying the panel wakes anything nearby.',
    objectives: [
      'Equip the prybar [3] and hold E to pry open the governor access panel',
      'Pull the emergency governor brake',
    ],
    gasNote: 'Rebreather mix for this shift.',
  },
  {
    id: 5,
    title: 'THE LAST VALVE',
    short: 'THE LAST VALVE',
    sector: 'OUTER LOCK — SEABED',
    est: '4–7 MIN',
    threat: 'ACTIVE CONTACT',
    threatRed: true,
    start: 'moonpool',
    task: 'Cross the outer lock, arm the abandonment charge, and decide how Orpheus-4 ends.',
    brief: [
      'The outer lock opens onto the seabed at nine hundred and twenty feet. The <b>abandonment charge</b> is mounted on the manifold at the far end of the walk.',
      'Arm it — then choose. <b>SEAL</b> the manifold and hold The Bent in the flooded sector below. Or <b>BLOW THE OUTER LOCK</b> and ride the umbilical to the surface while Orpheus-4 sinks behind you. You have enough tether for the walk, but not much more. Charge makes noise. So do you.',
    ],
    quoteBy: 'VANCE // SURFACE TENDER',
    quote: '“I can’t tell you which lever is right. I can tell you only one of them lets you come home.”',
    hazard: '<b>ACTIVE CONTACT:</b> The Bent will not be dormant out there. It hears the charge arm. Use the arc welder or an oxygen purge if it takes your helmet.',
    objectives: [
      'Leave the Moon Pool, cross the outer lock and arm the abandonment charge',
      'Choose at the console: SEAL the manifold or BLOW the outer lock',
    ],
    gasNote: 'Final rebreather mix.',
  },
];

export const DEBRIEFS = {
  1: {
    kicker: 'SHIFT 01 COMPLETE // DEBRIEF',
    title: 'FIRST <em>CONTACT</em>',
    note: 'The junction seam is closed and the Moon Pool is holding pressure. The contact was brief, close, and gone before the lamps recovered. Vance insists the suit in the corner was always there. It was not.',
    transcript: '<b>VANCE:</b> “That pressure shift you logged — the bulkheads sealed themselves. Something down there doesn’t want you leaving. Or it doesn’t want you looking.”<br><b>SELF:</b> “It was wearing a suit. There was nothing in the helmet.”',
    nextHint: 'Sector A still has no power.',
  },
  2: {
    kicker: 'SHIFT 02 COMPLETE // DEBRIEF',
    title: 'POWER <em>RESTORED</em>',
    note: 'Junction 04 is carrying full load and the Moon Pool lamps are steady again. In Sector A the galley drawer is still open and the recorder tape has run out. One of the dormant suits has moved.',
    transcript: '<b>VANCE:</b> “Bus is stable up here. I’m seeing a draw from Sector B now — the ballast trim has gone into free fall.”<br><b>SELF:</b> “Then I’m going to Ballast Control.”',
    nextHint: 'Ballast trim is running away.',
  },
  3: {
    kicker: 'SHIFT 03 COMPLETE // DEBRIEF',
    title: 'TANKS <em>DRY</em>',
    note: 'All three sea chests are shut and the ballast tanks have dumped into the drain. The trim is steady, but the dump woke something in the rear of the sector. Vance is reading an overspeed alarm from Sector C.',
    transcript: '<b>VANCE:</b> “Good dump. Bad news: Turbine 02 is running away without a governor. If it throws a blade, the pressure hull goes with it.”<br><b>SELF:</b> “Governor brake. Got it.”',
    nextHint: 'Turbine 02 is overspeeding.',
  },
  4: {
    kicker: 'SHIFT 04 COMPLETE // DEBRIEF',
    title: 'GOVERNOR <em>LOCKED</em>',
    note: 'The rotor is spinning down and the bearing temperature is finally falling. With the turbine quiet, the hydrophone is picking up something moving in the outer lock. The last shift is not a repair job.',
    transcript: '<b>VANCE:</b> “Rotor’s slowing. I’m opening the outer lock authorization on your panel — there’s an abandonment charge on the seabed manifold.”<br><b>SELF:</b> “And after I arm it?”<br><b>VANCE:</b> “Then you decide what’s worth saving.”',
    nextHint: 'The outer lock is open.',
  },
};

export const ENDINGS = {
  seal: {
    kicker: 'FINAL SHIFT COMPLETE // MANIFOLD SEALED',
    title: 'THE LAST VALVE',
    cls: 'seal',
    body: [
      'You hold the seal lever until the sea chests lock. The manifold vents down through the seabed and Orpheus-4 shudders around you like a sinking animal. Below, in the flooded outer lock, <b>The Bent</b> folds back into the steel and stays there.',
      'The bulkheads close one by one. The hard-line to the surface goes to static. At nine hundred and twenty feet, the silence is not empty — it is patient, and it is contained.',
    ],
    epilogue: '<b>EPILOGUE:</b> Orpheus-4 is logged as sealed with all hands. The seabed below it is quiet for the first time in thirty-eight days. Vance keeps calling the hard-line every midnight. Somebody keeps breathing back.',
    epilogueLabel: 'ENDING — SEALED',
  },
  blowout: {
    kicker: 'FINAL SHIFT COMPLETE // OUTER LOCK BLOWN',
    title: 'THE LAST VALVE',
    cls: 'blowout',
    body: [
      'The abandonment charge tears the outer lock open. Pressure takes you before you can think, and the umbilical snaps you upward through the black, past the bell, toward the running lights of the surface.',
      'Below you, Orpheus-4 drops back into the trench with its last work lamp still burning. On the hydrophone, all the way up, something keeps pace with your tether. It is wearing your suit number.',
    ],
    epilogue: '<b>EPILOGUE:</b> They pull you out of the water at 04:12, alive. You tell them the rig is gone. You do not tell them what followed you up. Eighteen hours later, a salvage beacon from Orpheus-4 begins transmitting again — from nine hundred and fifty feet.',
    epilogueLabel: 'ENDING — BLOWOUT',
  },
};

export const LOGS = {
  galley: [
    { speaker: 'PA', cls: 'pa', text: '[ tape hiss ] Day thirty-four. Galley recorder. Nobody has eaten in three days.', dur: 3.8 },
    { speaker: 'PA', cls: 'pa', text: 'The knocking stopped at 0300. Then it started again — from inside the lock.', dur: 3.8 },
    { speaker: 'PA', cls: 'pa', text: 'It’s wearing Petty’s suit. Petty’s been dead since—', dur: 3.2 },
    { speaker: 'PA', cls: 'pa', text: '[ static ] …it knows the shape of the helmet … [ hiss ]', dur: 3.4 },
  ],
};

export const MANUAL_HTML = `
  <div class="panel-kicker"><i></i> ORPHEUS-4 // DIVER FIELD MANUAL</div>
  <h2>THE <em>HARD SUIT</em> &amp; THE BENT</h2>
  <p class="panel-lead">Your suit is a 1968 atmospheric diving rig. It does not run. It does not fight. It keeps pressure on one side of your skin and everything else on the other. Respect the instrument panel and it will keep you alive for one more shift.</p>
  <div class="manual-grid">
    <div class="manual-sec">
      <h3>CONTROLS</h3>
      <dl class="key-grid">
        <dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dt><dd>Walk the rig</dd>
        <dt><kbd>MOUSE</kbd></dt><dd>Look / drag to look if pointer lock is unavailable</dd>
        <dt><kbd>E</kbd></dt><dd>Interact. Hold where the prompt shows a bar</dd>
        <dt><kbd>LMB</kbd></dt><dd>Hold to weld with the arc welder; jam it during a grab</dd>
        <dt><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></dt><dd>Equip halogen lamp / arc welder / prybar (or mouse wheel)</dd>
        <dt><kbd>F</kbd></dt><dd>Toggle the halogen lamp</dd>
        <dt><kbd>SHIFT</kbd></dt><dd>Hold your breath (silences breathing; 8 second limit)</dd>
        <dt><kbd>Q</kbd></dt><dd>Oxygen purge during a grab (−18% O₂)</dd>
        <dt><kbd>TAB</kbd></dt><dd>Check the chest rig</dd>
        <dt><kbd>ESC</kbd></dt><dd>Suspend the dive</dd>
      </dl>
    </div>
    <div class="manual-sec">
      <h3>SUIT SYSTEMS</h3>
      <ul>
        <li><b>Rebreather reserve:</b> shown on the right wrist as MM:SS. When it empties, so do you. The gas mix chosen in each briefing trades reserve against nitrogen loading and tool speed.</li>
        <li><b>Nitrogen narcosis:</b> N₂ accumulates while you work at 920 feet. Above sixty percent you will feel the frame drift and your judgement blur. <b>Trimix</b> loads slowest; <b>Air</b> loads twice as fast.</li>
        <li><b>Suit integrity:</b> steam, radiant heat and The Bent all breach the seals. Below 55% the visor floods; at zero the dive ends.</li>
        <li><b>Halogen lamp:</b> lights the room, but lamp light greatly extends how far The Bent can sense you. The cell recovers while the lamp is off.</li>
        <li><b>Arc welder:</b> needed for the Moon Pool seam and the only reliable way to jam a grab. It recharges when idle.</li>
        <li><b>Prybar:</b> never runs out. Required for the turbine governor panel.</li>
        <li><b>Umbilical tether:</b> the wrist indicator reads SLACK, TAUT, or MUCOUS. Stray beyond range and the tether will stop you. It turns MUCOUS when The Bent is stalking nearby.</li>
      </ul>
    </div>
    <div class="manual-sec">
      <h3>THE BENT</h3>
      <p>There is no combat in Orpheus-4. The Bent is an old hard suit full of something that used to be a colony of siphonophores. It cycles through five states:</p>
      <ul>
        <li><b>DORMANT</b> — slumped where it fell. It wakes if it hears something loud or someone walks into it.</li>
        <li><b>DISTRACTED</b> — drifting after a noise. It cannot see you while it wanders.</li>
        <li><b>INVESTIGATING</b> — walking to the last sound. Press <kbd>SHIFT</kbd> to hold your breath and it may lose you.</li>
        <li><b>AGGRESSIVE</b> — hunting. It sees far, hears everything and runs faster than your boots.</li>
        <li><b>CALLED BY LIGHT</b> — lamp light pushes its sensing range out to eight and a half metres. Walk dark, or walk ready.</li>
      </ul>
      <p>Noise is the real currency: footsteps are quiet, breaker throws moderate, valve wheels loud, and welding or an arming charge is a dinner bell. A held breath stops your breathing noise, but your boots still count. The lungs give out after eight seconds — the gasp that follows is very loud.</p>
    </div>
    <div class="manual-sec">
      <h3>BREACH — IF IT TAKES YOUR HELMET</h3>
      <p>When The Bent grabs you, movement stops and a timer appears. You have two ways out:</p>
      <ul>
        <li><b>JAM THE ARC WELDER</b> — equip the welder with <kbd>2</kbd> beforehand and click <kbd>LMB</kbd>. It stuns The Bent for several seconds and costs a little welder charge.</li>
        <li><b>OXYGEN PURGE</b> — press <kbd>Q</kbd>. It burns 18% of your reserve and stuns The Bent longer.</li>
      </ul>
      <p>If the timer runs out, your face plate fails. Stay calm, keep the welder in slot 2 when a contact is active, and keep an eye on the tether indicator for MUCOUS.</p>
    </div>
  </div>
  <div class="manual-callout"><b>REMEMBER:</b> The Bent cannot be killed, reasoned with, or outrun in a straight line. Break line of sight, go dark, hold your breath, and let it settle back into a corner. Every contract has an exit. Use it.</div>
`;

export const SETTINGS_HTML = `
  <div class="panel-kicker"><i></i> HELMET INSTRUMENTS // CALIBRATION</div>
  <h2>SUIT <em>SETTINGS</em></h2>
  <p class="panel-lead">Adjust the instruments to the operator. Changes apply immediately and are saved locally on this terminal.</p>
  <div class="settings-grid">
    <div class="setting-row">
      <label for="set-volume">MASTER AUDIO <output id="out-volume">72%</output></label>
      <input type="range" id="set-volume" data-setting="volume" min="0" max="100" step="1" value="72">
      <small>Ambient pressure bed, rebreather, machinery and The Bent’s acoustic cues. Headphones recommended.</small>
    </div>
    <div class="setting-row">
      <label for="set-sens">LOOK SENSITIVITY <output id="out-sens">1.00×</output></label>
      <input type="range" id="set-sens" data-setting="sens" min="0.4" max="2.2" step="0.05" value="1">
      <small>Mouse and drag-look sensitivity inside the helmet.</small>
    </div>
    <div class="setting-row">
      <label for="set-fov">FIELD OF VIEW <output id="out-fov">72°</output></label>
      <input type="range" id="set-fov" data-setting="fov" min="60" max="92" step="1" value="72">
      <small>Port visor field of view while diving.</small>
    </div>
    <div class="setting-row">
      <div class="toggle-row">
        <label for="set-bob">HELMET SWAY</label>
        <button type="button" id="set-bob" class="toggle-btn on" data-toggle="bob">ON</button>
      </div>
      <small>Heavy boot head-bob and helmet sway. Disable for a steadier view.</small>
    </div>
    <div class="setting-row">
      <div class="toggle-row">
        <label for="set-grain">FILM GRAIN &amp; SCANLINES</label>
        <button type="button" id="set-grain" class="toggle-btn on" data-toggle="grain">ON</button>
      </div>
      <small>Analogue lens grain, scanlines and dirt. Disable for cleaner instrument readings.</small>
    </div>
  </div>
  <div class="brief-actions">
    <span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="settings-done">DONE</button>
  </div>
`;

export function shiftSelectHTML(completed) {
  const cards = SHIFTS.map(s => {
    const done = !!completed[s.id];
    return `<button type="button" class="shift-card${done ? ' done' : ''}" data-shift="${s.id}">
      <span class="sc-num">SHIFT 0${s.id}<i>${done ? 'COMPLETE' : (s.threatRed ? 'HIGH RISK' : 'OPEN')}</i></span>
      <h3>${s.title}</h3>
      <p>${s.task}</p>
      <span class="sc-foot"><span>${s.est}</span><b>${s.start === 'bell' ? 'FROM BELL 03' : 'FROM MOON POOL'}</b></span>
    </button>`;
  }).join('');
  const doneCount = Object.values(completed).filter(Boolean).length;
  return `
    <div class="panel-kicker"><i></i> SALVAGE CONTRACTS // ORPHEUS-4</div>
    <h2>SHIFT <em>SELECT</em></h2>
    <p class="panel-lead">Five salvage contracts, one night, nine hundred and twenty feet down. Every contract can be dived independently; progress and endings are logged on this terminal. <b>${doneCount} / 5 cleared.</b></p>
    <div class="shift-grid">${cards}</div>
  `;
}

export function briefingHTML(shift, completed) {
  const gas = GASES.map(g => `
    <label class="gas-opt" data-gas="${g.id}">
      <input type="radio" name="gas" value="${g.id}">
      <span class="gas-radio"></span>
      <span>
        <span class="gas-name">${g.name} <small>${g.tag}</small></span>
        <span class="gas-desc">${g.desc}</span>
      </span>
      <span class="gas-stats">${g.stats[0]}<small>${g.stats[1]}<br>${g.stats[2]}</small></span>
    </label>`).join('');
  const objs = shift.objectives.map(o => `<li>${o}</li>`).join('');
  const done = !!completed[shift.id];
  return `
    <div class="panel-kicker"><i></i> SALVAGE CONTRACT // SHIFT 0${shift.id}${done ? ' // REPLAY' : ''}</div>
    <h2>${shift.title.replace(' ', ' <em>')}${shift.title.includes(' ') ? '</em>' : ''}</h2>
    <div class="brief-meta">
      <div><small>DEPTH</small><b>920 FT</b></div>
      <div><small>SECTOR</small><b>${shift.sector.split(' — ')[0]}</b></div>
      <div><small>EST. TIME</small><b>${shift.est}</b></div>
      <div><small>THREAT</small><b class="${shift.threatRed ? 'red' : 'amber'}">${shift.threat}</b></div>
    </div>
    <div class="briefing-grid">
      <div>
        <div class="blk-title">CONTRACT OBJECTIVES</div>
        <ol class="objective-list">${objs}</ol>
        <div class="blk-title">BRIEFING</div>
        ${shift.brief.map(p => `<p class="brief-text">${p}</p>`).join('')}
        <p class="brief-quote"><b>${shift.quoteBy}</b>${shift.quote}</p>
      </div>
      <div>
        <div class="blk-title">REBREATHER MIX</div>
        <div class="gas-options" id="gas-options">${gas}</div>
        <div class="hazard-strip">${shift.hazard}</div>
      </div>
    </div>
    <div class="brief-actions">
      <button type="button" class="btn btn-ghost" data-action="back">← BACK</button>
      <span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-action="begin" data-shift="${shift.id}">BEGIN SHIFT 0${shift.id} →</button>
    </div>
  `;
}

export function debriefHTML(shiftId, stats, nextId) {
  const d = DEBRIEFS[shiftId];
  const nextShift = nextId ? SHIFTS.find(s => s.id === nextId) : null;
  return `
    <div class="panel-kicker"><i></i> ${d.kicker}</div>
    <h2>${d.title}</h2>
    <div class="debrief-grid">
      <div><small>SHIFT TIME</small><b>${stats.time}</b></div>
      <div><small>SUIT INTEGRITY</small><b>${stats.integrity}%</b></div>
      <div><small>O₂ REMAINING</small><b>${stats.o2}</b></div>
      <div><small>GRABS SURVIVED</small><b>${stats.grabs}</b></div>
    </div>
    <p class="debrief-note">${d.note}</p>
    <div class="debrief-transcript">${d.transcript}</div>
    <p class="debrief-note"><b>NEXT:</b> ${d.nextHint}</p>
    <div class="brief-actions">
      <button type="button" class="btn btn-ghost" data-action="title">RETURN TO TITLE</button>
      <span class="spacer"></span>
      ${nextShift ? `<button type="button" class="btn btn-primary" data-action="next" data-shift="${nextShift.id}">NEXT — SHIFT 0${nextShift.id} ${nextShift.title} →</button>` : ''}
    </div>
  `;
}

export function formatTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// Three-stage decompression mini-game tuning and labels.
export const DECOMP_STAGES = [
  {
    label: 'STAGE 1 / 3', low: 0.72, high: 0.92, start: 0.48,
    supply: 0.30, vent: 0.17, drift: 0.030, holdRate: 0.62,
  },
  {
    label: 'STAGE 2 / 3', low: 0.94, high: 1.12, start: 0.64,
    supply: 0.27, vent: 0.16, drift: 0.045, holdRate: 0.52,
  },
  {
    label: 'STAGE 3 / 3', low: 0.58, high: 0.72, start: 0.90,
    supply: 0.25, vent: 0.15, drift: 0.055, holdRate: 0.46,
  },
];

// Copy used by the orchestrator for prompts, status pills and endings.
export const UI_COPY = {
  portalTitles: {
    living: 'SECTOR A — LIVING QUARTERS',
    ballast: 'SECTOR B — BALLAST CONTROL',
    turbine: 'SECTOR C — TURBINE CORE',
    bell: 'BELL 03 — DECOMPRESSION',
    moonpool: 'MOON POOL',
    trench: 'OUTER LOCK — SEABED',
  },
  portalLabels: {
    living: 'Enter Sector A — Living Quarters',
    ballast: 'Enter Sector B — Ballast Control',
    turbine: 'Enter Sector C — Turbine Core',
    bell: 'Enter Bell 03 — Decompression',
    moonpool: 'Return to the Moon Pool',
    trench: 'Enter the Outer Lock — Seabed',
  },
  locked: {
    trench: 'Outer Lock sealed — authorized for Shift 05 only.',
    bell: 'Trunk is pressure-locked — equalize the chamber first.',
    generic: 'That bulkhead is sealed.',
  },
  bellTrunk: {
    locked: 'Trunk — pressure locked',
    exit: 'Open the trunk — enter the Moon Pool',
    enter: 'Enter the Moon Pool',
  },
  status: {
    breaker: i => `Breaker ${'ABC'[i]} closed`,
    breakersDone: 'Main bus live — 440 volts',
    tetherClipped: 'Umbilical clipped — tether active',
    wheelTurning: 'Equalizing trunk pressure',
    seamHalf: 'Seam half sealed — keep the arc on it',
    seamSealed: 'Coolant seam sealed — pressure holding',
    powerRestored: 'Junction 04 live — emergency bus',
    fuseTaken: 'Ceramic bus fuse recovered',
    fuseFitted: 'Junction 04 carrying full load',
    valveClosed: l => `Sea chest ${l} closed`,
    valvesAll: 'All sea chests closed — vent ready',
    chestsOpen: n => `Sea chests still open (${n}/3)`,
    ballastVented: 'Ballast tanks vented — trim steady',
    panelPried: 'Governor access panel forced open',
    brakePulled: 'Emergency governor brake set',
    chargeArmed: 'Abandonment charge armed — choose at the console',
    tetherTaut: 'Tether taut — maximum payout',
    bentContact: 'Contact — it sees you',
    lungsGaveOut: 'Lungs gave out — you gasped',
    lampDead: 'Lamp cell depleted',
    welderDead: 'Arc welder cell depleted',
    logPlaying: 'Galley tape playing',
    shelfEmpty: 'Empty',
  },
  toolHints: {
    weldTool: 'ARC WELDER is in chest slot 2 — press [2] to equip',
    pryTool: 'PRYBAR is in chest slot 3 — press [3] to equip',
    jamTool: 'Equip ARC WELDER [2] and click LMB to jam it off your face',
    welderEmpty: 'Arc welder cell depleted — release to let it recharge',
    purgeReady: 'OXYGEN PURGE — press Q to burn reserve and stun it',
    lampDead: 'Lamp cell depleted — keep it off to recover',
    tyres: 'Chest rig — 1 lamp · 2 welder · 3 prybar',
  },
  death: {
    o2: 'Your rebreather reserve ran dry at 920 feet.',
    faceplate: 'The Bent pulled your face plate off at 920 feet.',
    default: 'Your seals gave out at 920 feet.',
    decomp: 'The chamber refused to equalize.',
  },
  hud: {
    sealOk: 'SEAL OK',
    sealPrefix: 'SEAL ',
    breathing: 'BREATHING',
    breathHeld: 'BREATH HELD',
    nominal: 'NOMINAL',
    lowReserve: 'LOW RESERVE',
    critical: 'RESERVE CRITICAL',
    narcosis: 'N₂ NARCOSIS',
    o2Critical: 'REBREATHER RESERVE CRITICAL',
    sealCritical: 'SUIT INTEGRITY CRITICAL',
    lampPrefix: 'LAMP ',
    psi: '422 PSI',
    depth: '920',
  },
  decomp: {
    contactNormal: 'Outer viewport: holding',
    contactPound: 'Outer viewport: something is knocking',
    complete: 'Chamber stabilized — trunk unlocked',
  },
  ending: {
    sealFade: 'Sealing manifold // holding the last valve',
    blowFade: 'Blowing outer lock // riding the umbilical',
    stats: {
      time: 'SHIFT TIME',
      integrity: 'SUIT INTEGRITY',
      o2: 'O₂ REMAINING',
      grabs: 'GRABS SURVIVED',
    },
    unknown: 'The water closes over the rig.',
  },
  menu: {
    start: 'Shift 01 — The Descent',
    progress: ' SHIFTS COMPLETED',
    shifts: ' SHIFTS CLEARED',
  },
};
