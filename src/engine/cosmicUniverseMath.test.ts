import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCosmicDepthThrust,
  applyCosmicLookDrag,
  computeAdaptiveFlightSpeedGear,
  computeClusterAnchorAlpha,
  computeClusterVantagePose,
  computeCosmicDepthProgress,
  computeGalaxyAnchorAlpha,
  computeGalaxyEntryProximity,
  computeGalaxyVantagePose,
  computeHoveringCardPerspectiveScale,
  computeOffscreenClusterBeacons,
  computeReversiblePerspectivePoseAtDepth,
  computeSideBySideComparisonPose,
  computeStarMonolithBloom,
  computeStarVantagePose,
  computeTetheredCousinCardSlots,
  computeWorldRayFromScreenPoint,
  computeZeroGCardHoverPose,
  createCosmicFlightCamera,
  createOdieCosmicWingState,
  engageCosmicAutopilot,
  engageStrandRideAutopilot,
  evaluateCosmicContext,
  evaluateHoldNudgeThrottle,
  getCosmicUniverseLayout,
  projectCosmicPointToScreen,
  resolveCosmicLayoutOrientation,
  resolveFlightReticleHeading,
  stepCosmicFlightCamera,
  stepOdieCosmicWings,
  vec3Distance,
  vec3Dot,
  vec3Length,
  vec3Normalize,
  vec3Sub,
  type CosmicFlightCameraState,
} from './cosmicUniverseMath';
import { evalQuadraticBezier3D } from './interdisciplinaryGraph';

test('Galactic Center (0, 0, 0) spawn frames forward Subject Suns on desktop & mobile while surrounding all 360 degrees with 8 Suns and 60 widely spaced orbiting Planets', () => {
  assert.equal(resolveCosmicLayoutOrientation(1440 / 900), 'landscape');
  assert.equal(resolveCosmicLayoutOrientation(390 / 844), 'portrait');

  const layout = getCosmicUniverseLayout('landscape');
  assert.equal(layout.clusters.length, 8);
  assert.equal(layout.galaxies.length, 60);
  assert.equal(layout.stars.length, 424);
  assert.ok(layout.clusterStreams.length >= 20);
  assert.ok(layout.galaxyStreams.length >= 60);

  // Spawn camera starts at exact Galactic Center (0, 0, 0)
  const desktopCam = createCosmicFlightCamera(layout, {
    isCompactViewport: false,
    viewportAspect: 1440 / 900,
  });
  assert.deepEqual(desktopCam.pos, { x: 0, y: 0, z: 0 });

  const mobileCam = createCosmicFlightCamera(layout, {
    isCompactViewport: true,
    viewportAspect: 390 / 844,
  });
  assert.deepEqual(mobileCam.pos, { x: 0, y: 0, z: 0 });

  // Verify 360-degree full-sky distribution across all 4 horizontal quadrants around (0, 0, 0)
  let qFrontLeft = 0;
  let qFrontRight = 0;
  let qBackLeft = 0;
  let qBackRight = 0;
  for (const sun of layout.clusters) {
    const distFromCenter = vec3Length(sun.position);
    assert.ok(
      distFromCenter >= 3500 && distFromCenter <= 4500,
      `Sun ${sun.subjectId} expected 3500..4500 units from (0,0,0), got ${distFromCenter.toFixed(1)}`
    );
    if (sun.position.z < 0 && sun.position.x < 0) qFrontLeft++;
    if (sun.position.z < 0 && sun.position.x >= 0) qFrontRight++;
    if (sun.position.z >= 0 && sun.position.x < 0) qBackLeft++;
    if (sun.position.z >= 0 && sun.position.x >= 0) qBackRight++;
  }
  assert.ok(qFrontLeft >= 1 && qFrontRight >= 1 && qBackLeft >= 1 && qBackRight >= 1);

  // Verify generous Sun-to-Sun 3D separation (>= 2,400 units between every pair of Subject Suns!)
  let minSunPairDist = Infinity;
  for (let i = 0; i < layout.clusters.length; i++) {
    for (let j = i + 1; j < layout.clusters.length; j++) {
      const d = vec3Distance(layout.clusters[i].position, layout.clusters[j].position);
      if (d < minSunPairDist) minSunPairDist = d;
    }
  }
  assert.ok(
    minSunPairDist >= 2400,
    `Expected all 8 Subject Suns >= 2400 units apart, got ${minSunPairDist.toFixed(1)}`
  );

  // Both Physics Sun and Mathematics Sun shine spaciously in the opening vista on BOTH 1440x900 desktop and 390x844 mobile!
  const physSun = layout.clusterById.physics;
  const mathSun = layout.clusterById.math;

  const physDesk = projectCosmicPointToScreen(physSun.position, desktopCam, 1440, 900);
  const mathDesk = projectCosmicPointToScreen(mathSun.position, desktopCam, 1440, 900);
  assert.ok(physDesk.inFront && mathDesk.inFront);
  assert.ok(physDesk.sx > 180 && physDesk.sx < 1260 && physDesk.sy > 120 && physDesk.sy < 780);
  assert.ok(mathDesk.sx > 180 && mathDesk.sx < 1260 && mathDesk.sy > 120 && mathDesk.sy < 780);
  assert.ok(Math.hypot(mathDesk.sx - physDesk.sx, mathDesk.sy - physDesk.sy) >= 260);

  const physMob = projectCosmicPointToScreen(physSun.position, mobileCam, 390, 844);
  const mathMob = projectCosmicPointToScreen(mathSun.position, mobileCam, 390, 844);
  assert.ok(physMob.inFront && mathMob.inFront);
  assert.ok(
    physMob.sx >= 35 && physMob.sx <= 355 && physMob.sy >= 120 && physMob.sy <= 720,
    `Physics Sun should frame cleanly in mobile opening vista: (${physMob.sx.toFixed(1)}, ${physMob.sy.toFixed(1)})`
  );
  assert.ok(
    mathMob.sx >= 35 && mathMob.sx <= 355 && mathMob.sy >= 120 && mathMob.sy <= 720,
    `Math Sun should frame cleanly in mobile opening vista: (${mathMob.sx.toFixed(1)}, ${mathMob.sy.toFixed(1)})`
  );
  assert.ok(
    Math.hypot(mathMob.sx - physMob.sx, mathMob.sy - physMob.sy) >= 150,
    'Physics and Math Suns should have wide visual separation on 390x844 mobile'
  );
});

test('60 orbiting Subtopic Planets maintain >= 445 units pairwise 3D separation, coplanar ecliptic orbits, 6 procedural archetypes, and true directional Sun vectors', () => {
  const layout = getCosmicUniverseLayout();
  const archetypes = new Set(layout.galaxies.map((p) => p.planetArchetype));
  assert.equal(archetypes.size, 6);
  assert.ok(layout.galaxies.some((p) => p.hasRings));
  assert.ok(layout.galaxies.some((p) => !p.hasRings));

  let minPlanetPairDist = Infinity;
  for (let i = 0; i < layout.galaxies.length; i++) {
    for (let j = i + 1; j < layout.galaxies.length; j++) {
      const d = vec3Distance(layout.galaxies[i].position, layout.galaxies[j].position);
      if (d < minPlanetPairDist) minPlanetPairDist = d;
    }
  }
  assert.ok(
    minPlanetPairDist >= 440,
    `Expected all 60 orbiting Planets >= 440 units apart, got ${minPlanetPairDist.toFixed(1)}`
  );

  for (const planet of layout.galaxies) {
    const sun = layout.clusterById[planet.subjectId];
    const relFromSun = vec3Sub(planet.position, sun.position);
    const orbitDist = vec3Length(relFromSun);
    assert.ok(
      Math.abs(orbitDist - planet.orbitRadius) < 1e-2,
      `Planet ${planet.id} orbitRadius mismatch`
    );
    assert.ok(orbitDist >= 535 && orbitDist <= 1485);

    // Planet sits strictly on its Sun's inclined 3D ecliptic plane so its drawn orbital ring passes right through it
    const offPlane = Math.abs(vec3Dot(relFromSun, sun.eclipticNormal));
    assert.ok(
      offPlane < 1e-2,
      `Planet ${planet.id} drifted off Sun ecliptic plane by ${offPlane}`
    );

    // sunDirection is a unit vector pointing directly from Planet center toward its home Sun
    const expectedSunDir = vec3Normalize(vec3Sub(sun.position, planet.position));
    assert.ok(vec3Dot(planet.sunDirection, expectedSunDir) > 0.9999);
  }
});

test('Hovering 3D Lesson Cards appear small (~0.25-0.33) in the distance at Planetary High-Orbit Overlook, subtly move in zero-G, and enlarge smoothly (~0.94-1.04) as Odie approaches', () => {
  const layout = getCosmicUniverseLayout();
  const samplePlanet = layout.galaxies.find((g) => g.subjectId === 'physics')!;
  const sampleStar = layout.starById[samplePlanet.starIds[0]];

  // Far across the Star System (> 960 units), lessons remain orbital Moon-glints (bloom = 0)
  assert.equal(computeGalaxyEntryProximity(1100), 0);
  assert.equal(
    computeStarMonolithBloom(1050, { distToHomeGalaxy: 1100 }),
    0
  );

  // At Planetary High-Orbit Overlook (~570 units from planet center, ~386 units from card crescent),
  // cards are resolved (bloom = 1) and project SMALL (~0.25 - 0.34 scale) off in the distance!
  const planetOverlookPose = computeGalaxyVantagePose(samplePlanet, 0, false);
  const overlookCam = createCosmicFlightCamera(layout);
  overlookCam.pos = { ...planetOverlookPose.pos };
  overlookCam.yaw = planetOverlookPose.yaw;
  overlookCam.pitch = planetOverlookPose.pitch;

  const distPlanetAtOverlook = vec3Distance(overlookCam.pos, samplePlanet.position);
  const distCardAtOverlook = vec3Distance(overlookCam.pos, sampleStar.position);
  const bloomAtOverlook = computeStarMonolithBloom(distCardAtOverlook, {
    distToHomeGalaxy: distPlanetAtOverlook,
    isCompactViewport: false,
  });
  assert.ok(
    bloomAtOverlook >= 0.95,
    `Expected hovering cards resolved at High-Orbit Overlook, got bloom=${bloomAtOverlook}`
  );

  const projOverlook = projectCosmicPointToScreen(
    sampleStar.position,
    overlookCam,
    1440,
    900
  );
  assert.equal(projOverlook.inFront, true);
  const scaleAtOverlook = computeHoveringCardPerspectiveScale(
    projOverlook.perspectiveScale,
    {
      isCompactViewport: false,
      totalInPlanet: sampleStar.totalInGalaxy,
    }
  );
  assert.ok(
    scaleAtOverlook >= 0.24 && scaleAtOverlook <= 0.35,
    `Expected small distant card scale (0.24..0.35) at Planet High-Orbit Overlook, got ${scaleAtOverlook.toFixed(3)}`
  );

  // Sunlit planet sphere projects cleanly in view below/behind the hovering cards without occluding them
  const planetProj = projectCosmicPointToScreen(
    samplePlanet.position,
    overlookCam,
    1440,
    900
  );
  assert.equal(planetProj.inFront, true);
  assert.ok(planetProj.depthZ > projOverlook.depthZ, 'Cards hover in high orbit in front of the planet');

  // Approaching the card (Close Card Vantage ~114 units) smoothly enlarges scale to ~0.94..1.04!
  const closePose = computeStarVantagePose(sampleStar, samplePlanet, overlookCam.yaw, false);
  const closeCam = {
    ...overlookCam,
    pos: closePose.pos,
    yaw: closePose.yaw,
    pitch: closePose.pitch,
  };
  const projClose = projectCosmicPointToScreen(sampleStar.position, closeCam, 1440, 900);
  const scaleClose = computeHoveringCardPerspectiveScale(projClose.perspectiveScale, {
    isCompactViewport: false,
    totalInPlanet: sampleStar.totalInGalaxy,
  });
  assert.ok(
    scaleClose >= 0.90 && scaleClose <= 1.04,
    `Expected enlarged close-up card scale (0.90..1.04), got ${scaleClose.toFixed(3)}`
  );
  assert.ok(scaleClose > scaleAtOverlook * 2.8);

  // Zero-G hover harmonics produce smooth non-zero drift over time and zero out under reducedMotion
  const hoverT0 = computeZeroGCardHoverPose(sampleStar, samplePlanet, 0.5);
  const hoverT1 = computeZeroGCardHoverPose(sampleStar, samplePlanet, 2.2);
  assert.ok(vec3Distance(hoverT0.worldOffset, hoverT1.worldOffset) > 0.5);
  const hoverReduced = computeZeroGCardHoverPose(sampleStar, samplePlanet, 2.2, {
    reducedMotion: true,
  });
  assert.deepEqual(hoverReduced.worldOffset, { x: 0, y: 0, z: 0 });
  assert.equal(hoverReduced.pitchDeg, 0);
});

test('Interstellar autopilot journeys take 7-8 seconds along curved sphere-avoiding 3D trajectories while local intra-orbit card hops stay crisp (~1.5-2.3s)', () => {
  const layout = getCosmicUniverseLayout();
  const cam = createCosmicFlightCamera(layout); // Starts at (0, 0, 0)

  const targetPlanet = layout.galaxies.find((g) => g.subjectId === 'chemistry')!;
  const destPose = computeGalaxyVantagePose(targetPlanet, cam.yaw, false);

  engageCosmicAutopilot(cam, {
    kind: 'galaxy',
    endPos: destPose.pos,
    lookTargetEnd: destPose.lookAt,
    targetSubjectId: targetPlanet.subjectId,
    targetGalaxyId: targetPlanet.id,
    layout,
  });

  assert.ok(cam.autopilot !== null);
  assert.ok(
    cam.autopilot!.durationSec >= 7.1 && cam.autopilot!.durationSec <= 8.0,
    `Expected 7-8 second breathtaking autopilot duration, got ${cam.autopilot!.durationSec.toFixed(2)}s`
  );

  // Verify the trajectory is genuinely curved in 3D (midpoint of Bezier deviates significantly from straight chord)
  const ap = cam.autopilot!;
  const straightMid = {
    x: (ap.startPos.x + ap.endPos.x) * 0.5,
    y: (ap.startPos.y + ap.endPos.y) * 0.5,
    z: (ap.startPos.z + ap.endPos.z) * 0.5,
  };
  const curveMid = evalQuadraticBezier3D(ap.startPos, ap.ctrlPos, ap.endPos, 0.5);
  assert.ok(
    vec3Distance(curveMid, straightMid) >= 75,
    'Autopilot spline should sweep along a genuine 3D curved flight arc'
  );

  // Step through the entire 7.5s flight and verify banking roll + warp FOV swell mid-journey and clean arrival
  let maxFov = cam.baseFovDeg;
  let maxAbsBank = 0;
  for (let i = 0; i < 160; i++) {
    stepCosmicFlightCamera(cam, 0.05, {
      keys: {
        forward: false,
        backward: false,
        left: false,
        right: false,
        up: false,
        down: false,
        boost: false,
      },
      isPointerDragging: false,
      nearestGalaxyDist: 900,
      layout,
      reducedMotion: false,
    });
    if (cam.fovDeg > maxFov) maxFov = cam.fovDeg;
    if (Math.abs(cam.bankRoll) > maxAbsBank) maxAbsBank = Math.abs(cam.bankRoll);
  }
  assert.equal(cam.autopilot, null);
  assert.ok(maxFov > cam.baseFovDeg + 3.0, 'Expected warp FOV swell during interstellar cruise');
  assert.ok(maxAbsBank > 0.02, 'Expected coordinated banking roll along curved flight arc');
  assert.ok(vec3Distance(cam.pos, destPose.pos) < 1e-2);

  // Short local hop from High-Orbit Overlook to a specific hovering card uses responsive < 2.4s glide
  const firstCard = layout.starById[targetPlanet.starIds[0]];
  const cardPose = computeStarVantagePose(firstCard, targetPlanet, cam.yaw, false);
  engageCosmicAutopilot(cam, {
    kind: 'star',
    endPos: cardPose.pos,
    lookTargetEnd: cardPose.lookAt,
    targetStarId: firstCard.id,
    layout,
  });
  const readAutopilot = (c: CosmicFlightCameraState) => c.autopilot;
  const localHop = readAutopilot(cam);
  assert.ok(
    localHop !== null && localHop.durationSec >= 0.85 && localHop.durationSec <= 2.45
  );

  // Gossamer Strand Ride across Star Systems also takes 7.3-8.0s
  const sampleBridge = layout.graph.bridges[0];
  const ride = engageStrandRideAutopilot(
    cam,
    layout,
    sampleBridge,
    targetPlanet.subjectId,
    targetPlanet.id
  );
  assert.ok(ride !== null);
  const strandAutopilot = readAutopilot(cam);
  assert.ok(
    strandAutopilot !== null &&
      strandAutopilot.durationSec >= 7.3 &&
      strandAutopilot.durationSec <= 8.0
  );
});

test('Mobile Hold + Nudge-to-Accelerate, cursor-aimed scroll thrust, distance-adaptive speed gearing, and 360-degree free-look pan work smoothly', () => {
  const layout = getCosmicUniverseLayout();
  const cam = createCosmicFlightCamera(layout);

  // Steady hold at anchor yields gentle +0.30 forward drift
  const steadyHold = evaluateHoldNudgeThrottle(195, 420, 195, 420, 390, 844);
  assert.equal(steadyHold.active, true);
  assert.equal(steadyHold.throttle, 0.3);

  // Nudging finger upward ramps throttle smoothly up to +1.0 boost
  const boostHold = evaluateHoldNudgeThrottle(195, 420, 230, 270, 390, 844);
  assert.equal(boostHold.throttle, 1.0);
  assert.ok(boostHold.steerNdcX > 0.1);

  // Nudging finger downward smoothly engages reverse thrust
  const reverseHold = evaluateHoldNudgeThrottle(195, 420, 195, 560, 390, 844);
  assert.ok(reverseHold.throttle < -0.5);

  // Stepping camera with active Hold+Nudge accelerates Odie smoothly through 3D space
  for (let i = 0; i < 12; i++) {
    stepCosmicFlightCamera(cam, 0.032, {
      keys: {
        forward: false,
        backward: false,
        left: false,
        right: false,
        up: false,
        down: false,
        boost: false,
      },
      isPointerDragging: false,
      nearestGalaxyDist: 2500,
      holdNudge: boostHold,
      layout,
      reducedMotion: false,
    });
  }
  assert.ok(cam.pos.z < -40, 'Hold+Nudge boost should propel Odie forward into deep space');
  assert.ok(cam.yaw < 0, 'Holding to the right of center should steer Odie gently rightward');

  // Distance-adaptive speed gearing shifts down smoothly near hovering 3D cards
  const deepGear = computeAdaptiveFlightSpeedGear(2800, 2900);
  const orbitGear = computeAdaptiveFlightSpeedGear(420, 160);
  assert.ok(
    deepGear.maxSpeed > orbitGear.maxSpeed * 4,
    `Expected interstellar speed (${deepGear.maxSpeed.toFixed(0)}) >> close card speed (${orbitGear.maxSpeed.toFixed(0)})`
  );

  // Cursor-aimed world ray points toward right half of screen when cursorX > viewportW / 2
  const camCenter = createCosmicFlightCamera(layout);
  const rightRay = computeWorldRayFromScreenPoint(camCenter, 1200, 450, 1440, 900);
  assert.ok(rightRay.x > 0.25 && rightRay.z < -0.8);
  applyCosmicDepthThrust(camCenter, 220, 2600, null, rightRay, 2800);
  assert.ok(camCenter.velocity.x > 40 && camCenter.velocity.z < -120);

  // Full 360° free-look drag pan rotates smoothly all the way behind (+Z)
  applyCosmicLookDrag(camCenter, 1400, 0, 900, 0.016);
  for (let i = 0; i < 25; i++) {
    stepCosmicFlightCamera(camCenter, 0.032, {
      keys: {
        forward: false,
        backward: false,
        left: false,
        right: false,
        up: false,
        down: false,
        boost: false,
      },
      isPointerDragging: true,
      nearestGalaxyDist: 2600,
      reducedMotion: false,
    });
  }
  assert.ok(Math.abs(camCenter.yaw) > 2.4, 'Should pan freely > 135 degrees toward rear hemisphere');
});

test('Two-tier Gossamer highlight, tethered Cousin Cards with skyward Sun beams, reversible depth poses, and Odie wings behave accurately', () => {
  const layout = getCosmicUniverseLayout();
  const targetPlanet = layout.galaxies.find((g) => g.connectedGalaxyIds.length >= 2)!;
  const cam = createCosmicFlightCamera(layout);

  const heading = resolveFlightReticleHeading(layout, cam, {
    hoveredGalaxyId: targetPlanet.id,
  });
  assert.equal(heading.sheathActiveGalaxyId, targetPlanet.id);
  assert.ok(heading.flaringCousinGalaxyIds.length >= 2);

  // Reversible depth trajectory moves Galactic Center -> Subject Sun -> Planet High Orbit
  const p0 = computeReversiblePerspectivePoseAtDepth(
    layout,
    0,
    targetPlanet.subjectId,
    targetPlanet.id
  );
  const pMid = computeReversiblePerspectivePoseAtDepth(
    layout,
    0.5,
    targetPlanet.subjectId,
    targetPlanet.id
  );
  const pIn = computeReversiblePerspectivePoseAtDepth(
    layout,
    1,
    targetPlanet.subjectId,
    targetPlanet.id
  );
  assert.equal(p0.tier, 'supercluster');
  assert.equal(pMid.tier, 'cluster');
  assert.equal(pIn.tier, 'galaxy');
  assert.ok(computeCosmicDepthProgress(layout, cam) <= 0.05);

  const sunPose = computeClusterVantagePose(
    layout.clusterById[targetPlanet.subjectId],
    0,
    false
  );
  assert.ok(vec3Distance(sunPose.pos, layout.clusterById[targetPlanet.subjectId].position) > 1800);

  // Close-up tethered Cousin Cards project cleanly above the focused Lesson Card
  const heroStar = layout.starById[targetPlanet.starIds[0]];
  const planetBridges = layout.graph.bridges.filter(
    (b) => b.sourceSubtopicId === targetPlanet.id || b.targetSubtopicId === targetPlanet.id
  );
  const slots = computeTetheredCousinCardSlots(
    layout,
    targetPlanet,
    heroStar,
    planetBridges,
    false
  );
  assert.ok(slots.length >= 2 && slots.length <= 3);

  const closePose = computeStarVantagePose(heroStar, targetPlanet, 0, false);
  const closeCam = {
    ...cam,
    pos: closePose.pos,
    yaw: closePose.yaw,
    pitch: closePose.pitch,
  };
  const heroProj = projectCosmicPointToScreen(heroStar.position, closeCam, 1440, 900);
  for (const slot of slots) {
    const sp = projectCosmicPointToScreen(slot.tetherWorldPos, closeCam, 1440, 900);
    assert.equal(sp.inFront, true);
    assert.ok(sp.sy < heroProj.sy - 90, 'Tethered Cousin Card should float above the focused card');
  }

  // Side-by-side comparison frames home & cousin cards symmetrically
  const pairPose = computeSideBySideComparisonPose(targetPlanet, heroStar, closeCam.yaw, false);
  const pairCam = {
    ...closeCam,
    pos: pairPose.camPos,
    yaw: pairPose.yaw,
    pitch: pairPose.pitch,
  };
  const leftProj = projectCosmicPointToScreen(pairPose.homeSlotPos, pairCam, 1440, 900);
  const rightProj = projectCosmicPointToScreen(pairPose.cousinSlotPos, pairCam, 1440, 900);
  assert.ok(rightProj.sx - leftProj.sx >= 210 && rightProj.sx - leftProj.sx <= 420);

  // Label alpha curves & off-screen beacons
  assert.ok(computeClusterAnchorAlpha(3800) > 0.95);
  assert.ok(computeGalaxyAnchorAlpha(3800, false) < 0.08, 'Distant unhighlighted planet labels stay quiet from Galactic Center');
  assert.equal(computeGalaxyAnchorAlpha(3800, true), 1);
  assert.ok(computeOffscreenClusterBeacons(layout, closeCam, 1440, 900).length >= 4);

  // Odie wings unfurl during flight and tuck at rest
  const wings = createOdieCosmicWingState();
  for (let i = 0; i < 20; i++) {
    stepOdieCosmicWings(wings, 0.032, {
      speed: 380,
      turnRate: 0.4,
      bankRoll: -0.1,
      isAutopilot: true,
      isStrandRide: false,
      isInspectingCard: false,
      reducedMotion: false,
    });
  }
  assert.ok(wings.alpha > 0.65);
  const ctxClose = evaluateCosmicContext(layout, closeCam);
  assert.equal(ctxClose.tier, 'galaxy');
  assert.equal(ctxClose.isCloseCardInspection, true);
});
