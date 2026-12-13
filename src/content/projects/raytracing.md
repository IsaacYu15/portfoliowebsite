As someone who learned programming by making video games, I’ve always been fascinated by how things are actually rendered. I started with *[Ray Tracing in One Weekend](https://raytracing.github.io/books/RayTracingInOneWeekend.html)* to build a basic raytracer in C++, but ended up going down a rabbit hole exploring ray–triangle intersections, matrix transformations, and multithreaded rendering.

For the sake of simplicity, I’ll give a high-level overview of a raytracer, but if you like math or graphics, you should check out my [notes](https://hungry-tray-2e2.notion.site/RAYTRACING-FROM-SCRATCH-4053ea725f994ca787ef0a7a890eeb55)!

```project-media
{
  "layout": "grid",
  "images": [
    {
      "src": "./project-media/raytracing/notes-triangle-test.png",
      "alt": "Handwritten diagrams using cross products and normals to test whether a point lies inside a triangle"
    },
    {
      "src": "./project-media/raytracing/notes-intersection-solution.png",
      "alt": "Handwritten ray-triangle intersection derivation using determinants and scalar triple products"
    },
    {
      "src": "./project-media/raytracing/notes-sphere.png",
      "alt": "Handwritten ray-sphere intersection derivation reducing the sphere equation to a quadratic"
    },
    {
      "src": "./project-media/raytracing/notes-moller-trumbore.png",
      "alt": "Handwritten Möller–Trumbore notes explaining barycentric coordinates, Cramer's rule, and determinants"
    }
  ]
}
```

## Building the renderer

At its core, the raytracer works by sending rays from the camera through pixels on a virtual viewport: a 2D plane representing the camera’s view of the scene. Each ray has an origin and a direction. When a ray intersects an object, the object’s material determines how it scatters and how much light it contributes to the final pixel colour. Repeating this process across the image turns a 3D scene into these wonderful 2D renders! Early renders were written directly to PPM files.

```project-media
{
  "layout": "row",
  "images": [
    {
      "src": "./project-media/raytracing/first-sphere.png",
      "alt": "A flat red circle marking ray intersections with the first sphere",
      "caption": "The first ray–sphere intersections.",
      "size": "square"
    },
    {
      "src": "./project-media/raytracing/surface-normals.png",
      "alt": "Sphere coloured by its surface normals above a green ground plane",
      "caption": "Visualizing surface normals.",
      "size": "square"
    },
    {
      "src": "./project-media/raytracing/diffuse-material.png",
      "alt": "A dark diffuse sphere casting a shadow on a ground plane",
      "caption": "An early diffuse material.",
      "size": "square"
    },
    {
      "src": "./project-media/raytracing/lambert-gamma.png",
      "alt": "A softly shaded grey sphere and its shadow",
      "caption": "Lambert shading and gamma correction.",
      "size": "square"
    },
    {
      "src": "./project-media/raytracing/fuzzy-metal.png",
      "alt": "Three spheres with reflective and fuzzy metal surfaces",
      "caption": "Metal and fuzzy reflections.",
      "size": "square"
    }
  ]
}
```

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/raytracing/sphere-scene.png",
      "alt": "Reflective spheres surrounded by colourful smaller spheres with depth of field",
      "caption": "Bringing the camera, materials, reflections, and depth of field together.",
      "size": "wide"
    }
  ]
}
```

## Rendering triangles

To determine whether a ray intersects a triangle, I used the Möller–Trumbore intersection algorithm. It solves for the parameter along the ray and two barycentric coordinates, `u` and `v`. The intersection lies inside the triangle when `u >= 0`, `v >= 0`, and `u + v <= 1`. Equivalently, the point is a weighted combination of the triangle’s three vertices, with non-negative weights that add up to one. Once I was able to render a single triangle, I could render a cube and then triangulated meshes from `.obj` files exported from Blender. This was super exciting because it meant we could now render anything!

```project-media
{
  "layout": "row",
  "images": [
    {
      "src": "./project-media/raytracing/first-triangle-2x.png",
      "alt": "Two coloured triangles forming a diamond",
      "size": "wide"
    },
    {
      "src": "./project-media/raytracing/obj-cube-2x.png",
      "alt": "A cube mesh with faces shaded in different colours",
      "size": "wide"
    }
  ]
}
```

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/raytracing/crisp-metal-monkey.png",
      "alt": "A reflective monkey mesh with sharply defined triangular faces",
      "size": "square"
    }
  ]
}
```

## Transformation system

From there, I introduced a transformation system by applying matrix operations to a mesh’s vertices, letting me scale, translate, and rotate objects. To do this properly, I had to consider coordinate systems (e.g., ensuring objects scale around their own origin rather than the world’s origin) as well as the order of operations. I was taking linear algebra at school around the same time, so it was pretty neat to put some of the math I was learning in class into practice!

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/raytracing/transformations.png",
      "alt": "Five coloured cubes with different rotations and scales"
    }
  ]
}
```

## Lighting

I also experimented with an extensible, object-oriented lighting system supporting emissive materials, point lights, and spotlights. For point lights and spotlights, I explored inverse-square attenuation, spotlight falloff, and checks for objects blocking the path to a light. Taking inspiration from anti-aliasing, I randomly offset the light’s position for each sample to approximate a larger light source and soften the shadows. It produced some beautiful results, and I love how the highlights, midtones, shadows, and reflected light bring out each sphere’s shape.

The image below demonstrates, from left to right, the effects of a white emissive material, a blue spotlight, and a pink spotlight.

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/raytracing/lighting-showcase.png",
      "alt": "Four coloured spheres illuminated by a white emissive panel and coloured lights",
      "caption": "Experiments with emissive surfaces, point lights, and spotlights."
    }
  ]
}
```

## Multithreaded rendering

Since each pixel’s colour can be calculated independently, I split rendering across multiple threads. Each worker writes to a separate set of pixels in a shared image buffer, which is passed to the ImGui interface once all workers finish. To compare performance, I rendered the scene shown here at 1,200 pixels wide and 25 samples per pixel:

- 1 thread: ~**10.38 seconds**.
- 12 threads where each worker takes a contiguous chunk of the image: ~**3.12 seconds**.
- 12 threads where each worker takes alternating rows (e.g., worker `i` renders rows `i`, `i + 12`, `i + 24`, and so on): ~**2.81 seconds**.

```project-media
{
  "layout": "split",
  "side": "right",
  "images": [
    {
      "src": "./project-media/raytracing/multithreading-test.png",
      "alt": "Multithreading test render of four coloured spheres on a grey ground plane"
    }
  ]
}
```

Assigning alternating rows was more efficient because it spread the expensive parts of this scene across workers (imagine being the one unlucky worker forced to render all four spheres by yourself!). This made rendering ~**3.7× faster** than the single-threaded version. It’s also a neat reminder that adding threads alone isn’t enough — how you distribute the work matters too!

## Keep exploring
I hope you found that as interesting as I did! If you’re interested in the full derivations and my handwritten math notes, check out my [learning notes](https://hungry-tray-2e2.notion.site/RAYTRACING-FROM-SCRATCH-4053ea725f994ca787ef0a7a890eeb55).
