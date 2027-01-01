import * as THREE from "three";

function createSilverMaterial() {
  return new THREE.MeshStandardMaterial({
    color: "#f2efe9",
    metalness: 0.85,
    roughness: 0.18,
  });
}

export function buildArduino(group: THREE.Group): void {
  const unoPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.045, 0.44),
    new THREE.MeshStandardMaterial({ color: "#0077b6", roughness: 0.3 })
  );
  unoPcb.position.set(0.3, 0.6, 0.18);
  group.add(unoPcb);

  const dipChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.038, 0.08),
    new THREE.MeshStandardMaterial({ color: "#080808" })
  );
  dipChip.position.set(0.34, 0.63, 0.22);
  group.add(dipChip);

  const usbPort = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.09, 0.1),
    new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.85, roughness: 0.2 })
  );
  usbPort.position.set(0.06, 0.64, 0.08);
  group.add(usbPort);
}

export function buildMotorDriver(group: THREE.Group): void {
  const l298Pcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.045, 0.44),
    new THREE.MeshStandardMaterial({ color: "#d90429", roughness: 0.3 })
  );
  l298Pcb.position.set(-0.06, 0.6, -0.22);
  group.add(l298Pcb);

  const heatsink = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.21, 0.22),
    new THREE.MeshStandardMaterial({ color: "#141413", metalness: 0.7, roughness: 0.25 })
  );
  heatsink.position.set(-0.06, 0.71, -0.22);
  group.add(heatsink);
}

export function buildSonar(group: THREE.Group): void {
  const sonarPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.21, 0.46),
    new THREE.MeshStandardMaterial({ color: "#0077b6" })
  );
  sonarPcb.position.set(0.77, 0.5, 0);
  group.add(sonarPcb);

  const silverMat = createSilverMaterial();
  [-0.13, 0.13].forEach((sz) => {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.13, 24), silverMat);
    can.rotation.z = Math.PI / 2;
    can.position.set(0.84, 0.5, sz);
    group.add(can);
  });
}

/** SG90 servo and two-jaw gripper. Returns the jaws so the caller can rotate them. */
export function buildGripper(group: THREE.Group) {
  const sg90 = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.2, 0.13),
    new THREE.MeshStandardMaterial({ color: "#0096c7" })
  );
  sg90.position.set(0.77, 0.25, 0);
  group.add(sg90);

  const jawBracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.045, 0.54),
    new THREE.MeshStandardMaterial({ color: "#222220", metalness: 0.5 })
  );
  jawBracket.position.set(0.9, 0.25, 0);
  group.add(jawBracket);

  const leftJaw = new THREE.Group();
  leftJaw.position.set(0.94, 0.25, -0.21);
  group.add(leftJaw);

  const rightJaw = new THREE.Group();
  rightJaw.position.set(0.94, 0.25, 0.21);
  group.add(rightJaw);

  const silverMat = createSilverMaterial();
  const buildFinger = (isLeft: boolean) => {
    const g = new THREE.Group();
    const s = isLeft ? 1 : -1;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.045), silverMat);
    arm.position.set(0.17, 0, 0);
    g.add(arm);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.1, 0.04),
      new THREE.MeshStandardMaterial({ color: "#ffb300" })
    );
    pad.position.set(0.4, 0, s * 0.045);
    pad.rotation.y = s * 0.24;
    g.add(pad);
    return g;
  };
  leftJaw.add(buildFinger(true));
  rightJaw.add(buildFinger(false));
  return { leftJaw, rightJaw };
}
