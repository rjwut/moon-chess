import { Audio } from './audio.js';
import { BoardUi } from './board-ui.js';
import { Bot } from './bot.js';
import { ConfigUi } from './config-ui.js';
import { MoonChess } from './engine.js';
import { ToggleButton } from './toggle-button.js';

const END_GAME_STATES = {
  [MoonChess.Keys.X]: { key: 'lose', message: 'Columbina wins!' },
  [MoonChess.Keys.O]: { key: 'win', message: 'The Traveler wins!' },
  [MoonChess.Keys.EMPTY]: { key: 'draw', message: 'Draw' },
};

const IDLE_DELAY_MS = 15_000;
const STARE_DELAY_MS = 5_000;
const BOT_MOVE_DELAY_MS = 2_000;
const PLAY_VO_CHANCE = 0.3;
const LEGAL_NOTICE = `Genshin Impact images and audio are © HoYoverse. All rights reserved.
Used in compliance with HoYoverse's fan content policy.
HoYoverse and Genshin Impact are trademarks, services marks, or registered trademarks of HoYoverse.`;

/**
 * The main UI management class.
 */
class Ui {
  #audio;
  #boardUi;
  #bot;
  #configUi;
  #statusEl;
  #engine;
  #commentTimer;

  /**
   * Initializes the UI.
   *
   * @param {HTMLDocument} doc the HTML document
   */
  constructor(doc) {
    this.#boardUi = new BoardUi(doc.querySelector('.board'), index => {
      this.#clearPendingComment();
      this.#move(index);
    });
    this.#configUi = new ConfigUi(doc.querySelector('.config'), config => {
      this.#start(config);
    });
    this.#audio = new Audio(doc.querySelector('.talk .subtitles'));
    new ToggleButton(
      doc.querySelector('.music-toggle'),
      this.#audio,
      'bgMusicMuted'
    );
    new ToggleButton(
      doc.querySelector('.speech-toggle'),
      this.#audio,
      'voMuted'
    );
    this.#statusEl = doc.querySelector('.status');
    const avatar = doc.querySelector('.avatar img');
    avatar.addEventListener('mouseover', () => {
      this.#setPendingComment('stare', STARE_DELAY_MS);
    });
    avatar.addEventListener('mouseout', () => {
      this.#clearPendingComment();
    });
    doc.querySelector('.legal').addEventListener('click', () => {
      window.alert(LEGAL_NOTICE);
    });
  }

  /**
   * Invoked when the player clicks the "Start" button.
   *
   * @param {Object} config the configuration, as produced by `ConfigUi`
   */
  #start(config) {
    this.#configUi.hidden = true;
    this.#statusEl.classList.remove('show');
    this.#boardUi.clear();
    this.#engine = new MoonChess({
      maxMovesPerPlayer: config.maxMovesPerPlayer,
      startingPlayer: config.startingPlayer,
    });
    this.#bot = new Bot(this.#engine, config.strength, index => {
      this.#move(index);
    });
    this.#audio.enqueue('start');
    this.#nextMove();
  }

  /**
   * Updates the game state and UI in response to a player move.
   *
   * @param {number} index the index of the square played by the current player
   */
  #move(index) {
    const player = this.#engine.toPlay;
    const removed = this.#engine.play(index);
    this.#boardUi.setSquare(index, player);

    if (this.#engine.winner !== null) {
      this.#boardUi.disabled = true;
      const endState = END_GAME_STATES[this.#engine.winner];
      this.#statusEl.textContent = endState.message;
      this.#statusEl.classList.add('show');
      this.#audio.enqueue(endState.key, 'end');
      this.#configUi.hidden = false;
    } else {
      if (removed !== null) {
        this.#boardUi.clearSquare(removed);
      }

      const waning = this.#engine.toBeRemoved;

      if (waning !== null) {
        this.#boardUi.setWaning(waning);
      }

      if (player === MoonChess.Keys.O && Math.random() < PLAY_VO_CHANCE) {
        this.#audio.enqueue('play');
      }

      this.#nextMove();
    }
  }

  /**
   * Sets up for the next move.
   */
  #nextMove() {
    const travelerTurn = this.#engine.toPlay === MoonChess.Keys.O;
    this.#boardUi.disabled = !travelerTurn;

    if (travelerTurn) {
      this.#setPendingComment('idle', IDLE_DELAY_MS);
    } else {
      setTimeout(() => {
        this.#bot.move();
      }, BOT_MOVE_DELAY_MS);
    }
  }

  /**
   * Make Columbina say something after a delay.
   *
   * @param {string} key the key for the comment type to say
   * @param {number} delayMs the delay in milliseconds
   */
  #setPendingComment(key, delayMs) {
    this.#clearPendingComment();
    this.#commentTimer = setTimeout(() => {
      this.#audio.enqueue(key);
    }, delayMs);
  }

  /**
   * Clears any pending comment timer.
   */
  #clearPendingComment() {
    clearTimeout(this.#commentTimer);
  }
}

new Ui(document);
