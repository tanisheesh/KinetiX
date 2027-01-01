import * as THREE from "three";

export interface Wheel {
  mesh: THREE.Group;
  side: "L" | "R";
}

/** Acrylic plates, brass standoffs and the 18650 pack. */
export function buildChassis(group: THREE.Group): void {
  const plateMat = new THREE.MeshStandardMaterial({
    color: "#d6d3cd",
    roughness: 0.3,
    metalness: 0.25,
  });
  const botPlate = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 1.06), plateMat);
  botPlate.position.set(0, 0.28, 0);
  botPlate.castShadow = true;
  group.add(botPlate);

  const topPlate = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.05, 0.96),
    new THREE.MeshStandardMaterial({ color: "#222220", roughness: 0.35 })
  );
  topPlate.position.set(-0.05, 0.55, 0);
  topPlate.castShadow = true;
  group.add(topPlate);

  const edgeLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.59, 0.064, 1.07)),
    new THREE.LineBasicMaterial({ color: "#ffb300" })
  );
  edgeLines.position.copy(botPlate.position);
  group.add(edgeLines);

  const brassMat = new THREE.MeshStandardMaterial({
    color: "#ffb300",
    metalness: 0.8,
    roughness: 0.2,
  });
  [
    [-0.6, -0.4],
    [-0.6, 0.4],
    [0.0, -0.4],
    [0.0, 0.4],
    [0.52, -0.4],
    [0.52, 0.4],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.25, 12), brassMat);
    p.position.set(px, 0.41, pz);
    group.add(p);
  });

  const battHolder = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.2, 0.72),
    new THREE.MeshStandardMaterial({ color: "#111111" })
  );
  battHolder.position.set(-0.52, 0.66, 0);
  group.add(battHolder);

  [-0.16, 0.16].forEach((bz) => {
    const cell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.66, 20),
      new THREE.MeshStandardMaterial({ color: "#0088cc", metalness: 0.4, roughness: 0.25 })
    );
    cell.rotation.x = Math.PI / 2;
    cell.position.set(-0.52, 0.71, bz);
    group.add(cell);
  });
}

/** Four geared motors. Returns the wheels so the caller can spin them. */
export function buildMotors(group: THREE.Group): Wheel[] {
  const yellowMat = new THREE.MeshStandardMaterial({ color: "#ffb300", roughness: 0.3 });
  const tireMat = new THREE.MeshStandardMaterial({ color: "#0b0b0b", roughness: 0.85 });
  const wheels: Wheel[] = [];

  (
    [
      { x: 0.48, z: -0.63, side: "L" },
      { x: -0.48, z: -0.63, side: "L" },
      { x: 0.48, z: 0.63, side: "R" },
      { x: -0.48, z: 0.63, side: "R" },
    ] as const
  ).forEach(({ x, z, side }) => {
    const gbox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.18), yellowMat);
    gbox.position.set(x, 0.22, z * 0.68);
    group.add(gbox);

    const wGrp = new THREE.Group();
    wGrp.position.set(x, 0.29, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.16, 28), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wGrp.add(tire);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.168, 20), yellowMat);
    hub.rotation.x = Math.PI / 2;
    wGrp.add(hub);

    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.04, 0.174),
        new THREE.MeshBasicMaterial({ color: "#080808" })
      );
      spoke.rotation.z = (i * Math.PI) / 3;
      wGrp.add(spoke);
    }
    group.add(wGrp);
    wheels.push({ mesh: wGrp, side });
  });
  return wheels;
}
