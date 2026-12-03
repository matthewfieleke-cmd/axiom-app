import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACT1_END,
  ACT2_END,
  ACT3_END,
  FLIGHT_DURATION_MS,
  LAND_HANDOFF_T,
  ROUTE_SWAP_T,
  VORTEX_MOTES,
  VORTEX_RIBBONS,
  projectMascotTern,
  sampleFlightFrame,
  type RectBox,
} from './birdFlightMath';

const VIEWPORT = { width: 430, height: 932 };
const FROM_PERCH: RectBox = { left: 195, top: 10, width: 40, height: 40 };
const TARGET_CARD: RectBox = { left: 220, top: 520, width: 190, height: 180 };
const TO_PERCH: RectBox = { left: 374, top: 12, width: 40, height: 40 };

test('flight timeline duration is 2.85s and act order is monotonic', () => {
  assert.equal(FLIGHT_DURATION_MS, 2850);
  assert.ok(ACT1_END > 0 && ACT1_END < ACT2_END);
  assert.ok(ACT2_END < ROUTE_SWAP_T && ROUTE_SWAP_T < ACT3_END);
  assert.ok(ACT3_END < LAND_HANDOFF_T && LAND_HANDOFF_T < 1);
});

test('all act boundaries are continuous with zero position, scale, or orientation jumps', () => {
  const eps = 1e-4;
  for (const boundary of [ACT1_END, ACT2_END, ACT3_END]) {
    const before = sampleFlightFrame(
      boundary - eps,
      VIEWPORT,
      FROM_PERCH,
      TARGET_CARD,
      TO_PERCH
    );
    const after = sampleFlightFrame(
      boundary + eps,
      VIEWPORT,
      FROM_PERCH,
      TARGET_CARD,
      TO_PERCH
    );

    assert.ok(
      Math.hypot(after.birdPos.x - before.birdPos.x, after.birdPos.y - before.birdPos.y) < 3,
      `position continuous across boundary ${boundary}`
    );
    assert.ok(
      Math.abs(after.birdScale - before.birdScale) < 1.5,
      `scale continuous across boundary ${boundary}`
    );
    assert.ok(
      Math.abs(after.pose.yaw - before.pose.yaw) < 0.03,
      `yaw continuous across boundary ${boundary}`
    );
    assert.ok(
      Math.abs(after.pose.pitch - before.pose.pitch) < 0.03,
      `pitch continuous across boundary ${boundary}`
    );
    assert.ok(
      Math.abs(after.pose.roll - before.pose.roll) < 0.03,
      `roll continuous across boundary ${boundary}`
    );
    assert.ok(
      Math.abs(after.pose.flapAngle - before.pose.flapAngle) < 0.03,
      `wing flap continuous across boundary ${boundary}`
    );
  }
});

test('Act 1 starts at source perch and dives cleanly into the tapped card', () => {
  const f0 = sampleFlightFrame(0, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(f0.phase, 'departing');
  assert.equal(f0.vortexAlpha, 0);
  assert.equal(f0.sourcePerchEmpty, true);
  assert.equal(f0.shouldCommitRoute, false);
  assert.ok(Math.abs(f0.birdPos.x - (FROM_PERCH.left + FROM_PERCH.width / 2)) < 0.5);
  assert.ok(Math.abs(f0.birdPos.y - (FROM_PERCH.top + FROM_PERCH.height / 2)) < 0.5);

  const fDive = sampleFlightFrame(ACT1_END - 0.0001, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(fDive.phase, 'departing');
  assert.ok(Math.abs(fDive.birdPos.x - (TARGET_CARD.left + TARGET_CARD.width / 2)) < 2);
  assert.ok(Math.abs(fDive.birdPos.y - (TARGET_CARD.top + TARGET_CARD.height / 2)) < 2);
  assert.ok(fDive.pose.pitch < -0.5, 'tern pitches nose-down into tapped card');
});

test('Act 3 renders opaque vortex with slipstreams when route swaps in chase POV', () => {
  const fSwap = sampleFlightFrame(ROUTE_SWAP_T, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fSwap.phase, 'tunnel');
  assert.equal(fSwap.vortexAlpha, 1);
  assert.ok(fSwap.slipstreamAlpha > 0.5);
  assert.equal(fSwap.shouldCommitRoute, true);
  assert.equal(fSwap.destPerchEmpty, true);
  assert.ok(Math.abs(fSwap.birdPos.x - VIEWPORT.width / 2) < 60);
  assert.ok(Math.abs(fSwap.birdPos.y - VIEWPORT.height * 0.52) < 40);
  assert.equal(fSwap.shadowAlpha, 0);
});

test('Act 4 glides into destination top-right perch and hands off cleanly at landing', () => {
  const fMidArrive = sampleFlightFrame(0.85, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fMidArrive.phase, 'arriving');
  assert.ok(fMidArrive.vortexAlpha < 0.2, 'vortex dissolves to reveal destination screen');
  assert.ok(fMidArrive.pose.tailSpread > 0.1, 'tail fans softly during braking flare');
  assert.equal(fMidArrive.destPerchEmpty, true);

  const fLand = sampleFlightFrame(1, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fLand.phase, 'arriving');
  assert.equal(fLand.vortexAlpha, 0);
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
      assert.ok(part.points.length >= 4, `${part.id} has smooth closed contour`);
      for (const pt of part.points) {
        assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
      }
      if (j > 0) {
        assert.ok(
          parts[j - 1].depth >= part.depth,
          'painter sort orders farthest mascot parts first'
        );
      }
    }
  }
});

test('vortex ribbon and mote catalogs use Odyssey signature palette and remain finite', () => {
  assert.equal(VORTEX_RIBBONS.length, 22);
  assert.equal(VORTEX_MOTES.length, 56);
  for (const r of VORTEX_RIBBONS) {
    assert.ok(r.angularWidth > 0 && r.twist > 0);
    assert.match(r.color, /^#[0-9A-Fa-f]{6}$/);
    assert.match(r.innerColor, /^#[0-9A-Fa-f]{6}$/);
  }
  for (const m of VORTEX_MOTES) {
    assert.ok(m.radius > 0 && m.speed > 0);
    assert.match(m.color, /^#[0-9A-Fa-f]{6}$/);
  }
});
