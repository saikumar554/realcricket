import * as THREE from 'three';
import { GameEngine } from './GameEngine';
import { Ball } from './Ball';
import { Bat } from './Bat';

export enum GameState {
  IDLE,
  BOWLING,
  HIT,
  MISS,
  OUT
}

export class GameManager {
  private engine: GameEngine;
  private ball: Ball;
  private bat: Bat;
  private state: GameState = GameState.IDLE;
  private score: number = 0;
  private wickets: number = 0;
  private onScoreChange: (score: number, status: string) => void;
  private lastStatus: string = "";

  constructor(container: HTMLElement, onScoreChange: (score: number, status: string) => void) {
    this.engine = new GameEngine(container);
    this.ball = new Ball(this.engine.getScene());
    this.bat = new Bat(this.engine.getScene());
    this.onScoreChange = onScoreChange;

    this.engine.animate((delta) => this.update(delta));
  }

  public bowlnext() {
    if (this.state === GameState.BOWLING) return;
    
    this.state = GameState.BOWLING;
    this.ball.reset();
    
    const speed = 15 + Math.random() * 10;
    const startPos = new THREE.Vector3(0, 2, -11);
    const targetPos = new THREE.Vector3(
      (Math.random() - 0.5) * 0.5, 
      0, 
      11 + (Math.random() - 0.5) * 2
    );

    this.ball.bowl(startPos, targetPos, speed);
  }

  public swingBat() {
    this.bat.swing();
  }

  private update(delta: number) {
    this.ball.update(delta);
    this.bat.update(delta);

    if (this.state === GameState.BOWLING) {
      this.checkCollision();
      this.checkWicket();
    }
    
    if (this.state === GameState.BOWLING && !this.ball.isActive && this.ball.mesh.position.z > 12) {
       this.handleMiss();
    }
  }

  private checkCollision() {
    if (!this.bat.isSwinging) return;

    const ballPos = this.ball.mesh.position;
    const batBox = this.bat.getBatBoundingBox();

    if (batBox.containsPoint(ballPos)) {
      this.handleHit();
    }
  }

  private checkWicket() {
    const pos = this.ball.mesh.position;
    // Simple stump collision check at z=11
    if (Math.abs(pos.z - 11) < 0.2 && Math.abs(pos.x) < 0.2 && pos.y < 0.8) {
      this.handleOut();
    }
  }

  private handleHit() {
    this.state = GameState.HIT;
    
    // WCC Timing Logic: Distance from ball to bat when swing is at peak
    const ballPos = this.ball.mesh.position.z;
    const peakZ = 11.0; 
    const diff = Math.abs(ballPos - peakZ);
    
    let timingMsg = "Perfect";
    let powerMult = 1.0;

    if (diff < 0.2) {
      timingMsg = "PERFECT";
      powerMult = 1.2;
    } else if (diff < 0.5) {
      timingMsg = "GOOD";
      powerMult = 0.9;
    } else if (diff < 0.8) {
      timingMsg = ballPos < peakZ ? "EARLY" : "LATE";
      powerMult = 0.5;
    } else {
      timingMsg = "POOR";
      powerMult = 0.2;
    }

    // Reflect ball with power based on timing
    const power = (30 + Math.random() * 30) * powerMult;
    const angleX = (Math.random() - 0.5) * 6; 
    const angleY = 0.3 + Math.random() * 0.7;

    this.ball.velocity.set(angleX * 8, angleY * 20, -power);
    
    let runs = 0;
    if (timingMsg === "PERFECT") runs = Math.random() > 0.5 ? 6 : 4;
    else if (timingMsg === "GOOD") runs = Math.floor(Math.random() * 4) + 1;
    else runs = Math.floor(Math.random() * 2);

    this.score += runs;
    const runText = runs === 0 ? "DOT" : `${runs} RUNS`;
    this.showStatus(`${timingMsg}: ${runText}`);
  }

  private handleMiss() {
    this.state = GameState.IDLE;
    this.showStatus("Missed");
  }

  private handleOut() {
    if (this.state === GameState.OUT) return;
    this.state = GameState.OUT;
    this.wickets += 1;
    this.ball.isActive = false;
    this.showStatus("BOWLED!");
    setTimeout(() => this.state = GameState.IDLE, 1000);
  }

  private showStatus(msg: string) {
    this.lastStatus = msg;
    this.onScoreChange(this.score, msg);
  }

  public getWickets() { return this.wickets; }
  public resize() { this.engine.onResize(); }
  public cleanup() { this.engine.stop(); }
}
