I LOVE spiders and the way they move and interact with the world. Around this time, I was watching Codeer develop a game with procedurally animated creatures. Rather than playing a fixed animation, procedural animation generates movement in real time, allowing creatures to respond to the terrain beneath them. I loosely followed [Codeer's video on procedural animation](https://www.youtube.com/watch?v=e6Gjhr1IP6w) as the basis for this project (the screenshots in the section below are from his video).

## Procedural animation

1. **Solving leg geometry:** I started with a simple two-bone IK-style solver rather than a general-purpose IK system. The Pythagorean theorem gives the knee's offset from the midpoint between the hip (where the leg starts from the body) and foot, while a cross product determines the bend direction.
2. **Step location:** A downward raycast locates where the foot should step next on the terrain. When the distance between that position and the foot becomes too large, the spider takes a step. The step follows a quadratic Bézier curve to create an arcing motion.
3. **Add more legs:** When adding more legs, I offset their stepping motion in a zigzag arrangement to encourage alternating steps.
4. **Body:** The average foot height sets the body's height above the ground, while the average left/right and front/back foot positions determine its tilt. A small sine-wave offset adds breathing and sway.

By following these rules, each leg independently makes its own decisions, but collectively they give the spider the ability to walk over uneven terrain!

```project-media
{
  "layout": "split",
  "side": "right",
  "images": [
    {
      "src": "./project-media/procedural-animation/leg-solver.png",
      "alt": "Two-segment spider leg with a raised knee in Unity"
    },
    {
      "src": "./project-media/procedural-animation/raycast-target.png",
      "alt": "Spider leg raycast target positioned on curved terrain"
    },
    {
      "src": "./project-media/procedural-animation/full-body.png",
      "alt": "Full procedural spider prototype standing on uneven terrain"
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
      "src": "./project-media/procedural-animation/walking-terrain.mp4",
      "alt": "Demo of the procedural spider walking across uneven terrain",
      "size": "wide"
    },
    {
      "src": "./project-media/procedural-animation/walking-ball.mp4",
      "alt": "Demo of the procedural spider walking around a ball",
      "size": "wide"
    }
  ]
}
```
