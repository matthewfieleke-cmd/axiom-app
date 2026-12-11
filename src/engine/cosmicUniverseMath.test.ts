import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCosmicDepthThrust,
  applyCosmicLookDrag,
  computeClusterAnchorAlpha,
  computeCosmicDepthProgress,
  computeGalaxyAnchorAlpha,
  computeGalaxyEntryProximity,
  computeGalaxyVantagePose,
  computeOffscreenClusterBeacons,
  computeReversiblePerspectivePoseAtDepth,
  computeSideBySideComparisonPose,
  computeStarMonolithBloom,
  computeTetheredCousinCardSlots,
  createCosmicFlightCamera,
  createOdieCosmicWingState,
  engageStrandRideAutopilot,
  evaluateCosmicContext,
  getCosmicUniverseLayout,
  projectCosmicPointToScreen,
  resolveFlightReticleHeading,
  stepCosmicFlightCamera,
  stepOdieCosmicWings,
  vec3Distance,
} from './cosmicUniverseMath';

test('Concave 3D cosmic universe frames 100% of all 8 clusters and 60 galaxies in the starting vista on desktop and mobile while spanning deep 3D space', () => {
  const layout = getCosmicUniverseLayout();
  assert.equal(layout.clusters.length, 8);
  assert.equal(layout.galaxies.length, 60);
  assert.equal(layout.stars.length, 424);
  assert.ok(layout.clusterStreams.length >= 20);
  assert.ok(layout.galaxyStreams.length >= 60);

  // Verify genuine 3D spatial depth across positive & negative X, Y, Z octants
  const xs = layout.clusters.map((c) => c.position.x);
  const ys = layout.clusters.map((c) => c.position.y);
  const zs = layout.clusters.map((c) => c.position.z);
  assert.ok(Math.min(...xs) < -500 && Math.max(...xs) > 500);
  assert.ok(Math.min(...ys) < -300 && Math.max(...ys) > 300);
  assert.ok(Math.min(...zs) < -700 && Math.max(...zs) > 500);

  // Desktop 1440x900 initial overview frames ALL 8 clusters and ALL 60 galaxies cleanly inside the screen!
  const desktopCam = createCosmicFlightCamera(layout, {
    isCompactViewport: false,
    viewportAspect: 1440 / 900,
  });
  for (const cl of layout.clusters) {
    const p = projectCosmicPointToScreen(cl.position, desktopCam, 1440, 900);
    assert.equal(p.inFront, true, `Cluster ${cl.subjectId} should be in front of camera`);
    assert.ok(
      p.sx >= 110 && p.sx <= 1330 && p.sy >= 80 && p.sy <= 820,
      `Cluster ${cl.subjectId} out of desktop bounds: (${p.sx.toFixed(1)}, ${p.sy.toFixed(1)})`
    );
  }
  for (const gal of layout.galaxies) {
    const p = projectCosmicPointToScreen(gal.position, desktopCam, 1440, 900);
    assert.equal(p.inFront, true);
    assert.ok(
      p.sx >= 40 && p.sx <= 1400 && p.sy >= 40 && p.sy <= 860,
      `Galaxy ${gal.id} out of desktop bounds: (${p.sx.toFixed(1)}, ${p.sy.toFixed(1)})`
    );
  }

  // Mobile 390x844 initial overview also frames ALL 8 clusters cleanly inside portrait screen!
  const mobileCam = createCosmicFlightCamera(layout, {
    isCompactViewport: true,
    viewportAspect: 390 / 844,
  });
  for (const cl of layout.clusters) {
    const p = projectCosmicPointToScreen(cl.position, mobileCam, 390, 844);
    assert.equal(p.inFront, true);
    assert.ok(
      p.sx >= 22 && p.sx <= 368 && p.sy >= 75 && p.sy <= 765,
      `Cluster ${cl.subjectId} out of mobile bounds: (${p.sx.toFixed(1)}, ${p.sy.toFixed(1)})`
    );
  }
});

test('60 galaxies exhibit varied 3D inclinations, morphologies, and Curved 3D Spatial Room lesson card arcs', () => {
  const layout = getCosmicUniverseLayout();
  const morphologies = new Set(layout.galaxies.map((g) => g.morphology));
  assert.equal(morphologies.size, 3);

  const inclinations = layout.galaxies.map((g) => g.inclination01);
  assert.ok(Math.min(...inclinations) < 0.35, 'Expected face-on spiral galaxies');
  assert.ok(Math.max(...inclinations) > 0.72, 'Expected dramatic edge-on dust-lane galaxies');

  for (const gal of layout.galaxies) {
    assert.equal(gal.goldenSequencePoints.length, gal.starIds.length);
    for (let i = 0; i < gal.starIds.length; i++) {
      for (let j = i + 1; j < gal.starIds.length; j++) {
        const sA = layout.starById[gal.starIds[i]];
        const sB = layout.starById[gal.starIds[j]];
        const d = vec3Distance(sA.position, sB.position);
        assert.ok(
          d >= 26,
          `Curved arc stars ${sA.id} and ${sB.id} in ${gal.id} are too close (${d.toFixed(1)})`
        );
      }
    }
  }
});

test('true galactic entry threshold delays 3D card bloom until halfway between outer spiral arms and golden core', () => {
  // Outside the galaxy's outer spiral arms (>= 305 units), cards remain 0% bloom (pure twinkling stars!)
  assert.equal(computeStarMonolithBloom(430), 0);
  assert.equal(computeStarMonolithBloom(320), 0);

  // Halfway between outer spiral arms and warm golden core (~266 units), cards blossom smoothly (~0.5)
  const midBloom = computeStarMonolithBloom(266);
  assert.ok(midBloom > 0.35 && midBloom < 0.65, `Expected halfway bloom ~0.5, got ${midBloom}`);

  // During active inward flight from outside, cards stay 0% through outer approach (0..0.66)
  assert.equal(
    computeStarMonolithBloom(220, { inwardFlightProgress01: 0.55 }),
    0
  );
  assert.ok(
    computeStarMonolithBloom(214, { inwardFlightProgress01: 0.82 }) > 0.35
  );
  assert.equal(
    computeStarMonolithBloom(214, {
      distToHomeGalaxy: 214,
      inwardFlightProgress01: 1,
    }),
    1
  );

  let prev = 0;
  for (let dist = 310; dist >= 210; dist -= 10) {
    const curr = computeStarMonolithBloom(dist);
    assert.ok(curr >= prev);
    prev = curr;
  }

  assert.equal(computeClusterAnchorAlpha(200), 0);
  assert.ok(computeClusterAnchorAlpha(2100) > 0.9);
  assert.equal(computeGalaxyAnchorAlpha(130), 0);
  // Subtle galaxy names remain readable at overview distance (~2200 units) and brighten to 1 when highlighted
  assert.ok(computeGalaxyAnchorAlpha(2200, false) >= 0.6);
  assert.equal(computeGalaxyAnchorAlpha(2200, true), 1);
});

test('reversible perspective depth trajectory smoothly zooms in (Universe -> Cluster -> Galaxy) and reverses straight out', () => {
  const layout = getCosmicUniverseLayout();
  const sampleGal = layout.galaxies.find((g) => g.subjectId === 'biology')!;

  const pose0 = computeReversiblePerspectivePoseAtDepth(
    layout,
    0,
    sampleGal.subjectId,
    sampleGal.id,
    0,
    1.6,
    false
  );
  const poseMid = computeReversiblePerspectivePoseAtDepth(
    layout,
    0.5,
    sampleGal.subjectId,
    sampleGal.id,
    0,
    1.6,
    false
  );
  const poseIn = computeReversiblePerspectivePoseAtDepth(
    layout,
    1,
    sampleGal.subjectId,
    sampleGal.id,
    0,
    1.6,
    false
  );

  assert.equal(pose0.tier, 'supercluster');
  assert.equal(poseMid.tier, 'cluster');
  assert.equal(poseIn.tier, 'galaxy');

  const d0 = vec3Distance(pose0.pos, sampleGal.position);
  const dMid = vec3Distance(poseMid.pos, sampleGal.position);
  const dIn = vec3Distance(poseIn.pos, sampleGal.position);
  assert.ok(d0 > dMid && dMid > dIn, `Expected strictly closer distances: ${d0} > ${dMid} > ${dIn}`);

  // Depth progress meter tracks overview (~0) vs inside galaxy (~1)
  const camOverview = createCosmicFlightCamera(layout, { viewportAspect: 1.6 });
  assert.ok(computeCosmicDepthProgress(layout, camOverview, 1.6) <= 0.12);

  const camGalaxy = createCosmicFlightCamera(layout, {
    initialSubtopicId: sampleGal.id,
    viewportAspect: 1.6,
  });
  assert.ok(computeCosmicDepthProgress(layout, camGalaxy, 1.6) >= 0.92);
});

test('soft 3D flight reticle & galaxy highlight ignite cosmic-web sheath and flare connected cousin galaxies', () => {
  const layout = getCosmicUniverseLayout();
  const targetGal = layout.galaxies.find((g) => g.connectedGalaxyIds.length >= 2)!;
  const cam = createCosmicFlightCamera(layout);

  const heading = resolveFlightReticleHeading(layout, cam, {
    hoveredGalaxyId: targetGal.id,
  });
  assert.equal(heading.sheathActiveGalaxyId, targetGal.id);
  assert.ok(heading.flaringCousinGalaxyIds.length >= 2);
  assert.ok(heading.highlightedBridgeIds.length >= 2);
});

test('6-DOF free-flight camera, strand-ride autopilot, beacons, and Odie wing handover operate smoothly', () => {
  const layout = getCosmicUniverseLayout();
  const cam = createCosmicFlightCamera(layout);
  const startPos = { ...cam.pos };

  applyCosmicLookDrag(cam, 120, -60, 900, 0.016);
  applyCosmicDepthThrust(cam, 260, 600);
  const step1 = stepCosmicFlightCamera(cam, 0.032);
  assert.ok(step1.isMoving);
  assert.ok(vec3Distance(cam.pos, startPos) > 1);

  const sampleBridge = layout.graph.bridges[0];
  const ride = engageStrandRideAutopilot(
    cam,
    layout,
    sampleBridge,
    sampleBridge.sourceSubjectId,
    sampleBridge.sourceSubtopicId
  );
  assert.ok(ride !== null);
  for (let i = 0; i < 80; i++) {
    stepCosmicFlightCamera(cam, 0.035);
  }
  assert.equal(cam.autopilot, null);
  const ctx = evaluateCosmicContext(layout, cam);
  assert.equal(ctx.nearestGalaxy.id, ride!.destinationGalaxy.id);
  assert.equal(ctx.tier, 'galaxy');

  // Inside a galaxy, off-screen clusters behind/beside us produce perimeter glow beacons
  const physGalaxy = layout.galaxies.find((g) => g.subjectId === 'physics')!;
  const pose = computeGalaxyVantagePose(physGalaxy, 0, false);
  const galCam = createCosmicFlightCamera(layout, { initialSubtopicId: physGalaxy.id });
  assert.ok(vec3Distance(galCam.pos, pose.pos) < 1e-3);
  const beacons = computeOffscreenClusterBeacons(layout, galCam, 1440, 900);
  assert.ok(beacons.length >= 4 && beacons.length <= 8);

  // Odie wings spread in flight and tuck cleanly when perched near cards
  const wings = createOdieCosmicWingState();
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
  assert.ok(wings.alpha > 0.7);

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
  assert.ok(wings.alpha < 0.02);
});

test('angled 3D cousin card slots project cleanly above the Curved 3D Card Arc and every bridge carries a spelled-out explanation', () => {
  const layout = getCosmicUniverseLayout();

  // Every single bridge in the 330+ graph has distinct, spelled-out sharedPrinciple and plain-English explanation
  for (const br of layout.graph.bridges) {
    assert.ok(br.bridgeTitle.length >= 4, `Bridge ${br.id} missing bridgeTitle`);
    assert.ok(br.sharedPrinciple.length >= 8, `Bridge ${br.id} missing sharedPrinciple`);
    assert.ok(
      br.explanation.length >= 24,
      `Bridge ${br.id} explanation too short: "${br.explanation}"`
    );
  }

  const gal = layout.galaxies.find((g) => g.crossBridgeCount >= 3)!;
  const heroStar = layout.starById[gal.starIds[0]];
  const galBridges = layout.graph.bridges.filter(
    (b) => b.sourceSubtopicId === gal.id || b.targetSubtopicId === gal.id
  );

  assert.equal(computeGalaxyEntryProximity(550), 0);
  assert.equal(computeGalaxyEntryProximity(214), 1);

  const slots = computeTetheredCousinCardSlots(
    layout,
    gal,
    heroStar,
    galBridges,
    false
  );
  assert.ok(slots.length >= 2 && slots.length <= 3);

  const galCam = createCosmicFlightCamera(layout, {
    initialSubtopicId: gal.id,
    isCompactViewport: false,
    viewportAspect: 1440 / 900,
  });
  const heroProj = projectCosmicPointToScreen(heroStar.position, galCam, 1440, 900);

  const slotScreens = slots.map((slot) =>
    projectCosmicPointToScreen(slot.tetherWorldPos, galCam, 1440, 900)
  );
  for (let i = 0; i < slotScreens.length; i++) {
    const sp = slotScreens[i];
    assert.equal(sp.inFront, true);
    // Tethered 3D cousin cards sit cleanly below the top bar (> 110px) and above the sequential hero card!
    assert.ok(
      sp.sy >= 110 && sp.sy <= heroProj.sy - 140,
      `Cousin slot ${i} sy=${sp.sy.toFixed(1)} should sit cleanly above hero card sy=${heroProj.sy.toFixed(1)}`
    );
    for (let j = i + 1; j < slotScreens.length; j++) {
      const dx = Math.abs(sp.sx - slotScreens[j].sx);
      assert.ok(dx >= 230, `Cousin cards ${i} and ${j} too close horizontally: ${dx.toFixed(1)}px`);
    }
  }

  // Side-by-side comparison places home card on the left and pulled cousin card on the right cleanly in view
  const pairPose = computeSideBySideComparisonPose(gal, heroStar, galCam.yaw, false);
  const pairCam = {
    ...galCam,
    pos: pairPose.camPos,
    yaw: pairPose.yaw,
    pitch: pairPose.pitch,
  };
  const leftProj = projectCosmicPointToScreen(pairPose.homeSlotPos, pairCam, 1440, 900);
  const rightProj = projectCosmicPointToScreen(pairPose.cousinSlotPos, pairCam, 1440, 900);
  assert.ok(leftProj.inFront && rightProj.inFront);
  assert.ok(
    rightProj.sx - leftProj.sx >= 240 && rightProj.sx - leftProj.sx <= 380,
    `Expected comfortable side-by-side horizontal separation, got ${(rightProj.sx - leftProj.sx).toFixed(1)}px`
  );
});

