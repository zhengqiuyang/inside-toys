'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');

function assembly(id) {
  const model = create(T, require('../examples/' + id + '.inside.json'));
  const groups = Object.fromEntries(model.parts.map(({ id, group }) => [id, group]));
  const meshes = {};
  for (const { id, group } of model.parts) {
    meshes[id] = [];
    group.traverse((mesh) => {
      if (mesh.isMesh) meshes[id].push(mesh);
    });
  }
  function pose(t) {
    model.update({ phase: t });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  return { groups, meshes, pose };
}

const centre = (mesh) => mesh.getWorldPosition(new T.Vector3());
const bounds = (mesh) => new T.Box3().setFromObject(mesh, true);
function near(actual, expected, tolerance = 2e-5) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected);
}

test('Stamp: the die turns between the pad and paper, with its pins on the arm axis', () => {
  const { groups, meshes, pose } = assembly('stamp');
  const pad = bounds(meshes.pad[1]).min.y;
  const paper = bounds(meshes.paper[0]).max.y;
  for (let i = 0; i <= 128; i++) {
    pose(i / 128);
    const die = bounds(groups.die);
    near(centre(meshes.handle[4]).y, centre(meshes.die[3]).y);
    assert.ok(die.max.y < pad + 0.0011 && die.min.y > paper - 0.0011);
    const springs = bounds(groups.springs);
    // The helical wire ends at a slight angle to each support.
    near(springs.min.y, bounds(meshes.frame[0]).max.y, 0.004);
    near(springs.max.y, bounds(meshes.handle[1]).min.y, 0.004);
    if (i === 0 || i === 128) near(die.max.y, pad);
    if (i === 64) {
      near(die.min.y, paper, 0.0011);
      near(groups.die.rotation.x, Math.PI);
      near(centre(meshes.mark[0]).z, centre(meshes.die[2]).z);
    }
  }
});

test('Punch: the roller rides the lever and the offcut clears the die', () => {
  const { groups, meshes, pose } = assembly('punch');
  const bore = bounds(meshes.guide[0]);
  const hole = meshes.base.at(-2);
  const sheet = bounds(meshes.sheet[0]).max.y;
  const bottom = bounds(hole).min.y;
  for (let i = 0; i <= 128; i++) {
    pose(i / 128);
    const roller = centre(meshes.piston[0]);
    const p = meshes.handle[0].worldToLocal(roller.clone());
    near(p.y, -0.144 - 0.106, 0.0002);
    near(roller.x, centre(hole).x);
    const tip = bounds(meshes.piston[1]).min.y;
    assert.ok(tip < bore.max.y);
    const dot = bounds(groups.dot);
    if (i <= 64) near(dot.max.y, Math.min(tip, sheet), 0.00001);
    if (i === 64) assert.ok(dot.max.y < bottom);
    if (i === 96) assert.ok(dot.max.y < bottom - 0.3);
    if (i < 64) {
      const ray = new T.Raycaster(roller, new T.Vector3(0, -1, 0));
      assert.equal(ray.intersectObjects([groups.sheet, groups.guide, groups.base]).length, 0);
    }
  }
});

test('Tape: the hook and every tick follow the extending ribbon without stretching the scale', () => {
  const { groups, meshes, pose } = assembly('tape');
  const fixed = bounds(groups.web).min.x;
  const origin = centre(meshes.hook[1]).x;
  const marks = [...meshes.ticks, ...meshes.numbers].map((mesh) => [mesh, centre(mesh).x]);
  for (let i = 0; i <= 48; i++) {
    pose(i / 48);
    const travel = centre(meshes.hook[1]).x - origin;
    near(travel, (3.27 * i) / 48);
    near(groups.reel.rotation.z * 1.132, travel);
    const web = bounds(groups.web);
    near(web.min.x, fixed);
    near(web.max.x, origin + travel + 0.008);
    for (const [mesh, x] of marks) near(centre(mesh).x, x + travel);
  }
});

test('Lipstick: the carrier pin tracks the helical guide through a full turn', () => {
  const { groups, meshes, pose } = assembly('lipstick');
  const helix = require('../examples/lipstick.inside.json').parts.find((p) => p.id === 'helix')
    .shapes[0];
  const cap = groups.lid.matrixWorld.clone();
  for (let i = 0; i <= 72; i++) {
    pose(i / 72);
    near(groups.base.rotation.y, groups.helix.rotation.y);
    near(groups.base.rotation.y, (i / 72) * 2 * Math.PI);
    near(groups.wax.position.y, groups.carrier.position.y);
    assert.ok(cap.equals(groups.lid.matrixWorld));
    const pin = centre(meshes.carrier[2]);
    const u = (pin.y - helix.at[1]) / helix.height + 0.5;
    const angle = u * helix.turns * 2 * Math.PI - groups.helix.rotation.y;
    near(helix.at[0] + helix.radius * Math.cos(angle), pin.x);
    assert.ok(Math.abs(helix.radius * Math.sin(angle) - pin.z) < 0.039);
    near(bounds(meshes.wax[0]).min.y, bounds(meshes.carrier[0]).max.y, 0.0021);
  }
});
