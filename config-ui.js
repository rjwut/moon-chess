import { RadioButtons } from './radio-buttons.js';
import { Spinner } from './spinner.js';

const MAX_MOVES_PER_PLAYER_DEFAULT = 10;
const MAX_MOVES_PER_PLAYER_RANGE = [ 3, 50 ];

/**
 * UI for configuring the game.
 */
class ConfigUi {
  #el;

  /**
   * Initializes the configuration UI.
   *
   * @param {HTMLDivElement} el the root element of the configuration UI
   * @param {Function} startCallback the method to invoke when the "Start" button is clicked; will
   * be passed a `Config` instance
   */
  constructor(el, startCallback) {
    this.#el = el;
    const startingPlayerRadios = new RadioButtons(el.querySelector('.starting-player'));
    const maxMovesSpinner = new Spinner(
      el.querySelector('.max-turns'),
      MAX_MOVES_PER_PLAYER_DEFAULT,
      MAX_MOVES_PER_PLAYER_RANGE[0],
      MAX_MOVES_PER_PLAYER_RANGE[1]
    );
    const difficultySpinner = new Spinner(
      el.querySelector('.difficulty'),
      3,
      0,
      4,
      [ 'Random', 'Easy', 'Mid', 'Normal', 'Perfect' ],
    );
    el.querySelector('.start').addEventListener('click', () => {
      startCallback({
        maxMovesPerPlayer: maxMovesSpinner.value,
        startingPlayer: startingPlayerRadios.value,
        strength: difficultySpinner.value / 4,
      });
    });
  }

  /**
   * Shows or hides the configuration UI.
   *
   * @param {boolean} hidden whether the configuration UI is hidden
   */
  set hidden(hidden) {
    this.#el.classList.toggle('hidden', hidden);
  }
}

/**
 * Class representing the game's configuration.
 */
class Config {
  #maxMovesPerPlayer;
  #startingPlayer;
  #strength;

  /**
   * Extracts the configuration values from UI elements.
   *
   * @param {Spinner} maxMovesSpinner the `Spinner` for the max moves per player
   * @param {RadioButtons} startingPlayerRadios the `RadioButtons` for the starting player
   * @param {Spinner} difficultySpinner the `Spinner` for the difficulty
   */
  constructor(maxMovesSpinner, startingPlayerRadios, difficultySpinner) {
    this.#maxMovesPerPlayer = maxMovesSpinner.value;
    this.#startingPlayer = startingPlayerRadios.value;
    this.#strength = difficultySpinner.value / 4;
  }

  /**
   * @returns {number} the maximum number of moves per player
   */
  get maxMovesPerPlayer() {
    return this.#maxMovesPerPlayer;
  }

  /**
   * @returns {string} the starting player (`'colubina'` or `'traveler'`)
   */
  get startingPlayer() {
    return this.#startingPlayer;
  }

  /**
   * @returns {number} the bot's play strength (between `0` and `1`)
   */
  get strength() {
    return this.#strength;
  }
}

export { ConfigUi };
