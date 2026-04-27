import * as THREE from 'three';

export class Bat {
  public group: THREE.Group;
  private mesh: THREE.Mesh;
  public isSwinging: boolean = false;
  private swingProgress: number = 0;
  private swingSpeed: number = 6;

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    
    // Basic Batsman Body (WCC Style Silhouette)
    const bodyGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.set(0.5, -0.4, 0.2);
    this.group.add(body);

    const headGeo = new THREE.SphereGeometry(0.12);
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.set(0.5, 0.1, 0.2);
    this.group.add(head);
    
    // Blade
    const bladeGeo = new THREE.BoxGeometry(0.12, 0.8, 0.05);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xdeb887 });
    this.mesh = new THREE.Mesh(bladeGeo, bladeMat);
    this.mesh.position.y = -0.4; // Offset to pivot around handle
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    // Handle
    const handleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3);
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.position.y = -0.92;
    this.group.add(handle);

    this.group.position.set(0, 1.2, 11);
    this.group.rotation.x = -Math.PI / 4; // Ready stance
    scene.add(this.group);
  }

  public swing() {
    if (this.isSwinging) return;
    this.isSwinging = true;
    this.swingProgress = 0;
  }

  public update(delta: number) {
    if (!this.isSwinging) {
      // Idle slight movement
      this.group.rotation.z = Math.sin(Date.now() * 0.005) * 0.05;
      return;
    }

    this.swingProgress += this.swingSpeed * delta;
    
    if (this.swingProgress < Math.PI) {
      // Forward swing
      this.group.rotation.x = -Math.PI / 4 + Math.sin(this.swingProgress) * 1.5;
    } else {
      // Finish swing
      this.isSwinging = false;
      this.group.rotation.x = -Math.PI / 4;
    }
  }

  public getBatBoundingBox(): THREE.Box3 {
    return new THREE.Box3().setFromObject(this.mesh);
  }
}
