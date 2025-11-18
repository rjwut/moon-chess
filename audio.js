/**
 * Voiceover audio clips, grouped by event type
 */
const Clips = {
  draw: [ // the game ended in a draw
    'Mm... The moons wax and wane in an endless cycle...',
    'It seems both sets of moons refuse to be eclipsed.',
    'Are we... heading for a tie?',
  ],
  end: [ // the game has ended
    'Thank you, I enjoyed that a lot.',
  ],
  idle: [ // the player's hasn't made a move for a while
    'Ah, you weigh your decisions carefully before making them, I see. Take your time — we have plenty of that, after all.',
    'Did you forget how to place your moons in the night sky? Shall I help you?',
    'You don\'t like this game? Hm... I find it quite amusing myself.',
  ],
  lose: [ // the player lost
    'Looks like I won this round.',
    'My three moons are connected.',
    'Mm, this should win it.',
  ],
  play: [ // Columbina is making her move
    'Perhaps... Like this?',
    'Hmm, let me think...',
    'Oh...',
    'Moons... Moons...',
    'How about here?',
  ],
  stare: [ // the player hovers the mouse over Columbina's avatar for a while
    'Mm? Are you staring at me? Your gaze is not subtle.',
    'You\'re staring... Is the truth of the moons written on my face?',
    'The board\'s over there, by the way...',
  ],
  start: [ // the game has started
    'Alright, then.',
  ],
  win: [ // the player won
    'Hm, your moons are aligned.',
    'The night sky is yours.',
    'Ah... I must have... slipped up somewhere.',
  ],
};

/**
 * The audio management system. This class handles background music and voiceover playback.
 */
class Audio {
  #activated;
  #banks;
  #voEl;
  #bgMusicEl;
  #bgMusicMuted;
  #subtitleEl;
  #queue;
  #voPlaying;

  /**
   * Initializes the audio system.
   *
   * @param {HTMLDivElement} subtitleEl the element to display subtitles in
   */
  constructor(subtitleEl) {
    this.#activated = false;
    this.#banks = new Map(
      Object.entries(Clips).map(
        ([ key, def ]) => [ key, new AudioBank(key, def) ]
      )
    );
    const doc = subtitleEl.ownerDocument;
    this.#voEl = createAudioElement(doc);
    this.#bgMusicEl = createAudioElement(doc);
    this.#bgMusicEl.volume = 0.1;
    this.#bgMusicEl.loop = true;
    this.#subtitleEl = subtitleEl;
    this.#queue = [];
    this.#bgMusicMuted = false;
    this.#voPlaying = false;
    this.#voEl.addEventListener('ended', () => this.#playNext());
    const timer = setInterval(() => {
      if (navigator.userActivation.hasBeenActive) {
        clearInterval(timer);
        this.#onUserActivation();
      }
    }, 250);
  }

  /**
   * @returns {boolean} whether background music is muted
   */
  get bgMusicMuted() {
    return this.#bgMusicMuted;
  }

  /**
   * @param {boolean} value whether background music is muted
   */
  set bgMusicMuted(value) {
    this.#bgMusicMuted = value;

    if (value) {
      this.#bgMusicEl.pause();
    } else {
      this.#bgMusicEl.play();
    }
  }

  /**
   * @returns {boolean} whether voiceover audio is muted
   */
  get voMuted() {
    return this.#voEl.muted;
  }

  /**
   * @param {boolean} value whether voiceover audio is muted
   */
  set voMuted(value) {
    this.#voEl.muted = value;
  }

  /**
   * Enqueues new voiceover clips to play. A random clip is selected from each audio bank identified
   * by the given keys and enqueued in order. If no voiceover is currently playing, playback starts
   * immediately. Otherwise, the clips are queued to play after the all previously enqueued clips
   * have finished playing.
   *
   * The valid keys are:
   *
   * - `'draw'`: The game ended in a draw
   * - `'end'`: The game has ended
   * - `'idle'`: The player hasn't made a move for a while
   * - `'lose'`: The player lost
   * - `'play'`: Columbina is making her move
   * - `'stare'`: The player hovers the mouse over Columbina's avatar for a while
   * - `'start'`: The game has started
   * - `'win'`: The player won
   *
   * Note that due to browser autoplay policies, the audio system will not attempt to play any audio
   * until the user has interacted with the document for the first time.
   *
   * @param {...any} keys keys identifying the audio banks to enqueue clips from
   */
  enqueue(...keys) {
    if (!this.#activated) {
      return; // user hasn't activated the page yet, so the audio won't play anyway
    }

    this.#queue.push(...keys);

    if (!this.#voPlaying) {
      this.#playNext();
    }
  }

  /**
   * Invoked when the user interacts with the document for the first time. We don't attempt to play
   * any audio before this event due to browser autoplay policies. Once the document is activated,
   * we start the background music and allow voiceover playback.
   */
  #onUserActivation() {
    this.#activated = true;
    this.#bgMusicEl.src = 'audio/bgmusic.mp3';

    if (!this.#bgMusicMuted) {
      this.#bgMusicEl.play();
    }
  }

  /**
   * Dequeues the next audio key if any, selects a random clip from the corresponding bank, and
   * plays it.
   */
  #playNext() {
    if (this.#queue.length === 0) {
      this.#voPlaying = false;
      this.#subtitleEl.textContent = '';
      return;
    }

    this.#voPlaying = true;
    const key = this.#queue.shift();
    const line = this.#banks.get(key).next();

    if (line) {
      this.#voEl.src = line.filename;
      this.#voEl.play();
      this.#subtitleEl.textContent = line.subtitle;
    } else {
      this.#playNext();
    }
  }
}

/**
 * A bank of voiceover clips associated with a single event type. Clips are played in random order,
 * and reshuffled when all clips have been played.
 */
class AudioBank {
  #clips;
  #index;

  /**
   * Creates a new `AudioBank` instance.
   *
   * @param {string} key the event key associated with this `AudioBank`
   * @param {string[]} subtitles the subtitles for each clip in this `AudioBank`
   */
  constructor(key, subtitles) {
    this.#clips = subtitles.map((subtitle, i) => new Clip(key, i, subtitle));
    shuffle(this.#clips);
    this.#index = 0;
  }

  /**
   * Retrieves the next `Clip` to play
   *
   * @returns {Clip} the next clip to play
   */
  next() {
    const clip = this.#clips[this.#index++];

    if (this.#index === this.#clips.length) {
      shuffle(this.#clips);
      this.#index = 0;
    }

    return clip;
  }
}

/**
 * A single voiceover audio clip.
 */
class Clip {
  #filename;
  #subtitle;

  /**
   * Creates a new `Clip` instance.
   *
   * @param {string} key the event key associated with this `Clip`
   * @param {number} index the index of this `Clip` within its `AudioBank`
   * @param {string} subtitle the subtitle text for this `Clip`
   */
  constructor(key, index, subtitle) {
    this.#filename = `audio/${key}${index}.ogg`;
    this.#subtitle = subtitle;
  }

  /**
   * @returns {string} the name of this `Clip`'s audio file
   */
  get filename() {
    return this.#filename;
  }

  /**
   * @returns {string} the subtitle text of this `Clip`
   */
  get subtitle() {
    return this.#subtitle;
  }
}

/**
 * Creates a new `HTMLAudioElement` and appends it to the given document's body.
 *
 * @param {HTMLDocument} doc the document to create the audio element in
 * @returns {HTMLAudioElement} the created audio element
 */
const createAudioElement = doc => {
  const audioEl = doc.createElement('audio');
  doc.body.appendChild(audioEl);
  return audioEl;
};

/**
 * Shuffles the given array in place.
 *
 * @param {Array} arr the array to shuffle
 */
const shuffle = arr => {
  for (let i = arr.length - 1; i >= 1; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
};

export { Audio };
