# Moon Chess

[_Genshin Impact_](https://genshin.hoyoverse.com/) features a quest named [_The Moon Adorning the Night_](https://genshin-impact.fandom.com/wiki/The_Moon_Adorning_the_Night), in which you play a game called Moon Chess against a character named Columbina. Unfortunately, after playing it once, there is at this writing no way to replay it. This repository contains a browser implementation of Moon Chess so that you can play it as many times as you like!

## Features

- Play Moon Chess against Columbina as much as you want!
- Choose who starts first. (In the official game, Columbina always starts first.)
- Change how many turns players have to win before the game is declared a draw. (The official game uses 10 turns per player.)
- Adjustable difficulty for Columbina's AI, from random to perfect play.

## Rules

Moon Chess is a twist on the traditional tic-tac-toe game.

- The game is played on a 3x3 grid of squares.
- Each player has three stones, representing the three moons of the world of Teyvat. Columbina plays with light-colored stones, while the Traveler (played by you) uses dark-colored ones.
- Players take turns placing their stones on empty squares.
- If a player starts their turn with three stones already on the board, their earliest-placed stone is first removed from the board, then placed in the player's desired empty square. The next stone to be removed will slowly fade in and out to indicate which one it is.
- If a player achieves a line of three of their stones (horizontally, vertically, or diagonally), they win.
- If nobody has won after a set number of moves, the game is a draw.

## Options

- **Starting player**: Whether Columbina or the Traveler goes first.
- **Turns/player**: How many turns each player has to win before the game is declared a draw.
- **Difficulty:** How smart Columbina's AI is. At the lowest difficulty level, she chooses moves randomly. At the highest, she cannot be defeated.

## Roadmap

Below is a list of future improvements I'm considering making. There is no guarantee that any will be implemented.

- Add the non-vocal sound effects (if I can find them to download somewhere).
- Permit hotseat PvP play. In PvP mode, Aether and Lumine (the two possible Traveler characters) would be used to represent the two players, rather than Columbina and the Traveler.
- More clearly display whose turn it is (particularly helpful for PvP).
- When playing against Columbina, show the Traveler's image along with Columbina's, and allow the player to choose between Aether and Lumine.

## Legal

_Genshin Impact_ images and audio are © HoYoverse. All rights reserved. Used in compliance with HoYoverse's [fan content policy](https://www.hoyolab.com/article/143107). HoYoverse and _Genshin Impact_ are trademarks, services marks, or registered trademarks of HoYoverse.
