I LOVE fish and the way they move and interact with the world. This curiosity led me to develop a mini tech-art tool that allows you to simulate schools of fish!

## Craig Reynolds' flocking model

Each fish (or boid) follows four simple rules:

- **Alignment:** steer in the same direction as neighbouring boids.
- **Cohesion:** move towards the local group's centre.
- **Avoidance:** steer away from nearby boids to reduce collisions.
- **Bounding:** turn back towards the centre when approaching the simulation's limits.

Each behaviour's influence is adjusted by a weighting coefficient, and each boid only considers neighbours within its field of view and the relevant distance threshold. Although each boid thinks on its own, "flocking" behaviour emerges in a natural and amazing way!

In addition, I implemented a simple obstacle avoidance algorithm where each boid raycasts along its proposed heading. If it detects an obstacle, it reflects its heading about the hit surface's normal and interpolates its rotation for a smoother turn.

```project-media
{
  "layout": "split",
  "side": "right",
  "images": [
    {
      "src": "./project-media/flocking-model/boid-rules.png",
      "alt": "Diagram of flocking rules: collision avoidance, velocity matching, and flock centering",
      "fit": "contain"
    }
  ]
}
```

<!-- section -->

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/flocking-model/flocking-model.mp4",
      "alt": "Demo of simulated fish schooling and navigating around obstacles"
    }
  ]
}
```