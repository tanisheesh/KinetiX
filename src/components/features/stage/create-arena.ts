import * as THREE from "three";

/** Adds lights, deck, rails and the start, pick and target pads to the scene. */
export function createArena(scene: THREE.Scene) {
  scene.add(new THREE.AmbientLight("#ffffff", 1.35));
  const hemi = new THREE.HemisphereLight("#f2efe9", "#151515", 0.85);
  hemi.position.set(0, 18, 0);
  scene.add(hemi);

  const dirLight = new THREE.DirectionalLight("#ffffff", 2.1);
  dirLight.position.set(5, 15, 9);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  const dCam = 10;
  dirLight.shadow.camera.left = -dCam;
  dirLight.shadow.camera.right = dCam;
  dirLight.shadow.camera.top = dCam;
  dirLight.shadow.camera.bottom = -dCam;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  // --- ARENA STAGE DECK ---
  const arenaGroup = new THREE.Group();
  scene.add(arenaGroup);

  const deckMesh = new THREE.Mesh(
    new THREE.BoxGeometry(18.0, 0.28, 9.6),
    new THREE.MeshStandardMaterial({
      color: "#141413",
      roughness: 0.65,
      metalness: 0.15,
    })
  );
  deckMesh.position.set(-0.5, -0.14, 0);
  deckMesh.receiveShadow = true;
  arenaGroup.add(deckMesh);

  const gridHelper = new THREE.GridHelper(18, 36, "#3a3834", "#222220");
  gridHelper.position.set(-0.5, 0.005, 0);
  arenaGroup.add(gridHelper);

  const railMat = new THREE.MeshStandardMaterial({
    color: "#222220",
    metalness: 0.4,
    roughness: 0.4,
  });
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.22, 0.14), railMat);
  northWall.position.set(-0.5, 0.11, -4.73);
  arenaGroup.add(northWall);
  const southWall = northWall.clone();
  southWall.position.set(-0.5, 0.11, 4.73);
  arenaGroup.add(southWall);

  // Start Zone Pad (-6.4, 0)
  const startPad = new THREE.Group();
  startPad.position.set(-6.4, 0.012, 0);
  const sRing = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1.0, 32),
    new THREE.MeshBasicMaterial({ color: "#88857e", side: THREE.DoubleSide })
  );
  sRing.rotation.x = -Math.PI / 2;
  startPad.add(sRing);
  arenaGroup.add(startPad);

  // Single-Mode Pick & Target Pads
  const pickPad = new THREE.Group();
  const pRing = new THREE.Mesh(
    new THREE.RingGeometry(0.58, 0.7, 32),
    new THREE.MeshBasicMaterial({ color: "#ffb300", side: THREE.DoubleSide })
  );
  pRing.rotation.x = -Math.PI / 2;
  pickPad.add(pRing);
  arenaGroup.add(pickPad);

  const targetPad = new THREE.Group();
  const tDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.82, 36),
    new THREE.MeshBasicMaterial({
      color: "#00e676",
      transparent: true,
      opacity: 0.18,
    })
  );
  tDisc.rotation.x = -Math.PI / 2;
  targetPad.add(tDisc);
  const tRing = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 0.94, 36),
    new THREE.MeshBasicMaterial({ color: "#00e676", side: THREE.DoubleSide })
  );
  tRing.rotation.x = -Math.PI / 2;
  targetPad.add(tRing);
  arenaGroup.add(targetPad);

  return { pickPad, targetPad };
}
