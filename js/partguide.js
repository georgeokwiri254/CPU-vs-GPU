/* ============================================================================
 * SILICON EMPIRE - beginner guide for every part of the board (right panel, Beginner mode)
 *  Built to "UNIVERSAL VISUAL AI TEACHER - MASTER PROMPT": plain words first, an everyday
 *  comparison AND where it breaks, then the real idea; what it does step by step (inputs ->
 *  process -> output in normal language); why it matters for YOUR company with live numbers;
 *  the few words you need; one quick question you answer before seeing why.
 *  The engineer sections (signals, principle, cutaway, limits) stay one tap away under
 *  "Engineer details". Engineer mode is unchanged.
 * ==========================================================================*/
(function () {
  const U = window.UI; if (!U) return;
  const esc = U.h.esc;
  const B = () => SE.S.board;
  const G = U.PART_GUIDE = {
    cpu: { one: 'The brain of the board: it reads the program one instruction at a time and does what it says (add, compare, jump).',
      like: 'A cook following a recipe card: read the next line, do it, move to the next line.', limit: 'A cook understands food; the CPU understands nothing. It only follows simple number codes, but millions of times a second.',
      real: 'A CPU is thousands of transistor switches arranged into a control unit (reads instructions), registers (tiny fast notepads) and an ALU (the adder).',
      steps: [['📥', 'It asks the ROM chip for the next instruction (a number like 1101 0010).'], ['🔎', 'It works out what the number means: "add", "store", "jump"…'], ['⚙️', 'It does it: adds two numbers, or moves one to RAM, or reads a key.'], ['➡️', 'It moves on to the next instruction. Each step is timed by the clock.']],
      why: () => `Its speed and smarts set your <b>CPU score</b> (now <b class="c">${Math.round(SE.myScore()).toLocaleString()}</b>). A higher score than rivals means more customers want your chipset.`,
      words: [['Instruction', 'one small command, stored as a number'], ['Register', 'a tiny notepad inside the CPU'], ['ALU', 'the part that adds and compares'], ['Bit', 'one 0 or 1; 4 bits = a "nibble", 8 bits = a "byte"']],
      q: ['Where does the CPU get its instructions from?', ['The power supply', 'The ROM chip (the program)', 'The keyboard only'], 1, 'The program is stored in ROM; the CPU fetches it one instruction at a time.'] },
    rom: { one: 'Holds the program: the list of instructions the CPU follows. It never forgets, even with the power off.',
      like: 'A printed recipe book: you can read it any time, but you cannot change the words.', limit: 'A book is read by people. Here the "words" are 0s and 1s, burned in when the chip is made.',
      real: 'ROM = read-only memory. Each address gives back the same stored number every time (a "mask ROM" is wired at the factory).',
      steps: [['📍', 'The CPU sends an address: "give me line 42".'], ['🔎', 'The ROM finds row 42 inside its grid of cells.'], ['📤', 'It sends that stored number back to the CPU.'], ['🔁', 'Nothing is ever written: the program stays the same.']],
      why: () => `More ROM = a longer program = more features (square roots, memory keys…). You have <b class="c">${B().rom}</b> chip${B().rom > 1 ? 's' : ''} = <b>${(B().rom * 256).toLocaleString()} bytes</b> of program space; more sockets cost money but let calculators do more.`,
      words: [['ROM', 'read-only memory: keeps the program'], ['Address', 'the "line number" of a memory cell'], ['Byte', '8 bits: one small number from 0 to 255']],
      q: ['You switch the calculator off and on. Is the program in ROM still there?', ['Yes', 'No, it is lost'], 0, 'ROM keeps its contents without power. That is why the program lives there.'] },
    ram: { one: 'The scratch pad: holds the numbers the CPU is working on right now (the digits you typed, the running total).',
      like: 'A whiteboard: quick to write and wipe while you work.', limit: 'A whiteboard keeps its writing when you leave the room; this RAM forgets everything the moment the power goes off.',
      real: 'Each bit is a tiny electric charge in a capacitor. Charge leaks away, so the chip keeps re-reading and re-writing it ("refresh"): dynamic RAM.',
      steps: [['📍', 'The CPU says which chip and which cell it wants.'], ['✍️', 'To store: it sends a number, and the cells are charged (1) or emptied (0).'], ['📖', 'To read: the chip senses which cells are charged and sends the number back.'], ['🔄', 'In the background the chip refreshes every cell so the charge does not leak away.']],
      why: () => `More RAM = more numbers kept at once (longer sums, memory keys). You have <b class="c">${B().ram}</b> chip${B().ram > 1 ? 's' : ''} = <b>${B().ram * 40} bytes</b>. Customers value a chipset that remembers more.`,
      words: [['RAM', 'random-access memory: the working scratch pad'], ['Nibble', '4 bits: enough for one digit 0-9'], ['Refresh', 're-writing cells before their charge leaks away'], ['Volatile', 'forgets when the power is off']],
      q: ['Which chip forgets everything when you switch the power off?', ['ROM', 'RAM'], 1, 'RAM is volatile: its charges drain away without power. ROM is permanent.'] },
    clock: { one: 'The heartbeat: a quartz crystal that ticks at an exact, steady rate, so every chip on the board moves in step.',
      like: 'A drummer keeping time for a band, so everyone plays together.', limit: 'A drummer can speed up a little; this crystal is fixed. Too fast, and the chips cannot keep up and make mistakes.',
      real: 'Quartz vibrates at a precise frequency when electricity is applied. The clock circuit turns that into on-off pulses (ticks). Each CPU step takes a few ticks.',
      steps: [['🔋', 'Power makes the quartz crystal vibrate.'], ['〰️', 'The clock chip turns the vibration into a stream of clean on/off pulses.'], ['🥁', 'Every chip uses the pulses to know when to take the next step.'], ['⚡', 'More ticks per second = more work per second (up to the CPU\'s rated speed).']],
      why: () => `Your clock runs at <b class="c">${SE.fmtHz(SE.clockKHz())}</b> = ${(SE.clockKHz() * 1000).toLocaleString()} ticks every second. A faster crystal is cheap, but only helps if the CPU is rated for that speed.`,
      words: [['Clock', 'the steady tick that times every step'], ['Hertz (Hz)', 'ticks per second; kHz = thousand, MHz = million'], ['Quartz', 'a crystal that vibrates at an exact rate']],
      q: ['Your CPU is rated 2 MHz. You fit a 5 MHz crystal. What happens?', ['It runs at 5 MHz', 'It only uses up to its rated speed (or errors)', 'It stops completely'], 1, 'The game uses the lower of the two: clock = min(crystal, CPU rating). Past its rating a chip makes errors.'] },
    psu: { one: 'Turns electricity from the wall into the small, steady voltage the chips need.',
      like: 'A water pressure regulator: the city pipe is strong and uneven; the regulator gives your tap a calm, steady flow.', limit: 'Water flows; electricity does not leave the wire. The "pressure" is voltage and the "flow" is current.',
      real: 'Transformer lowers the voltage → diodes turn AC (back-and-forth) into DC (one way) → capacitors smooth the bumps → a regulator holds it steady.',
      steps: [['🔌', 'Wall power comes in (110-240 V, alternating current).'], ['📉', 'A transformer lowers it to a few volts.'], ['➡️', 'Diodes let current flow only one way (direct current).'], ['🧽', 'Capacitors and a regulator smooth it into a steady voltage for every chip.']],
      why: () => { const w = SE.boardPower(), cap = SE.psuWatts(); return `The board needs <b>${w.toFixed(1)} W</b> and your supply gives <b class="${w > cap ? 'r' : 'a'}">${cap} W</b>. ${w > cap ? '<b class="r">Too little power: chips glitch and reliability falls. Upgrade the supply.</b>' : 'Enough power. Steady voltage also means fewer faults, so customers trust your chips.'}`; },
      words: [['Voltage (V)', 'electrical "pressure"'], ['Watt (W)', 'how much power is used each second'], ['AC / DC', 'current that swings back and forth / flows one way'], ['Regulator', 'keeps the voltage steady']],
      q: ['What do the chips on the board need?', ['Wall power directly', 'A small, steady DC voltage', 'Alternating current'], 1, 'Chips need low, steady direct current. Wall AC would destroy them.'] },
    io: { one: 'The doors to the outside world: they read the keyboard and send results to the printer or display.',
      like: 'A shop counter: customers hand in orders and receive goods, without walking into the kitchen.', limit: 'A counter serves one customer at a time; I/O chips switch between keys and outputs thousands of times a second.',
      real: 'I/O = input/output. Shift-register chips turn the CPU\'s few wires into many: one bit at a time is shifted out to the printer or read in from the keys.',
      steps: [['⌨️', 'A key is pressed: the I/O chip notices which one.'], ['📨', 'It tells the CPU the key number.'], ['🧮', 'The CPU works out the answer.'], ['🖨️', 'The I/O chip sends the result out to the printer or display.']],
      why: () => `More I/O = more keys, more display digits, more features. You have <b class="c">${B().io}</b> I/O chip${B().io > 1 ? 's' : ''}. Calculator makers pay more for a chipset that drives bigger keyboards and displays.`,
      words: [['I/O', 'input / output'], ['Port', 'a group of wires to the outside'], ['Shift register', 'passes bits along one at a time, like a bucket chain']],
      q: ['Which part reads the keyboard?', ['ROM', 'I/O chip', 'Clock'], 1, 'The I/O chips connect the CPU to keys, printers and displays.'] },
    drivers: { one: 'Muscle for the small chips: tiny chip signals cannot move a printer hammer or light a lamp, so these transistors boost them.',
      like: 'A light switch controlling a big motor through a relay: a small push controls a big force.', limit: 'A relay clicks mechanically; these transistors switch silently and thousands of times faster.',
      real: 'Discrete (separate) transistors act as amplifiers: a small current into the base lets a much bigger current flow through to the printer or display.',
      steps: [['🔈', 'An I/O chip sends a weak signal.'], ['💪', 'The driver transistor uses it to switch a strong current.'], ['🖨️', 'The strong current moves a printer hammer or lights a digit.']],
      why: () => 'Without drivers your chipset could not run a printer or a display, and calculator makers would not buy it. They are cheap parts that make the product usable.',
      words: [['Transistor', 'an electric switch / amplifier'], ['Amplify', 'make a weak signal control a strong one'], ['Discrete', 'a separate part, not inside a chip']],
      q: ['Why are drivers needed?', ['To store the program', 'Chip signals are too weak for printers and lamps', 'To keep time'], 1, 'A chip\'s output is tiny; drivers boost it to move real hardware.'] },
    bus: { one: 'The roads between the chips: groups of thin copper lines that carry numbers, addresses and control signals.',
      like: 'A multi-lane road: each lane carries one bit, side by side.', limit: 'Cars take turns at junctions; on a bus only ONE chip may "talk" at a time, the others listen.',
      real: 'A bus is a set of parallel wires. A 4-bit data bus has 4 lines, so it moves 4 bits at once. Wider buses move more data per tick.',
      steps: [['📍', 'The CPU puts an address on the bus: "chip 2, cell 7".'], ['🙋', 'Only the matching chip answers.'], ['🚚', 'The data travels along the lines to wherever it is needed.']],
      why: () => `A wider bus (your CPU is <b class="c">${SE.S.cpu.bits}-bit</b>) moves more data each tick, which raises your score. Going from 4-bit to 8-bit was one of the biggest jumps in history.`,
      words: [['Bus', 'shared wires between chips'], ['Data bus', 'carries the numbers'], ['Address bus', 'says where the number goes'], ['Width', 'how many lines = bits at once']],
      q: ['A bus is 8 bits wide. How many bits can it carry in one tick?', ['1', '4', '8'], 2, 'Each line carries one bit, so 8 lines carry 8 bits at once.'] },
    edge: { one: 'The plug: the gold "fingers" at the bottom slide into the machine and carry power in and signals out.',
      like: 'The plug on a toaster cord, but with many pins, each with its own job.', limit: 'A toaster plug has 2-3 pins; an edge connector has dozens, and gold plating so they never corrode.',
      real: 'Gold-plated copper pads at the board edge touch spring contacts in the socket. Each pad is one wire: power, ground, keys, printer lines.',
      steps: [['🔌', 'The board is pushed into the machine\'s socket.'], ['⚡', 'Power arrives through some fingers.'], ['↔️', 'Keyboard and printer signals travel through the others.']],
      why: () => 'A standard, reliable connector makes your board easy for calculator makers to fit, which saves them money and makes your chipset easier to sell.',
      words: [['Edge connector', 'pads at the board edge that plug into a socket'], ['Ground', 'the 0 V return path for current'], ['Gold plating', 'stops rust so contacts stay good for years']],
      q: ['Why are the fingers gold-plated?', ['To look expensive', 'Gold does not corrode, so contact stays good', 'Gold stores data'], 1, 'Gold resists corrosion, so the connection stays reliable for years.'] },
    caps: { one: 'Tiny energy reservoirs next to the chips: they give quick bursts of current and smooth out electrical noise.',
      like: 'A small water tank next to a tap: when you suddenly open the tap, the tank supplies the first rush.', limit: 'A tank stores a lot for a long time; these store a tiny charge for millionths of a second, but refill instantly.',
      real: 'A capacitor is two metal plates separated by an insulator. It stores charge and releases it when the voltage dips as transistors switch.',
      steps: [['🔋', 'The capacitor fills up with charge from the supply.'], ['⚡', 'Transistors switch and suddenly need current.'], ['🌊', 'The capacitor supplies it at once, so the voltage does not dip.']],
      why: () => 'Without them, every tick would cause tiny voltage dips and random errors. Good decoupling = fewer faults = higher reliability, which customers pay for.',
      words: [['Capacitor', 'stores a small electric charge'], ['Decoupling', 'smoothing the supply right next to each chip'], ['Noise', 'small unwanted voltage wiggles']],
      q: ['What happens to the voltage when many transistors switch at once, without capacitors?', ['It dips, which can cause errors', 'Nothing', 'It doubles'], 0, 'The sudden demand makes the voltage dip; capacitors fill the gap.'] }
  };
  U.pgAns = U.pgAns || {};
  U.partGuide = function (id) {
    const g = G[id]; if (!g) return '';
    const a = U.pgAns[id];
    return `<div class="sec pg"><div class="pg-one">💡 ${esc(g.one)}</div>
      <div class="pg-like"><b>🧩 Think of it like…</b> ${esc(g.like)}<small><b>Where that breaks:</b> ${esc(g.limit)}</small><small><b class="c">The real idea:</b> ${esc(g.real)}</small></div></div>
      <div class="sec"><h4>▶ What it does, step by step</h4><ol class="pg-steps">${g.steps.map(s => `<li><span>${s[0]}</span>${esc(s[1])}</li>`).join('')}</ol></div>
      <div class="sec"><h4>💼 Why it matters for your company <span class="tag est">LIVE</span></h4><div class="pg-why">${g.why()}</div></div>
      <div class="sec"><h4>📖 Words to know</h4><table class="kv">${g.words.map(w => `<tr><td><b>${esc(w[0])}</b></td><td>${esc(w[1])}</td></tr>`).join('')}</table></div>
      <div class="sec pg-q"><h4>🧠 Quick check</h4><p>${esc(g.q[0])}</p><div class="row-btns">${g.q[1].map((o, i) => `<button class="btn sm ${a == null ? '' : i === g.q[2] ? 'acid' : i === a ? 'red' : ''}" data-act="pgAns" data-id="${id}" data-i="${i}" ${a == null ? '' : 'disabled'}>${esc(o)}</button>`).join('')}</div>
        ${a == null ? '<p class="muted" style="font-size:11.5px;margin:6px 0 0">Pick an answer to see why.</p>' : `<p class="${a === g.q[2] ? 'g' : 'r'}" style="margin:6px 0 0">${a === g.q[2] ? '✔ Right. ' : '✘ Not quite. '}${esc(g.q[3])}</p>`}</div>`;
  };
  document.addEventListener('toggle', (e) => { if (e.target && e.target.classList && e.target.classList.contains('eng')) U.engOpen = e.target.open; }, true);
  Object.assign(U.ACT, { pgAns: (el) => { if (U.pgAns[el.dataset.id] == null) U.pgAns[el.dataset.id] = +el.dataset.i; U.side(); } });
  const css = document.createElement('style'); css.textContent = `
    .pg-one { font-size: 15px; line-height: 1.45; color: #fff; margin-bottom: 8px; }
    .pg-like { border: 1px solid rgba(182,255,0,.35); border-radius: 10px; padding: 8px 10px; background: #070b05; font-size: 13.5px; line-height: 1.45; }
    .pg-like small { display: block; margin-top: 6px; font-size: 12.5px; color: #c9d4df; }
    .pg-steps { margin: 0; padding: 0; list-style: none; counter-reset: s; }
    .pg-steps li { display: flex; gap: 8px; align-items: flex-start; margin: 6px 0; font-size: 13.5px; line-height: 1.4; }
    .pg-steps li span { flex: 0 0 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: #0b1620; border: 1px solid rgba(0,229,255,.45); font-size: 13px; }
    .pg-why { font-size: 13.5px; line-height: 1.5; }
    .pg-q { border: 1px dashed rgba(255,201,64,.55); border-radius: 10px; }
    details.eng > summary { cursor: pointer; color: var(--cyan); font: 700 12px var(--f-head); letter-spacing: .08em; padding: 8px 0; }`;
  document.head.appendChild(css);
})();
