# 🐷 Pig Game

A two-player dice game in the browser, built with plain HTML, CSS and JavaScript.

## How to play

- On your turn, roll the dice as many times as you like. Each roll adds to your **current** score.
- Roll a **1** and you lose the current score, and it's the other player's turn.
- **Hold** to bank your current score and pass the turn.
- The first player to reach the target score (100 by default) wins.

## Features

- Choose the target score and rename the players (click a name)
- Win tally that is saved between visits
- Progress bars, status messages and a dice roll animation
- Keyboard shortcuts: `R` roll, `H` hold, `N` new game
- Responsive layout for desktop, tablet and phone

## Running it

Open `index.html` in a browser. Nothing needs to be installed.

Or, with Node.js installed, use the Parcel dev server:

```bash
npm install
npm start          # dev server
npm run build      # production build in ./dist
```

## Project structure

```
pig-game/
├── index.html           # Page markup
├── css/
│   └── style.css        # Styles, including the responsive layout
├── js/
│   └── script.js        # Game logic
├── images/
│   └── dice-1…6.png     # Dice faces
├── docs/
│   └── pig-game-flowchart.png   # Game flow diagram
├── package.json         # Parcel scripts
└── README.md
```

## Game flow

![Pig Game flowchart](docs/pig-game-flowchart.png)
