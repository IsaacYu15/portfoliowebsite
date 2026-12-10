Over the school term, Spark (my friend!!) and I were obsessed with Balatro, so we decided to build a more immersive (and addictive) way to play it. We projected the game onto a table, letting you play the game with your hands while LED strips around the table react to in-game events. Spark did all the lighting and projection mapping while I handled the software integrations. Check out [his blog](https://www.spark-mark.com/laboratory/gesture-controlled-balatro) too!

## Gesture controls

```project-media
{
  "layout": "split",
  "side": "right",
  "images": [
    {
      "src": "./project-media/gesture-controlled-gaming/spark-click-2.mp4",
      "alt": "Playing Balatro on the projected table with hand gestures"
    }
  ]
}
```

I started by forking an open-source hand tracking project built on Python, OpenCV, and MediaPipe. We hung a webcam on the ceiling and tracked your index finger to move the cursor, and its distance to your thumb to turn pinches into clicks.

Getting the clicks to register consistently was a bit of a challenge at first. As tracking landmarks on a finger can be jittery, I smoothed the result over a few frames. Moreover, projections look better in a dim room, but that also made it hard for the camera to track gestures. To fix this, we shined a light parallel to and just above the table's surface, lighting up your hand without washing out the game projected below it.

## Lighting up the table

```project-media
{
  "layout": "split",
  "side": "left",
  "images": [
    {
      "src": "./project-media/gesture-controlled-gaming/spark-click-1.mp4",
      "alt": "The LED strips around the table reacting as the game is played"
    }
  ]
}
```

The table itself came from one of Spark's previous projects, a DMX-controllable mahjong table lined with LED strips. We noticed that his lighting software (ENTTEC's ELM) had a web API for triggering lighting animations. So Spark designed a set of animations for clicking and different in-game events, and we triggered them on the table through this API. This let us fire a pulse animation every time the user clicked.

## Connecting the table to Balatro

We also wanted to play different animations based on in-game events. To retrieve this data, we used [SMODS (Steamodded)](https://github.com/Steamodded/smods), the open-source modding framework for Balatro, and added a custom legendary Joker named Derek!

Derek listens for in-game events like entering the shop, opening a booster pack, and scoring a hand. When these events occur, Derek adds a lighting event into the game's animation queue. As your score climbs higher and higher, we also had Derek cheer you on with "OK!", "NICE!", "WOAH!", "BIGG!", "HUGE!", and finally "WOOOOW!!!".

```project-media
{
  "layout": "row",
  "images": [
    {
      "src": "./project-media/gesture-controlled-gaming/derek-joker.png",
      "alt": "Derek, our custom Joker card: a hand-drawn smiling face holding a mahjong tile",
      "fit": "contain"
    },
    {
      "src": "./project-media/gesture-controlled-gaming/spark-score.mp4",
      "alt": "The table's LED strips flashing faster and brighter as a played hand's score climbs",
      "size": "wide"
    }
  ]
}
```

## Demo day

We demoed the table at Socratica's end-of-term event to ~100 people. It was super fun watching people play!

```project-media
{
  "layout": "row",
  "images": [
    {
      "src": "./project-media/gesture-controlled-gaming/spark-photo-2.jpg",
      "alt": "Spark and Isaac giving thumbs up beside the glowing table at the demo",
      "size": "wide"
    },
    {
      "src": "./project-media/gesture-controlled-gaming/demo-table.jpg",
      "alt": "A visitor playing Balatro with hand gestures on the glowing table at the demo",
      "size": "wide"
    }
  ]
}
```
