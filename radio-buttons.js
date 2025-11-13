/**
 * Handles a group of radio buttons in the config UI. These are implemented as regular `<button>`
 * elements within a single container element for aeshetic reasons.
 */
class RadioButtons {
  #value;

  /**
   * Initializes the radio button group.
   *
   * @param {HTMLElement} container the element containing the radio buttons
   */
  constructor(container) {
    const btns = [ ...container.querySelectorAll('button') ];
    const values = btns.map(btn => btn.dataset.value);
    const buildClickListener = (btn, index) => {
      if (index === 0) {
        btn.classList.add('selected');
        this.#value = values[0];
      }

      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this.#value = values[index];
      });
    };
    btns.forEach(buildClickListener);
  }

  /**
   * @returns {string} the currently selected value
   */
  get value() {
    return this.#value;
  }
}

export { RadioButtons };
