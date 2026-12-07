// Stick figures and an Abidjan street, drawn as SVG strings, for the
// micro-trottoir videos. Coordinates are those of the 1080 × 1920 frame.
;(() => {
  const INK = "#17241e"
  const ORANGE = "#e0680a"
  const GREEN = "#0b7a4b"

  const pt = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`
  const limb = (x1, y1, x2, y2, width = 13) =>
    `<path d="M${pt(x1, y1)} L${pt(x2, y2)}" stroke="${INK}" stroke-width="${width}" stroke-linecap="round"/>`
  /** Two segments, bent at the middle (knee or elbow). */
  const bent = (x, y, angle, bend, length, facing) => {
    const half = length / 2
    const ex = x + Math.sin(angle) * half * facing
    const ey = y + Math.cos(angle) * half
    const a2 = angle + bend
    return {
      ex,
      ey,
      hx: ex + Math.sin(a2) * half * facing,
      hy: ey + Math.cos(a2) * half,
    }
  }

  /**
   * A stick figure standing at (x, ground).
   * look: reporter | young | woman | elder; facing: 1 right, -1 left;
   * walk: phase of the legs (0 = still); talk: 0–1 mouth;
   * arms: [back, front] angles from straight down, in radians;
   * mood: idle | happy | sad.
   */
  window.stickman = ({
    x,
    ground = 1560,
    look,
    facing = 1,
    walk = 0,
    talk = 0,
    arms = [0.25, 0.25],
    mood = "idle",
    bob = 0,
    scale = 1.35,
  }) => {
    const f = facing
    const hipY = ground - 205 - Math.abs(Math.sin(walk)) * 8 + bob
    const shoulderY = hipY - 175
    const headY = shoulderY - 70
    const parts = []
    // Legs, swinging when walking.
    const swing = Math.sin(walk) * 0.55
    for (const s of [swing, -swing]) {
      const k = bent(x, hipY, s, walk ? Math.max(0, -s) * 0.6 : 0, 210, f)
      parts.push(limb(x, hipY, k.ex, k.ey), limb(k.ex, k.ey, k.hx, k.hy))
    }
    // The woman's wrapped skirt (pagne), the flag's colors.
    if (look === "woman")
      parts.push(
        `<path d="M${pt(x - 34, hipY - 18)} L${pt(x + 34, hipY - 18)} L${pt(x + 62, hipY + 120)} L${pt(x - 62, hipY + 120)} Z" fill="${ORANGE}"/>`,
        `<path d="M${pt(x - 50, hipY + 70)} L${pt(x + 50, hipY + 70)}" stroke="#fff" stroke-width="10"/>`,
        `<path d="M${pt(x - 57, hipY + 96)} L${pt(x + 57, hipY + 96)}" stroke="${GREEN}" stroke-width="10"/>`
      )
    // Body.
    parts.push(limb(x, hipY, x, shoulderY + 8))
    // Arms: [0] behind, [1] in front (holds the mic or the cane).
    const hands = arms.map((angle) => {
      const k = bent(
        x,
        shoulderY + 10,
        angle,
        angle > 1.2 ? -0.5 : 0.25,
        175,
        f
      )
      parts.push(
        limb(x, shoulderY + 10, k.ex, k.ey),
        limb(k.ex, k.ey, k.hx, k.hy)
      )
      return k
    })
    const hand = hands[1]
    if (look === "reporter")
      parts.push(
        `<path d="M${pt(hand.hx, hand.hy)} L${pt(hand.hx + 26 * f, hand.hy - 36)}" stroke="#333" stroke-width="12" stroke-linecap="round"/>`,
        `<circle cx="${hand.hx + 32 * f}" cy="${hand.hy - 46}" r="19" fill="#2b2b2b"/>`,
        `<rect x="${hand.hx + 4 * f - 15}" y="${hand.hy - 14}" width="30" height="20" rx="4" fill="${ORANGE}"/>`
      )
    if (look === "elder")
      parts.push(
        `<path d="M${pt(hands[0].hx, hands[0].hy)} L${pt(hands[0].hx - 6 * f, ground)}" stroke="#7a4b24" stroke-width="10" stroke-linecap="round"/>`
      )
    // Head.
    parts.push(
      `<circle cx="${x}" cy="${headY}" r="58" fill="#fff" stroke="${INK}" stroke-width="12"/>`
    )
    // Face, turned the way the figure looks.
    const fx = x + 16 * f
    const eyeY = headY - 10
    if (mood === "happy")
      parts.push(
        ...[-17, 17].map(
          (dx) =>
            `<path d="M${pt(fx + dx - 8, eyeY + 3)} Q${pt(fx + dx, eyeY - 8)} ${pt(fx + dx + 8, eyeY + 3)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
        )
      )
    else
      parts.push(
        ...[-17, 17].map(
          (dx) =>
            `<circle cx="${fx + dx}" cy="${eyeY}" r="${mood === "sad" ? 5 : 6.5}" fill="${INK}"/>`
        )
      )
    if (mood === "sad")
      parts.push(
        `<path d="M${pt(fx - 30, eyeY - 22)} L${pt(fx - 10, eyeY - 16)} M${pt(fx + 30, eyeY - 22)} L${pt(fx + 10, eyeY - 16)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
      )
    const mouthY = headY + 24
    if (talk > 0.05)
      parts.push(
        `<ellipse cx="${fx}" cy="${mouthY}" rx="12" ry="${3 + talk * 11}" fill="${INK}"/>`
      )
    else if (mood === "sad")
      parts.push(
        `<path d="M${pt(fx - 13, mouthY + 6)} Q${pt(fx, mouthY - 6)} ${pt(fx + 13, mouthY + 6)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
      )
    else
      parts.push(
        `<path d="M${pt(fx - 14, mouthY - 3)} Q${pt(fx, mouthY + (mood === "happy" ? 16 : 9))} ${pt(fx + 14, mouthY - 3)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
      )
    // What tells them apart.
    if (look === "reporter")
      parts.push(
        `<path d="M${pt(x - 60, headY - 22)} Q${pt(x, headY - 92)} ${pt(x + 60, headY - 22)} Z" fill="${ORANGE}"/>`,
        `<path d="M${pt(x + 20 * f, headY - 26)} L${pt(x + 92 * f, headY - 18)}" stroke="${ORANGE}" stroke-width="14" stroke-linecap="round"/>`
      )
    if (look === "young")
      parts.push(
        `<path d="M${pt(x - 60, headY - 22)} Q${pt(x, headY - 92)} ${pt(x + 60, headY - 22)} Z" fill="${GREEN}"/>`,
        `<path d="M${pt(x - 20 * f, headY - 26)} L${pt(x - 88 * f, headY - 14)}" stroke="${GREEN}" stroke-width="14" stroke-linecap="round"/>`
      )
    if (look === "woman")
      parts.push(
        `<path d="M${pt(x - 62, headY - 18)} C${pt(x - 70, headY - 110)} ${pt(x + 70, headY - 110)} ${pt(x + 62, headY - 18)} Q${pt(x, headY - 40)} ${pt(x - 62, headY - 18)} Z" fill="${GREEN}"/>`,
        `<circle cx="${x - 20}" cy="${headY - 66}" r="7" fill="#fff"/><circle cx="${x + 14}" cy="${headY - 74}" r="7" fill="${ORANGE}"/><circle cx="${x + 40}" cy="${headY - 56}" r="6" fill="#fff"/>`
      )
    if (look === "elder")
      parts.push(
        `<path d="M${pt(x - 48, headY - 34)} L${pt(x + 48, headY - 34)} L${pt(x + 36, headY - 82)} L${pt(x - 36, headY - 82)} Z" fill="#7a4b24"/>`,
        `<path d="M${pt(x - 78, headY - 32)} L${pt(x + 78, headY - 32)}" stroke="#7a4b24" stroke-width="10" stroke-linecap="round"/>`,
        `<circle cx="${fx - 17}" cy="${eyeY}" r="14" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="${fx + 17}" cy="${eyeY}" r="14" fill="none" stroke="${INK}" stroke-width="4"/>`,
        `<path d="M${pt(fx - 30, mouthY + 14)} Q${pt(fx, mouthY + 50)} ${pt(fx + 30, mouthY + 14)}" fill="#eee" stroke="#bbb" stroke-width="3"/>`
      )
    return `<g transform="translate(${x} ${ground}) scale(${scale}) translate(${-x} ${-ground})">${parts.join("")}</g>`
  }

  /** A sunny Abidjan street: sky, buildings, a maquis, a palm tree, the road. */
  window.street = () => {
    const buildings = [
      [0, 620, 190, "#e9d8c4"],
      [170, 520, 160, "#d6c2a8"],
      [320, 690, 210, "#f1e3cf"],
      [520, 560, 150, "#cdb79a"],
      [660, 650, 230, "#ead9c3"],
      [880, 500, 200, "#d9c6ad"],
    ]
    const windows = buildings
      .map(([x, top, w]) => {
        const rows = []
        for (let y = top + 40; y < 1300; y += 90)
          for (let wx = x + 25; wx < x + w - 40; wx += 55)
            rows.push(
              `<rect x="${wx}" y="${y}" width="30" height="44" rx="4" fill="#a9c4d6" opacity=".8"/>`
            )
        return rows.join("")
      })
      .join("")
    return `<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc8e8"/><stop offset="1" stop-color="#f6e7cf"/></linearGradient></defs>
      <rect width="1080" height="1920" fill="url(#sky)"/>
      <circle cx="880" cy="380" r="70" fill="#ffd36b" opacity=".9"/>
      ${buildings.map(([x, top, w, color]) => `<rect x="${x}" y="${top}" width="${w}" height="${1400 - top}" fill="${color}"/>`).join("")}
      ${windows}
      <rect x="390" y="900" width="300" height="500" fill="#c96a2b"/>
      <rect x="370" y="840" width="340" height="70" rx="10" fill="${GREEN}"/>
      <text x="540" y="890" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="44" fill="#fff">MAQUIS</text>
      <rect x="490" y="1130" width="100" height="270" fill="#7a3d18"/>
      <path d="M960 1400 C955 1200 950 1060 975 930" stroke="#7a4b24" stroke-width="22" fill="none" stroke-linecap="round"/>
      ${[-1.1, -0.5, 0.1, 0.7, 1.3].map((a) => `<path d="M975 930 q${Math.round(Math.sin(a) * 120)} ${Math.round(-Math.cos(a) * 60)} ${Math.round(Math.sin(a) * 210)} ${Math.round(70 - Math.cos(a) * 40)}" stroke="#2e8b57" stroke-width="26" fill="none" stroke-linecap="round"/>`).join("")}
      <rect y="1400" width="1080" height="200" fill="#cfc6b8"/>
      <rect y="1590" width="1080" height="330" fill="#5b5f62"/>
      ${[40, 300, 560, 820].map((x) => `<rect x="${x}" y="1740" width="160" height="18" rx="9" fill="#e9e3d6"/>`).join("")}
    </svg>`
  }
})()
