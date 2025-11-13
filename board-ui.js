/**
 * Handles management of the board UI.
 */
class BoardUi {
  #boardEl;
  #squareEls;
  #clickListener;

  /**
   * Initializes the board UI.
   *
   * @param {HTMLDivElement} boardEl the board element
   * @param {Function} clickListener listener to invoke when a square is clicked, passing in the
   * index of the clicked square
   */
  constructor(boardEl, clickListener) {
    this.#boardEl = boardEl;
    this.#squareEls = [ ...this.#boardEl.querySelectorAll('div') ];
    const buildClickListener = (squareEl, index) => {
      squareEl.addEventListener('click', () => {
        this.#onSquareClick(index);
      });
    };
    this.#squareEls.forEach(buildClickListener);
    this.#clickListener = clickListener;
  }

  /**
   * @param {boolean} disabled whether the board should be disabled
   */
  set disabled(disabled) {
    this.#boardEl.classList.toggle('disabled', disabled);
  }

  /**
   * Clears all stones from the board.
   */
  clear() {
    this.#squareEls.forEach(square => {
      square.className = 'empty';
    });
  }

  /**
   * Places a stone in a square.
   *
   * @param {number} index the index of the square to place the stone in
   * @param {string} player the player making the move ('X' or 'O')
   */
  setSquare(index, player) {
    this.#squareEls[index].className = `${player === 'X' ? 'columbina' : 'traveler'} show`;
  }

  /**
   * Sets a stone to waning state, indicating that it will be the next one to be removed.
   *
   * @param {number} index the index of the square containing the stone to set to waning state
   */
  setWaning(index) {
    this.#squareEls[index].classList.add('waning');
  }

  /**
   * Sets a square to be empty.
   *
   * @param {number} index the index of the square to clear
   */
  clearSquare(index) {
    this.#squareEls[index].className = 'empty';
  }

  /**
   * Invoked when a square is clicked. Checks to ensure that the board is not disabled and the
   * square is empty, then invokes the click listener, passing in the index of the clicked square.
   *
   * @param {number} index the index of the clicked square
   */
  #onSquareClick(index) {
    if (this.disabled || this.#squareEls[index].classList.contains('disabled')) {
      return;
    }

    this.#clickListener(index);
  }
}

export { BoardUi };
