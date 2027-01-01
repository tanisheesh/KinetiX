import * as THREE from "three";
import { buildChassis, buildMotors } from "./create-robot-chassis";
import {
  buildArduino,
  buildGripper,
  buildMotorDriver,
  buildSonar,
} from "./create-robot-electronics";

function tagPart(obj: THREE.Object3D, partId: string): void {
  obj.userData = { partId };
  for (const child of obj.children) tagPart(child, partId);
}

/** Builds the RM-01 rover with its sonar cone and SLAM ring. */
export function createRobot(scene: THREE.Scene) {
  const robotRoot = new THREE.Group();
  robotRoot.scale.set(1.15, 1.15, 1.15);
  scene.add(robotRoot);

  const partGroups: Record<string, THREE.Group> = {
    chassis: new THREE.Group(),
    motors: new THREE.Group(),
    arduino: new THREE.Group(),
    l298n: new THREE.Group(),
    hcsr04: new THREE.Group(),
    servo: new THREE.Group(),
  };
  const wheels = buildMotors(partGroups.motors);
  const { leftJaw, rightJaw } = buildGripper(partGroups.servo);
  buildChassis(partGroups.chassis);
  buildArduino(partGroups.arduino);
  buildMotorDriver(partGroups.l298n);
  buildSonar(partGroups.hcsr04);
  for (const [partId, group] of Object.entries(partGroups)) {
    tagPart(group, partId);
    robotRoot.add(group);
  }

  const sonarOrigin = new THREE.Group();
  sonarOrigin.position.set(0.9, 0.5, 0);
  robotRoot.add(sonarOrigin);

  const coneGeo = new THREE.ConeGeometry(0.3, 1.0, 24, 1, true);
  coneGeo.translate(0, -0.5, 0);
  coneGeo.rotateZ(Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: "#ffb300",
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sonarCone = new THREE.Mesh(coneGeo, coneMat);
  sonarOrigin.add(sonarCone);

  const hitRing = new THREE.Mesh(
    new THREE.RingGeometry(0.08, 0.14, 24),
    new THREE.MeshBasicMaterial({ color: "#ffb300", side: THREE.DoubleSide })
  );
  hitRing.rotation.y = Math.PI / 2;
  sonarOrigin.add(hitRing);

  // 8. ROS 360° SLAM Ring
  const slamRing = new THREE.Mesh(
    new THREE.RingGeometry(2.7, 2.78, 64),
    new THREE.MeshBasicMaterial({
      color: "#00e5ff",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    })
  );
  slamRing.rotation.x = -Math.PI / 2;
  slamRing.position.y = 0.05;
  slamRing.visible = false;
  robotRoot.add(slamRing);

  return {
    robotRoot,
    partGroups,
    wheels,
    leftJaw,
    rightJaw,
    sonarCone,
    coneMat,
    hitRing,
    slamRing,
  };
}

export type RobotRig = ReturnType<typeof createRobot>;
