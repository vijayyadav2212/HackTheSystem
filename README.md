# Hack the System

A browser-based hacking puzzle game. Crack passwords, decode signals and get past the firewall across five fictional missions.

**[Play it live](https://hack-the-system-orbit.vercel.app/)**

> Everything runs in a fictional sandbox. No real systems are touched.

## Missions

| # | Mission | Difficulty | Time | XP |
|---|---------|------------|------|----|
| 1 | Password Breach | Easy | 5 min | 100 |
| 2 | Decode Transmission | Easy | 6 min | 150 |
| 3 | Firewall Override | Medium | 6 min | 200 |
| 4 | Data Extraction | Medium | 8 min | 250 |
| 5 | Root Access | Hard | 10 min | 400 |

Each mission unlocks the next.

## Features

- Interactive terminal with command history
- ORBIT, an in-game guide with scripted tips
- Countdown timer, limited attempts and hints
- XP, ranks, achievements, streaks and a daily challenge
- Progress saved in your browser with LocalStorage

## Terminal commands

| Command | What it does |
|---------|--------------|
| `help` | List commands |
| `scan` | List the files in the current stage |
| `inspect <file>` | Read a file |
| `analyze <file>` | Pick out suspicious lines |
| `decode <text>` | Decode Base64 or ROT13 |
| `hint` | Get a hint (lowers your score) |
| `submit <answer>` | Submit your answer |
| `clear` | Clear the screen |

Use the arrow keys for command history and `Ctrl+L` to clear.

## Scoring

Each hint costs 25 XP and each wrong answer costs 15, with a minimum of 10 XP for a win. Five wrong answers end the run. Replays only add XP when you beat your best score.

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS and Zustand, deployed on Vercel.

## Run locally

```bash
git clone https://github.com/YOUR_USERNAME/hack-the-system.git
cd hack-the-system
npm install
npm run dev
```

Open http://localhost:3000. To run the game logic tests (Node 22.6 or later):

```bash
npm test
```

## Project structure

```
src/
  app/          pages and routes
  components/   terminal and shared views
  games/        mission data and game engine
  store/        saved progress
tests/          game logic tests
```

## License

[MIT](LICENSE)
