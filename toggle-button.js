/**
 * A simple control that toggles a CSS class on an element when clicked, along with an associated
 * boolean property on an object. In this case, since it's only used for audio muting controls, the
 * CSS class is hard-coded to `muted`.
 */
class ToggleButton {
  /**
   * Initializes the `ToggleButton`.
   *
   * @param {HTMLElement} element the element to attach the toggle behavior to
   * @param {Object} object the object containing a boolean property to be toggled on click
   * @param {string} property the name of the boolean property to toggle
   */
  constructor(element, object, property) {
    element.addEventListener('click', () => {
      const state = !object[property];
      object[property] = state;
      element.classList.toggle('muted', state);
    });
  }
}

export { ToggleButton };
