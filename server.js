const express = require("express");
const app = express();
const PORT = 3000;

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// Expanded story fragments pool
const fragments = {
  suspense: [
    "The shadows stretch longer, whispering secrets you can’t quite hear.",
    "A chill runs down your spine as unseen eyes watch you.",
    "Raindrops echo like footsteps in the silence.",
    "Your heartbeat quickens as the shadows shift.",
    "A faint glow flickers in the distance.",
    "The wind carries a whisper you can’t quite catch.",
    "The ground feels unstable beneath your feet.",
    "A sudden laugh echoes, playful yet unsettling.",
    "The walls tremble as if alive.",
    "You sense someone very close, though unseen."
  ],
  adventure: [
    "You push forward, the path opening into a hidden chamber.",
    "A golden glimmer catches your eye from beneath the rubble.",
    "Ancient carvings glow faintly as you pass.",
    "The chamber trembles, revealing a hidden stairway.",
    "A hidden door creaks open to your left.",
    "You find a dusty chest covered in cobwebs.",
    "The chest rattles as if something is inside.",
    "A shadow moves quickly across the cave floor.",
    "You discover ancient carvings on the stone walls.",
    "A golden key lies beneath the carvings."
  ],
  flirt: [
    "She leans closer, her smile daring: 'Are you brave enough to follow me?'",
    "A playful laugh echoes: 'Danger’s more fun when we’re together.'",
    "Her eyes sparkle: 'Maybe the treasure isn’t gold… but me.'",
    "She whispers: 'Stay close, adventurer, I like the way you walk.'",
    "She smirks: 'Curiosity looks good on you.'",
    "Her voice softens: 'You’re braver than most I’ve met.'",
    "She teases: 'Don’t get lost, I’d miss you.'",
    "Her hand brushes yours, lingering just a moment.",
    "She laughs softly: 'Looks like the real prize was finding me here.'",
    "Her gaze lingers: 'I hope you’re not leaving too soon.'"
  ],
  fallback: [
    "The air grows colder as you step forward.",
    "Something about this place feels alive… and waiting.",
    "The rain mixes with whispers you can’t quite catch.",
    "A faint glow flickers in the distance.",
    "The silence feels heavy, pressing against your chest.",
    "The path twists, leading deeper into mystery.",
    "You pause, sensing a choice ahead.",
    "The atmosphere shifts, hinting at secrets nearby.",
    "Your instincts tell you something—or someone—is waiting.",
    "The ground beneath you hums faintly, urging you onward."
  ]
};

let storyProgress = [];
let chosenFragments = [];
let lastLine = null;
let fallbackCount = 0;

function pickFragment(userLine) {
  const line = userLine.toLowerCase();
  if (line.includes("forest") || line.includes("cave")) return fragments.suspense;
  if (line.includes("treasure") || line.includes("key")) return fragments.adventure;
  if (line.includes("kiss") || line.includes("love")) return fragments.flirt;
  return fragments.fallback;
}

function pickNext() {
  // If we’re stuck in fallback too long, shift toward suspense/adventure/flirt
  if (chosenFragments === fragments.fallback) {
    fallbackCount++;
    if (fallbackCount > 2) {
      // After 2 fallback lines, move toward suspense for progression
      chosenFragments = fragments.suspense;
    }
  }

  let next;
  do {
    next = chosenFragments[Math.floor(Math.random() * chosenFragments.length)];
  } while (next === lastLine && chosenFragments.length > 1);
  lastLine = next;
  return next;
}

// Home page
app.get("/", (req, res) => {
  storyProgress = []; // reset
  chosenFragments = [];
  lastLine = null;
  fallbackCount = 0;
  res.render("index");
});

// Start story with user input
app.post("/start", (req, res) => {
  const { userLine } = req.body;
  storyProgress.push(`You: ${userLine}`);
  chosenFragments = pickFragment(userLine);
  res.render("story", { storyProgress });
});

// Continue story
app.post("/enter", (req, res) => {
  if (storyProgress.length >= 12) {
    return res.send("<h1>The story has reached its end!</h1><a href='/'>Restart</a>");
  }

  const nextLine = pickNext();
  storyProgress.push(`Story: ${nextLine}`);

  res.render("story", { storyProgress });
});

// Leave option
app.post("/leave", (req, res) => {
  res.send("<h1>Since you chose to leave here, we are leaving the story.</h1><a href='/'>Restart</a>");
});

app.listen(PORT, () => {
  console.log(`Adventure game running at http://localhost:${PORT}`);
});