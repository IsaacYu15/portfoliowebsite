## Why build a raytracer?

After spending time making games, I wanted to understand more of what happens inside the tools I use. Rendering in engines like Unreal, or in a 3D modelling tool like Maya, had felt like a black box.

This project is an attempt to open that box: a raytracing framework built from scratch, with renders documenting each stage of the process.

## Starting with intersections and materials

The first building blocks were rays, sphere intersections, and materials. The project's renders explore Lambert, glass, and metal materials, making it possible to compare how different surfaces change the same scene.

At its simplest, a ray can be described as:

```text
position(t) = origin + t * direction
```

Finding a surface along that ray is only one part of the renderer. The material then determines how that surface contributes to the image.

## Moving beyond spheres

Rotation and scaling matrices made it possible to transform objects in a scene. From there, the project expanded to loading triangulated meshes from Blender `.OBJ` files.

The monkey render shown at the top of this page is one of those mesh experiments.

## Experiments with light

The lighting studies combine different kinds of light and material:

- A cube with a white emissive material.
- A blue point light between yellow and green spheres.
- A pink spotlight illuminating a white sphere.

![Lighting experiments with emissive material, a point light, and a spotlight](./project-media/raytracing-lighting.jpg)

These renders are progress snapshots rather than a claim that the renderer is finished. The repository also links to work-in-progress learning notes.

## Under the hood

The source is written in C++ and built with CMake. Its structure separates concerns such as ray generation, geometry, materials, lights, and mathematical utilities.

Blender provides the triangulated OBJ meshes used in the mesh-loading experiments.

## Keep exploring

The implementation, additional renders, and learning notes are in the [RaytracingFromScratch repository](https://github.com/IsaacYu15/RaytracingFromScratch).
