import * as THREE from "three";
import { MULTI_QUEUE, WEIGHT_DEMO_QUEUE } from "@/lib/sim/payload-queues";

function createCylinderMesh(hexColor: string): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.62, 28, 1, true),
    new THREE.MeshStandardMaterial({
      color: hexColor,
      roughness: 0.25,
      metalness: 0.1,
      side: THREE.DoubleSide,
    })
  );
  outer.position.y = 0.31;
  outer.castShadow = true;
  g.add(outer);

  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.62, 24, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#1a1a18",
      roughness: 0.6,
      side: THREE.DoubleSide,
    })
  );
  inner.position.y = 0.31;
  g.add(inner);

  const rim = new THREE.Mesh(
    new THREE.RingGeometry(0.13, 0.21, 28),
    new THREE.MeshBasicMaterial({ color: "#f2efe9", side: THREE.DoubleSide })
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.62;
  g.add(rim);
  return g;
}

/** Adds the single, multi-sort and weight-demo payloads plus the ghost rover. */
export function createPayloadMeshes(scene: THREE.Scene) {
  const cylinderGroup = createCylinderMesh("#ffb300");
  scene.add(cylinderGroup);

  const multiSortGroup = new THREE.Group();
  multiSortGroup.visible = false;
  scene.add(multiSortGroup);

  const multiCylMeshes: THREE.Group[] = [];
  for (const item of MULTI_QUEUE) {
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.68, 32),
      new THREE.MeshBasicMaterial({ color: item.color, side: THREE.DoubleSide })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(item.targetX, 0.015, item.targetZ);
    multiSortGroup.add(pad);

    const cyl = createCylinderMesh(item.color);
    if (item.weightKg >= 18) cyl.scale.set(1.16, 1.12, 1.16);
    cyl.position.set(item.startX, 0, item.startZ);
    multiSortGroup.add(cyl);
    multiCylMeshes.push(cyl);
  }

  // Weight Limit Demo Group (20 kg Heavy Crimson Drum vs 10 kg Valid Cylinder)
  const weightDemoGroup = new THREE.Group();
  weightDemoGroup.visible = false;
  scene.add(weightDemoGroup);

  const weightDemoMeshes: THREE.Group[] = [];
  for (const item of WEIGHT_DEMO_QUEUE) {
    const startRing = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.64, 32),
      new THREE.MeshBasicMaterial({ color: item.color, side: THREE.DoubleSide })
    );
    startRing.rotation.x = -Math.PI / 2;
    startRing.position.set(item.startX, 0.015, item.startZ);
    weightDemoGroup.add(startRing);

    const cyl = createCylinderMesh(item.color);
    if (item.weightKg >= 18) cyl.scale.set(1.18, 1.14, 1.18);
    cyl.position.set(item.startX, 0, item.startZ);
    weightDemoGroup.add(cyl);
    weightDemoMeshes.push(cyl);
  }

  // Ghost Fixed-Path Rover
  const ghostRover = new THREE.Group();
  ghostRover.visible = false;
  const ghostBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.42, 0.98),
    new THREE.MeshBasicMaterial({
      color: "#ff2a2a",
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    })
  );
  ghostBody.position.y = 0.32;
  ghostRover.add(ghostBody);
  scene.add(ghostRover);

  return {
    cylinderGroup,
    multiSortGroup,
    multiCylMeshes,
    weightDemoGroup,
    weightDemoMeshes,
    ghostRover,
  };
}
