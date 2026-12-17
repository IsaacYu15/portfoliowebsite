As someone who has always been amazed by theme park animatronics, I decided to try building one! However, I quickly found the iteration loop to be quite frustrating. Say you wanted to animate a pair of robot eyes blinking: you would need to write the code to drive each motor to the precise angle and then flash your microcontroller. This meant that every time you wanted to see how an animation looked on the robot eyes, you had to wait at least 1–2 minutes. After many iterations, I decided to create a robotics animation tool.

## Software Architecture

At its core, the solution was to decouple how we iterate on animations from how we execute them. To improve iteration, I built a web app that stores each animation with a one-to-many relationship to keyframe objects describing motion as data for a hardware component (output channels, timestamps, etc.). A JSON `config` column lets us define additional parameters specific to different components. When the user is done iterating on an animation, they simply stream this motion data to the microcontroller powering their animatronic.

```project-media
{
  "layout": "split",
  "side": "right",
  "images": [
    {
      "src": "./project-media/robotics-animator/architecture.png",
      "alt": "Software architecture diagram showing a PostgreSQL database connected to the client UI, which sends HTTP POST and bidirectional WebSocket messages to an ESP8266",
      "fit": "contain"
    }
  ]
}
```

## Hardware Architecture

On the hardware side, I used an ESP8266 and a PCA9685 PWM driver board. As the ESP8266 receives commands from the browser, it talks to the driver over I²C to generate the servo control signals. For power, I used a 12 V, 3 A supply with a buck converter rated for a 5 V, 5 A output, since the servos need a lower voltage than the power supply provides. I chose a buck converter to step down from a higher-voltage, lower-current power supply, so we can scale much better for animatronics controlling hundreds of servos.

```project-media
{
  "layout": "split",
  "side": "left",
  "images": [
    {
      "src": "./project-media/robotics-animator/setup.png",
      "alt": "Animatronic eyes connected to an ESP8266 and PWM driver on a breadboard, with a buck converter supplying the servo power rail"
    }
  ]
}
```

## Interface and Design

Since the robotics animation tool was largely a UX problem, I wanted to create something that felt like a design tool. Similar to Unity, you can use a 3D workspace to arrange virtual components to match the physical robot, select each one to edit its properties (e.g., PWM configuration, output channel), and control its state (e.g., a servo's angle). Additional tools I built include reusable assets and servo calibration tools. I also spent a lot of time in Figma exploring layouts, moodboards, and logo sketches, and building a simple design system.

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/robotics-animator/layout-demo.mp4",
      "alt": "Robotics Animator interface and layout demonstration"
    }
  ]
}
```

```project-media
{
  "layout": "grid",
  "images": [
    {
      "src": "./project-media/robotics-animator/V1.png",
      "label": "Figma Version 1",
      "alt": "Version 1 interface design with a 3D workspace, servo properties, and animation timeline"
    },
    {
      "src": "./project-media/robotics-animator/moodboard.png",
      "alt": "Design moodboard with mechanical references, animation interfaces, and logo explorations"
    },
    {
      "src": "./project-media/robotics-animator/V3.png",
      "label": "Figma Version 3",
      "alt": "Version 3 interface design with a component sidebar, 3D workspace, properties panel, and animation tracks"
    },
    {
      "src": "./project-media/robotics-animator/design-system.png",
      "alt": "Robotics Animator design system"
    }
  ]
}
```

## Animation Timeline and Live Mode

The timeline lets you define a component's behaviour over time using keyframes, which is much more familiar than writing a sequence of motor commands in code. When you play an animation, each animation track is translated into JSON containing each component's state and keyframe timestamps and sent to the microcontroller over HTTP. Alongside that, a bidirectional WebSocket connection lets the microcontroller stream its playback time and play/pause state back to the web app to control the editor's playhead. A fun feature I built on top of this is live mode, where scrubbing the playhead or adding keyframes evaluates the pose in the browser and streams it over WebSockets so the animatronic executes it immediately, letting you iterate on animations in real time!

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/robotics-animator/live-mode.mp4",
      "alt": "Robotics Animator animation timeline and live mode demonstration"
    }
  ]
}
```

## Easing Curves

Easing curves are essential for giving animations character! To add easing curves, I created a cubic Bézier editor with presets and draggable control points, storing only the coordinates of the control points rather than a long list of samples. If we visualize an easing curve on a graph, the x-axis represents normalized elapsed time between two keyframes (`t`) and the y-axis represents the component's state (such as a servo angle). Because Bézier curves are parametric, the x- and y-coordinates on the curve are defined as functions of a parameter `s`, written as `(x(s), y(s))`. Since we always know `t`, the firmware uses Newton–Raphson iteration to guess an `s` where `x(s) = t`, then evaluates `y(s)` to get the corresponding component state at time `t`.

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/robotics-animator/easing-curves.mp4",
      "alt": "Robotics Animator easing curves demonstration"
    }
  ]
}
```

## Some Animations I Made!

```project-media
{
  "layout": "row",
  "images": [
    {
      "src": "./project-media/robotics-animator/annoyance.mp4",
      "label": "Annoyance",
      "alt": "Animatronic eyes expressing annoyance",
      "size": "wide"
    },
    {
      "src": "./project-media/robotics-animator/disbelief.mp4",
      "label": "Disbelief",
      "alt": "Animatronic eyes expressing disbelief",
      "size": "wide"
    }
  ]
}
```
