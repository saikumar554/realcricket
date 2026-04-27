import * as THREE from 'three';

export class Ball {
  public mesh: THREE.Mesh;
  public indicator: THREE.Mesh;
  public velocity: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public isActive: boolean = false;
  private gravity: number = -9.8;
  private bounceFactor: number = 0.55;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    const geo = new THREE.SphereGeometry(0.04, 16, 16);
    const mat = new THREE.MeshStandardMaterial({ color: 0x8b0000 }); // Dark Red
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.castShadow = true;
    this.mesh.visible = false;
    scene.add(this.mesh);

    // Landing Indicator (WCC style)
    const indicatorGeo = new THREE.RingGeometry(0.3, 0.4, 32);
    const indicatorMat = new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    this.indicator = new THREE.Mesh(indicatorGeo, indicatorMat);
    this.indicator.rotation.x = -Math.PI / 2;
    this.indicator.position.y = 0.06;
    this.indicator.visible = false;
    scene.add(this.indicator);
  }

  public bowl(startPos: THREE.Vector3, targetPos: THREE.Vector3, speed: number) {
    this.mesh.position.copy(startPos);
    this.mesh.visible = true;
    this.isActive = true;
    
    this.indicator.position.set(targetPos.x, 0.06, targetPos.z);
    this.indicator.visible = true;

    const direction = new THREE.Vector3().subVectors(targetPos, startPos).normalize();
    this.velocity.copy(direction.multiplyScalar(speed));
  }

  public update(delta: number) {
    if (!this.isActive) return;

    // Apply gravity
    this.velocity.y += this.gravity * delta;
    
    // Apply position
    this.mesh.position.add(this.velocity.clone().multiplyScalar(delta));

    // Ground bounce
    if (this.mesh.position.y < 0.05) {
      this.mesh.position.y = 0.05;
      this.velocity.y *= -this.bounceFactor;
      this.velocity.z *= 0.95; 
      this.velocity.x *= 0.95;
      this.indicator.visible = false; // Hide after bounce
    }

    // Deactivate if out of bounds
    if (Math.abs(this.mesh.position.z) > 40 || Math.abs(this.mesh.position.x) > 40) {
      this.isActive = false;
      this.mesh.visible = false;
    }
  }

  public reset() {
    this.isActive = false;
    this.mesh.visible = false;
    this.velocity.set(0, 0, 0);
  }
}
