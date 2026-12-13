Being a frontend developer for Hack the North (Canada's largest hackathon!) was one of the most rewarding volunteer experiences I've ever had. In addition to working on a hackathon I used to participate in, I loved working with a team that was equally as passionate as I was. Here are some things that I worked on!

```project-media
{
  "layout": "split",
  "side": "right",
  "images": [
    {
      "src": "./project-media/hack-the-north/team.jpeg",
      "alt": "Hack the North teammates posing together on the steps outside a university building",
      "fit": "contain"
    }
  ]
}
```

## hackthenorth.com

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/hack-the-north/static-hero.mp4",
      "alt": "Hack the North's animated hero with its campfire scene and glowing fireflies",
      "size": "wide",
      "fit": "contain"
    }
  ]
}
```

My focus for our "main site" was the animated hero, and my favourite detail here is the fireflies! Rather than keyframing their flight paths, I parameterized their x and y coordinates as functions of time and a circle's radius. The radius then varies with a combination of sine waves, creating smooth, wandering motion. Each firefly gets its own radius, frequency, direction, and phase, with configurable speed and colour. The animation is optimized by updating through `requestAnimationFrame` and Framer Motion values, avoiding the need to trigger a React state update for every frame. In addition to my work on the hero section, I contributed to the statistics section, parallax backgrounds, and the transition from vertical to horizontal scrolling.

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/hack-the-north/static-site-rocks.mp4",
      "alt": "The rock-themed statistics section and scroll transition on Hack the North's website",
      "size": "wide",
      "fit": "contain"
    }
  ]
}
```

## apply.hackthenorth.com

Here, I led a team of 5 developers to launch the application portal, which handled thousands of applications. I also implemented the application, survey, and various shared components.

To improve our team's ability to work together, I developed a shared interface that standardizes how we define the biome the user was assigned (Nature, Crystal, or Mystical). I built reusable realm-aware styling primitives, such as a typed realm identifier, semantic colour tokens, and helper functions. The application then reads the assigned realm from the response context, which shared components (e.g., inputs, dropdowns, and hover states) use to define their colours. As such, this abstraction gave us a standardized way to style things in different themes.

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/hack-the-north/mine-hackerapps.png",
      "alt": "The application form in the purple Crystal realm, with angular rock scenery and glowing borders",
      "size": "wide"
    }
  ]
}
```

```project-media
{
  "layout": "row",
  "images": [
    {
      "src": "./project-media/hack-the-north/mythic-hackerapp.png",
      "alt": "The same application form in the blue Mystical realm, with light rays and glowing details",
      "size": "wide"
    },
    {
      "src": "./project-media/hack-the-north/nature-hackerapps.png",
      "alt": "The same application form in the green Nature realm, with forest scenery and warm glowing details",
      "size": "wide"
    }
  ]
}
```

## my.hackthenorth.com

I also polished and shipped our internal volunteer tool. Most notably, I built the shift-calendar experience and improved scheduling workflows. The calendar uses a greedy approach (LeetCode 252 😔) to place non-overlapping shifts of the same category in the same column. Additionally, I refined a few panels that allow organizers and volunteers to register or unregister for shifts, check capacity, time conflicts, and shift requirements, and edit shifts.

```project-media
{
  "layout": "full",
  "images": [
    {
      "src": "./project-media/hack-the-north/shift-schedule-calendar.png",
      "alt": "Organizer shift calendar preview with duration-proportional setup, check-in, and lunch service cards, registration counts, and category filters",
      "size": "wide"
    }
  ]
}
```

```project-media
{
  "layout": "row",
  "images": [
    {
      "src": "./project-media/hack-the-north/view-shift-schedule.png",
      "alt": "Organizer shift-details modal in a local preview, showing venue setup timing, location, required volunteers, completion status, and assignment controls",
      "size": "wide"
    },
    {
      "src": "./project-media/hack-the-north/shift-edit.png",
      "alt": "Organizer shift-editing form showing start and end times, location, shift lead, role, supplementary category, and preferred volunteer counts",
      "size": "wide"
    }
  ]
}
```
