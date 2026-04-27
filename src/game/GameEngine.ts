import * as THREE from 'three';

export class GameEngine {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private clock: THREE.Clock;
  private animationFrameId: number | null = null;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb); // Sky blue

    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    this.camera.position.set(0, 5, 20);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();

    this.setupLights();
    this.setupEnvironment();
    this.setupStadium();
  }

  private setupStadium() {
    // Stadium Walls (simplified circular boundary)
    const wallGeo = new THREE.CylinderGeometry(81, 81, 10, 64, 1, true);
    const wallMat = new THREE.MeshStandardMaterial({ 
      color: 0x1a1a1a, 
      side: THREE.BackSide,
      roughness: 0.8
    });
    const walls = new THREE.Mesh(wallGeo, wallMat);
    walls.position.y = 5;
    this.scene.add(walls);

    // Floodlights
    this.createFloodlight(new THREE.Vector3(60, 0, 60));
    this.createFloodlight(new THREE.Vector3(-60, 0, 60));
    this.createFloodlight(new THREE.Vector3(60, 0, -60));
    this.createFloodlight(new THREE.Vector3(-60, 0, -60));
  }

  private createFloodlight(pos: THREE.Vector3) {
    const poleGeo = new THREE.CylinderGeometry(0.5, 1, 30);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(pos.x, 15, pos.z);
    this.scene.add(pole);

    const lightHeadGeo = new THREE.BoxGeometry(4, 3, 1);
    const lightHead = new THREE.Mesh(lightHeadGeo, poleMat);
    lightHead.position.set(pos.x, 30, pos.z);
    lightHead.lookAt(0, 0, 0);
    this.scene.add(lightHead);

    const spotLight = new THREE.SpotLight(0xffffff, 1000);
    spotLight.position.set(pos.x, 30, pos.z);
    spotLight.target.position.set(0, 0, 0);
    spotLight.angle = Math.PI / 4;
    spotLight.penumbra = 0.3;
    spotLight.castShadow = true;
    this.scene.add(spotLight);
    this.scene.add(spotLight.target);
  }

  private setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);
  }

  private setupEnvironment() {
    // Pitch
    const pitchGeometry = new THREE.BoxGeometry(3, 0.1, 22);
    const pitchMaterial = new THREE.MeshStandardMaterial({ color: 0xc2b280 }); // Sand/Dirt color
    const pitch = new THREE.Mesh(pitchGeometry, pitchMaterial);
    pitch.receiveShadow = true;
    this.scene.add(pitch);

    // Outfield
    const fieldGeometry = new THREE.CircleGeometry(80, 64);
    const fieldMaterial = new THREE.MeshStandardMaterial({ color: 0x2d5a27 }); // Lush green
    const field = new THREE.Mesh(fieldGeometry, fieldMaterial);
    field.rotation.x = -Math.PI / 2;
    field.position.y = -0.05;
    field.receiveShadow = true;
    this.scene.add(field);

    // Stumps (Batting end)
    this.createStumps(new THREE.Vector3(0, 0, 11));
    // Stumps (Bowling end)
    this.createStumps(new THREE.Vector3(0, 0, -11));
  }

  private createStumps(position: THREE.Vector3) {
    const stumpGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.7);
    const stumpMat = new THREE.MeshStandardMaterial({ color: 0xffdb58 }); // Wood color
    
    for (let i = -1; i <= 1; i++) {
      const stump = new THREE.Mesh(stumpGeo, stumpMat);
      stump.position.set(position.x + i * 0.1, position.y + 0.35, position.z);
      stump.castShadow = true;
      this.scene.add(stump);
    }

    const bailGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.25);
    const bail1 = new THREE.Mesh(bailGeo, stumpMat);
    bail1.rotation.z = Math.PI / 2;
    bail1.position.set(position.x - 0.05, position.y + 0.72, position.z);
    this.scene.add(bail1);

    const bail2 = new THREE.Mesh(bailGeo, stumpMat);
    bail2.rotation.z = Math.PI / 2;
    bail2.position.set(position.x + 0.05, position.y + 0.72, position.z);
    this.scene.add(bail2);
  }

  public animate(update: (delta: number) => void) {
    const delta = this.clock.getDelta();
    update(delta);
    this.renderer.render(this.scene, this.camera);
    this.animationFrameId = requestAnimationFrame(() => this.animate(update));
  }

  public stop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.renderer.dispose();
  }

  public onResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public getScene() { return this.scene; }
  public getCamera() { return this.camera; }
}
