import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACT1_END,
  ACT2_END,
  ACT3_END,
  ACT4_END,
  FLIGHT_DURATION_MS,
  LAND_HANDOFF_T,
  ROUTE_SWAP_T,
  VORTEX_MOTES,
  VORTEX_RIBBONS,
  VORTEX_STREAKS,
  projectMascotTern,
  sampleFlightFrame,
  type RectBox,
} from './birdFlightMath';

const VIEWPORT = { width: 430, height: 932 };
const FROM_PERCH: RectBox = { left: 195, top: 10, width: 40, height: 40 };
const TARGET_CARD: RectBox = { left: 220, top: 520, width: 190, height: 180 };
const TO_PERCH: RectBox = { left: 374, top: 12, width: 40, height: 40 };

test('flight timeline is prolonged to 5.4s and 5-phase boundaries are strictly monotonic', () => {
  assert.equal(FLIGHT_DURATION_MS, 5400);
  assert.ok(ACT1_END > 0 && ACT1_END < ACT2_END);
  assert.ok(ACT2_END < ROUTE_SWAP_T && ROUTE_SWAP_T < ACT3_END);
  assert.ok(ACT3_END < ACT4_END && ACT4_END < LAND_HANDOFF_T);
  assert.ok(LAND_HANDOFF_T < 1);
  // Prolonged emergence phase spans at least 1.0 second
  assert.ok((ACT4_END - ACT3_END) * FLIGHT_DURATION_MS >= 1000);
});

test('Phase 1 -> 2 boundary is continuous with zero bird position, scale, or wing jumps', () => {
  const eps = 1e-4;
  const before = sampleFlightFrame(ACT1_END - eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  const after = sampleFlightFrame(ACT1_END + eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);

  assert.ok(
    Math.hypot(after.birdPos.x - before.birdPos.x, after.birdPos.y - before.birdPos.y) < 2,
    'bird position continuous across Phase 1 -> 2'
  );
  assert.ok(
    Math.abs(after.birdScale - before.birdScale) < 2,
    'bird scale continuous across Phase 1 -> 2'
  );
  assert.ok(
    Math.abs(after.pose.yaw - before.pose.yaw) < 0.03 &&
      Math.abs(after.pose.pitch - before.pose.pitch) < 0.03 &&
      Math.abs(after.pose.roll - before.pose.roll) < 0.03 &&
      Math.abs(after.pose.flapAngle - before.pose.flapAngle) < 0.03,
    'pose & wingbeat continuous across Phase 1 -> 2'
  );
});

test('vortex, sunlit mist, banking, and peripheral shoulder wings evolve continuously across boundaries', () => {
  const eps = 1e-4;
  for (const boundary of [ACT1_END, ACT2_END, ACT3_END, ACT4_END]) {
    const before = sampleFlightFrame(boundary - eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    const after = sampleFlightFrame(boundary + eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);

    assert.ok(Math.abs(after.vortexAlpha - before.vortexAlpha) < 0.02);
    assert.ok(Math.abs(after.sunlitMistAlpha - before.sunlitMistAlpha) < 0.02);
    assert.ok(Math.abs(after.vortexBankRad - before.vortexBankRad) < 0.02);
    assert.ok(Math.abs(after.fpWings.alpha - before.fpWings.alpha) < 0.02);
    assert.ok(
      Math.hypot(
        after.vanishingPoint.x - before.vanishingPoint.x,
        after.vanishingPoint.y - before.vanishingPoint.y
      ) < 2
    );
  }
});

test('Phase 2 uses subtle card zoom (<= 1.25x), quick fade, and clip-free soft portal bloom', () => {
  const f0 = sampleFlightFrame(0, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(f0.phase, 'departing');
  assert.equal(f0.vortexAlpha, 0);
  assert.equal(f0.stage.mode, 'depart');
  assert.equal(f0.stage.scale, 1);

  let maxDepartScale = 1;
  for (let t = 0; t <= 1; t += 0.005) {
    const f = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
    assert.equal(f.portalClipActive, false, `clip-free portal bloom at t=${t.toFixed(3)}`);
    if (f.stage.mode === 'depart') {
      maxDepartScale = Math.max(maxDepartScale, f.stage.scale);
    }
  }
  assert.ok(
    maxDepartScale > 1.15 && maxDepartScale <= 1.25,
    `subtle short card zoom stays in 1.15x..1.25x (got ${maxDepartScale.toFixed(3)}x)`
  );

  // Soft glowing portal core blooms from tapped card center during Phase 2
  const fBloomMid = sampleFlightFrame(0.21, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(fBloomMid.phase, 'portal');
  assert.ok(fBloomMid.vortexLayers.bloomScale > 0.3 && fBloomMid.vortexLayers.bloomScale < 0.85);
  assert.ok(fBloomMid.vortexLayers.bloomHaloAlpha > 0.85);

  // Gentle card fade finishes cleanly BEFORE route swap & warp aperture opening
  const fCardGone = sampleFlightFrame(0.28, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(fCardGone.stage.mode, 'hidden', 'surrounding cards gone cleanly by t=0.28');
  assert.equal(fCardGone.vortexAlpha, 1, 'pre-baked GPU tunnel wall 100% opaque by t=0.28');
  assert.ok(
    fCardGone.vortexLayers.bloomHaloAlpha > 0.95,
    'luminous portal core seals the hollow center pinhole ahead of route swap'
  );

  // Silent route swap happens behind the opaque portal core at ROUTE_SWAP_T = 0.31
  const fSwap = sampleFlightFrame(ROUTE_SWAP_T, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fSwap.phase, 'tunnel');
  assert.equal(fSwap.vortexAlpha, 1);
  assert.equal(fSwap.stage.mode, 'hidden');
  assert.ok(fSwap.vortexLayers.bloomHaloAlpha > 0.95, 'portal core completely shields route swap');
  assert.equal(fSwap.birdOpacity, 0, '3D diving bird dissolved before route swap');
  assert.equal(fSwap.shouldCommitRoute, true);
  assert.equal(fSwap.destPerchEmpty, true);

  // Right after swap (t=0.35), central glow parts while miniature destination cards appear at
  // the end of the hollow tunnel and shoulder wings begin gliding smoothly up from below
  const fWingEntryStart = sampleFlightFrame(0.35, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fWingEntryStart.stage.mode, 'emerge', 'destination cards now visible at tunnel end');
  assert.ok(
    fWingEntryStart.stage.scale >= 0.14 && fWingEntryStart.stage.scale < 0.2,
    `miniature cards start near 0.14x (got ${fWingEntryStart.stage.scale.toFixed(3)}x)`
  );
  assert.equal(fWingEntryStart.birdOpacity, 0, '3D diving bird dissolved before wings enter');
  assert.ok(fWingEntryStart.fpWings.alpha > 0 && fWingEntryStart.fpWings.alpha < 0.2);
  assert.ok(fWingEntryStart.fpWings.pullForward > 0.85, 'shoulder wings glide smoothly up from below');
});

test('Phase 3 warps forward toward gleaming destination cards through 3 hollow GPU sleeves & ±22 deg banking', () => {
  const fMid = sampleFlightFrame(0.50, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fMid.phase, 'tunnel');
  assert.equal(fMid.vortexAlpha, 1);
  assert.equal(fMid.stage.mode, 'emerge', 'destination cards continuously warp closer during tunnel flight');
  assert.ok(fMid.stage.opacity > 0.99, 'destination cards fully illuminated at the end of the tunnel');
  assert.equal(fMid.vortexLayers.bloomHaloAlpha, 0, 'central glow has parted to reveal destination cards');
  assert.equal(fMid.fpWings.pullForward, 0, 'shoulder wings fully risen in mid-tunnel');
  assert.ok(fMid.fpWings.alpha > 0.95);
  assert.ok(fMid.speedStreakAlpha > 0.85);
  assert.equal(fMid.vortexLayers.sleeves.length, 3);

  const sleeveAlphaSum = fMid.vortexLayers.sleeves.reduce((sum, s) => sum + s.alpha, 0);
  assert.ok(
    sleeveAlphaSum > 0.7,
    `3 staggered hollow warp sleeves maintain continuous forward tunnel rush (sum=${sleeveAlphaSum.toFixed(2)})`
  );
  for (const s of fMid.vortexLayers.sleeves) {
    assert.ok(Number.isFinite(s.scale) && s.scale > 0.15);
    assert.ok(Number.isFinite(s.rotateRad));
  }

  // Destination scale & hollow tunnel wall aperture expand monotonically together across warp approach
  let prevScale = 0;
  let prevWallScale = 0;
  let maxAbsBank = 0;
  for (let t = 0.34; t <= 0.76; t += 0.01) {
    const f = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    assert.ok(
      f.stage.scale >= prevScale - 1e-6,
      `destination scale grows monotonically at t=${t.toFixed(2)}`
    );
    assert.ok(
      f.vortexLayers.wallScale >= prevWallScale - 1e-6,
      `hollow tunnel aperture widens in lockstep at t=${t.toFixed(2)}`
    );
    prevScale = f.stage.scale;
    prevWallScale = f.vortexLayers.wallScale;
    maxAbsBank = Math.max(maxAbsBank, Math.abs(f.vortexBankRad));
  }
  assert.ok(
    prevWallScale > 5.0,
    `hollow tunnel wall sweeps wide past all 4 corners (got ${prevWallScale.toFixed(2)}x)`
  );
  // Fluid wide ~22 deg banking (~0.385 rad)
  assert.ok(
    maxAbsBank >= 0.32 && maxAbsBank <= 0.43,
    `fluid ~22 deg banking achieved (got ${((maxAbsBank * 180) / Math.PI).toFixed(1)} deg)`
  );
});

test('Phase 4 clears hollow tunnel walls & sunlit rim strictly BEFORE destination settles (zero flash!)', () => {
  const fEmergeMid = sampleFlightFrame(0.75, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fEmergeMid.phase, 'emerging');
  assert.equal(fEmergeMid.stage.mode, 'emerge');
  assert.ok(fEmergeMid.vortexAlpha < 0.2, 'outer tunnel wall nearly swept away by t=0.75');
  assert.ok(fEmergeMid.sunlitMistAlpha > 0.4, 'hollow sunlit rim atmosphere softens tunnel exit');
  assert.ok(fEmergeMid.stage.scale > 0.75 && fEmergeMid.stage.scale < 0.99);

  // Strictly zero tunnel wall AND zero sunlit rim for every single instant once stage settles!
  for (let t = 0.845; t <= 1.0; t += 0.005) {
    const f = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    assert.equal(f.stage.mode, 'settled');
    assert.equal(f.vortexAlpha, 0, `zero tunnel flash on settled screen at t=${t.toFixed(3)}`);
    assert.equal(f.sunlitMistAlpha, 0, `zero rim residue on settled screen at t=${t.toFixed(3)}`);
  }

  // Zero 4-wing overlap between outward shoulder wings and 3D landing bird across entire flight
  for (let i = 0; i <= 100; i++) {
    const f = sampleFlightFrame(i / 100, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    assert.ok(
      !(f.fpWings.alpha > 0.2 && f.birdOpacity > 0.2),
      `no simultaneous shoulder + 3D wings at t=${(i / 100).toFixed(2)}`
    );
  }

  const fRelease = sampleFlightFrame(0.88, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fRelease.phase, 'arriving');
  assert.ok(fRelease.birdOpacity > 0.8);
  assert.equal(fRelease.fpWings.alpha, 0);

  const fLand = sampleFlightFrame(1, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fLand.stage.mode, 'settled');
  assert.equal(fLand.destPerchEmpty, false);
  assert.equal(fLand.birdOpacity, 0);
  assert.ok(Math.abs(fLand.birdPos.x - (TO_PERCH.left + TO_PERCH.width / 2)) < 0.5);
  assert.ok(Math.abs(fLand.birdPos.y - (TO_PERCH.top + TO_PERCH.height / 2)) < 0.5);
});

test('smooth curved app-icon Arctic tern projects all 7 anatomical parts with painter depth ordering', () => {
  const expectedIds = new Set([
    'tailNavy',
    'bodyCream',
    'bellyRim',
    'leftWingTeal',
    'rightWingNavy',
    'dorsalNavy',
    'beakTerracotta',
  ]);

  for (let i = 0; i <= 25; i++) {
    const t = i / 25;
    const frame = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    const { parts, leftWingTip, rightWingTip } = projectMascotTern(frame);
    assert.equal(parts.length, 7);
    assert.ok(Number.isFinite(leftWingTip.x) && Number.isFinite(leftWingTip.y));
    assert.ok(Number.isFinite(rightWingTip.x) && Number.isFinite(rightWingTip.y));

    const seen = new Set(parts.map((p) => p.id));
    for (const id of expectedIds) {
      assert.ok(seen.has(id as never), `missing mascot part ${id}`);
    }

    for (let j = 0; j < parts.length; j++) {
      const part = parts[j];
      assert.ok(Number.isFinite(part.depth));
      assert.ok(part.points.length >= 4);
      if (j > 0) {
        assert.ok(parts[j - 1].depth >= part.depth);
      }
    }
  }
});

test('vortex ribbon, mote, and speed-streak catalogs remain finite and palette-matched', () => {
  assert.equal(VORTEX_RIBBONS.length, 22);
  assert.equal(VORTEX_MOTES.length, 56);
  assert.equal(VORTEX_STREAKS.length, 28);
  for (const r of VORTEX_RIBBONS) {
    assert.ok(r.angularWidth > 0 && r.twist > 0);
    assert.match(r.color, /^#[0-9A-Fa-f]{6}$/);
  }
  for (const m of VORTEX_MOTES) {
    assert.ok(m.radius > 0 && m.speed > 0);
    assert.match(m.color, /^#[0-9A-Fa-f]{6}$/);
  }
  for (const s of VORTEX_STREAKS) {
    assert.ok(s.speed > 0 && s.lengthFactor > 0 && s.width > 0);
    assert.match(s.color, /^#[0-9A-Fa-f]{6}$/);
  }
});
