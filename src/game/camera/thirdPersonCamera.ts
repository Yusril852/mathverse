import type * as THREE from "three";
import { damp } from "@/game/engine/mathUtils";
import { CAMERA, cameraOffset, clampPitch } from "./cameraMath";

/** Kamera orang ketiga: fokus mengikuti pemain dengan peredam eksponensial, bebas dari FPS. */
export class ThirdPersonCamera {
  focusHeight: number = CAMERA.lookHeight;
  yaw = 0;
  pitch = 0.5;
  sensitivity = 1;
  private fx = 0;
  private fy = 0;
  private fz = 0;

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  rotate(dx: number, dy: number): void {
    this.yaw -= dx * CAMERA.dragYaw * this.sensitivity;
    this.pitch = clampPitch(this.pitch + dy * CAMERA.dragPitch * this.sensitivity);
  }

  snapTo(x: number, y: number, z: number): void {
    this.fx = x;
    this.fy = y;
    this.fz = z;
    this.apply();
  }

  update(dt: number, x: number, y: number, z: number): void {
    this.fx = damp(this.fx, x, CAMERA.followLambda, dt);
    this.fz = damp(this.fz, z, CAMERA.followLambda, dt);
    this.fy = damp(this.fy, y, CAMERA.followLambdaY, dt);
    this.apply();
  }

  private apply(): void {
    const o = cameraOffset(this.yaw, this.pitch);
    const focusY = this.fy + this.focusHeight;
    this.camera.position.set(
      this.fx + o.x,
      Math.max(CAMERA.minHeight, focusY + o.y),
      this.fz + o.z,
    );
    this.camera.lookAt(this.fx, focusY, this.fz);
  }
}
