import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCosmicDepthThrust,
  applyCosmicLookDrag,
  computeClusterAnchorAlpha,
  computeGalaxyAnchorAlpha,
  computeGalaxyVantagePose,
  computeOffscreenClusterBeacons,
  computeStarMonolithBloom,
  createCosmicFlightCamera,
  createOdieCosmicWingState,
  engageStrandRideAutopilot,
  evaluateCosmicContext,
  getCosmicUniverseLayout,
  projectCosmicPointToScreen,
  stepCosmicFlightCamera,
  stepOdieCosmicWings,
  vec3Distance,
} from './cosmicUniverseMath';

test('360-degree 3D cosmic universe places all 8 clusters, 60 galaxies, and 424 lesson stars across varied 3D depths and elevations', () => {
  const layout = getCosmicUniverseLayout();
  assert.equal(layout.clusters.length, 8);
  assert.equal(layout.galaxies.length, 60);
  assert.equal(layout.stars.length, 424);
  assert.ok(layout.clusterStreams.length >= 20);
  assert.ok(layout.galaxyStreams.length >= 60);

  // Verify true 360° 3D distribution (both positive & negative X, Y, Z octants populated)
  const xs = layout.clusters.map((c) => c.position.x);
  const ys = layout.clusters.map((c) => c.position.y);
  const zs = layout.clusters.map((c) => c.position.z);
  assert.ok(Math.min(...xs) < -500 && Math.max(...xs) > 500);
  assert.ok(Math.min(...ys) < -300 && Math.max(...ys) > 300);
  assert.ok(Math.min(...zs) < -700 && Math.max(...zs) > 500);

  // Every single star card has an authentic cross-disciplinary bridge insight ready for its rear engraving
  for (const star of layout.stars) {
    assert.ok(star.bridgeIds.length >= 1, `Star ${star.id} should have at least 1 cross-disciplinary bridge`);
    assert.ok(star.primaryBridgeId !== null);
  }

  // Sibling stars inside every galaxy maintain clear non-overlapping 3D separation
  for (const gal of layout.galaxies) {
    for (let i = 0; i < gal.starIds.length; i++) {
      for (let j = i + 1; j < gal.starIds.length; j++) {
        const sA = layout.starById[gal.starIds[i]];
        const sB = layout.starById[gal.starIds[j]];
        const d = vec3Distance(sA.position, sB.position);
        assert.ok(d >= 18, `Stars ${sA.id} and ${sB.id} in ${gal.id} are too close (${d.toFixed(1)})`);
      }
    }
  }
});

test('continuous 3-scale LOD transitions smoothly with zero step discontinuities', () => {
  assert.equal(computeStarMonolithBloom(450), 0);
  const midBloom = computeStarMonolithBloom(320);
  assert.ok(midBloom > 0.15 && midBloom < 0.85);
  assert.equal(computeStarMonolithBloom(180), 1);

  // Monotonic bloom as camera flies closer from 390 -> 250 units
  let prev = 0;
  for (let dist = 390; dist >= 250; dist -= 10) {
    const curr = computeStarMonolithBloom(dist);
    assert.ok(curr >= prev, `Expected monotonic bloom at dist=${dist}: ${curr} >= ${prev}`);
    prev = curr;
  }

  // Cluster anchor parts when inside cluster (< 240), galaxy anchor yields when cards bloom (< 155)
  assert.equal(computeClusterAnchorAlpha(200), 0);
  assert.ok(computeClusterAnchorAlpha(900) > 0.9);
  assert.equal(computeGalaxyAnchorAlpha(130), 0);
  assert.ok(computeGalaxyAnchorAlpha(480) > 0.85);
});

test('6-DOF free-flight camera handles look drag, depth thrust, WASD flight, and strand-ride autopilot smoothly', () => {
  const layout = getCosmicUniverseLayout();
  const cam = createCosmicFlightCamera(layout);
  const startPos = { ...cam.pos };

  applyCosmicLookDrag(cam, 120, -60, 900, 0.016);
  applyCosmicDepthThrust(cam, 260, 600);
  const step1 = stepCosmicFlightCamera(cam, 0.032);
  assert.ok(step1.isMoving);
  assert.ok(vec3Distance(cam.pos, startPos) > 1);

  // Test riding a gossamer strand across disciplines into a cousin galaxy
  const sampleBridge = layout.graph.bridges[0];
  const ride = engageStrandRideAutopilot(
    cam,
    layout,
    sampleBridge,
    sampleBridge.sourceSubjectId,
    sampleBridge.sourceSubtopicId
  );
  assert.ok(ride !== null);
  assert.ok(cam.autopilot?.active);
  assert.equal(cam.autopilot?.kind, 'strand-ride');

  // Advance through the full flight duration and confirm smooth landing at the cousin galaxy
  for (let i = 0; i < 80; i++) {
    stepCosmicFlightCamera(cam, 0.035);
  }
  assert.equal(cam.autopilot, null);
  const ctx = evaluateCosmicContext(layout, cam);
  assert.equal(ctx.nearestGalaxy.id, ride!.destinationGalaxy.id);
  assert.equal(ctx.tier, 'galaxy');
});

test('3D perspective projection and off-screen 360-degree cluster beacons orient the explorer accurately', () => {
  const layout = getCosmicUniverseLayout();
  const physGalaxy = layout.galaxies.find((g) => g.subjectId === 'physics')!;
  const pose = computeGalaxyVantagePose(physGalaxy, 0, false);
  const cam = createCosmicFlightCamera(layout, { initialSubtopicId: physGalaxy.id });
  assert.ok(vec3Distance(cam.pos, pose.pos) < 1e-3);

  // Target galaxy projects dead-center in front of the camera
  const proj = projectCosmicPointToScreen(physGalaxy.position, cam, 1440, 900);
  assert.equal(proj.inFront, true);
  assert.ok(Math.abs(proj.sx - 720) < 2);
  assert.ok(Math.abs(proj.sy - 450) < 2);

  // Off-screen clusters behind/beside us produce perimeter glow beacons
  const beacons = computeOffscreenClusterBeacons(layout, cam, 1440, 900);
  assert.ok(beacons.length >= 4 && beacons.length <= 8);
  for (const b of beacons) {
    assert.ok(b.edgeX >= 20 && b.edgeX <= 1420);
    assert.ok(b.edgeY >= 40 && b.edgeY <= 860);
  }
});

test('Odie first-person peripheral wings spread & bank in cosmic flight and tuck cleanly when inspecting cards', () => {
  const wings = createOdieCosmicWingState();
  assert.equal(wings.alpha, 0);

  for (let i = 0; i < 20; i++) {
    stepOdieCosmicWings(wings, 0.032, {
      speed: 320,
      turnRate: 0.45,
      bankRoll: -0.16,
      isAutopilot: true,
      isStrandRide: true,
      isInspectingCard: false,
      reducedMotion: false,
    });
  }
  assert.ok(wings.alpha > 0.7, `Expected visible flight wings, got alpha=${wings.alpha}`);
  assert.ok(wings.slipstreamAlpha > 0.3);
  assert.ok(wings.bankRad < -0.05);

  // Stopping near a 3D star card tucks wings completely out of the viewport
  for (let i = 0; i < 35; i++) {
    stepOdieCosmicWings(wings, 0.032, {
      speed: 0,
      turnRate: 0,
      bankRoll: 0,
      isAutopilot: false,
      isStrandRide: false,
      isInspectingCard: true,
      reducedMotion: false,
    });
  }
  assert.ok(wings.alpha < 0.02, `Expected tucked wings at rest, got alpha=${wings.alpha}`);
});
