import * as THREE from "three";
import type { ArenaObstacle } from "@/lib/kinetix-data";

const OBSTACLE_COLORS: Record<ArenaObstacle["type"], { fill: string; stroke: string }> = {
  foam: { fill: "#6d28d9", stroke: "#c084fc" },
  angled: { fill: "#e11d48", stroke: "#ffb300" },
  crate: { fill: "#b91c1c", stroke: "#ff2a2a" },
};

/** Frees the GPU buffers of every mesh and line below a node. */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh || node instanceof THREE.Line)) return;
    node.geometry.dispose();
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) material.dispose();
  });
}

function createObstacleMesh(o: ArenaObstacle): THREE.Group {
  const group = new THREE.Group();
  group.position.set(o.x, 0, o.z);
  group.rotation.y = o.angle || 0;
  group.userData = { obsId: o.id, label: o.label, obsType: o.type };
  const { fill, stroke } = OBSTACLE_COLORS[o.type];

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(o.w, o.h, o.d),
    new THREE.MeshStandardMaterial({
      color: fill,
      roughness: o.type === "foam" ? 0.95 : 0.4,
      metalness: 0.15,
    })
  );
  mesh.position.y = o.h / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const box = new THREE.BoxGeometry(o.w + 0.01, o.h + 0.01, o.d + 0.01);
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(box),
    new THREE.LineBasicMaterial({ color: stroke })
  );
  box.dispose();
  edges.position.y = o.h / 2;
  group.add(edges);
  return group;
}

/** Walks up from a raycast hit to the node that carries the given userData key. */
export function findTagged(
  start: THREE.Object3D,
  key: "obsId" | "partId",
  root: THREE.Object3D
): THREE.Object3D | null {
  let node: THREE.Object3D | null = start;
  while (node && node !== root) {
    if (node.userData[key]) return node;
    node = node.parent;
  }
  return null;
}

/** Keeps the obstacle meshes in step with React state; rebuilds only when it changed. */
export function createObstacleLayer(scene: THREE.Scene) {
  const group = new THREE.Group();
  scene.add(group);
  let previous: ArenaObstacle[] | null = null;

  const sync = (obstacles: ArenaObstacle[]) => {
    if (obstacles === previous) return;
    previous = obstacles;
    disposeObject(group);
    group.clear();
    for (const o of obstacles) group.add(createObstacleMesh(o));
  };
  return { group, sync };
}
