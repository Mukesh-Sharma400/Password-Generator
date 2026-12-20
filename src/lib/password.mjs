export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;

export const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_-+=",
};
export const SET_NAMES = Object.keys(SETS);

const LOOK_ALIKES = /[Il1O0o]/g;

export const DEFAULT_SETTINGS = {
  length: 16,
  sets: SET_NAMES,
  skipLookAlikes: false,
};

/** Settings read from storage, with anything missing or invalid replaced. */
export function cleanSettings(saved) {
  const length = Math.round(Number(saved?.length));
  const sets = SET_NAMES.filter((name) => saved?.sets?.includes?.(name));
  return {
    length:
      length >= MIN_LENGTH && length <= MAX_LENGTH
        ? length
        : DEFAULT_SETTINGS.length,
    sets: sets.length > 0 ? sets : DEFAULT_SETTINGS.sets,
    skipLookAlikes: saved?.skipLookAlikes === true,
  };
}

const alphabets = ({ sets, skipLookAlikes }) =>
  sets.map((name) =>
    skipLookAlikes ? SETS[name].replace(LOOK_ALIKES, "") : SETS[name]
  );

// A secure random whole number below max. Values from the incomplete last
// range are thrown away, because using them would favour some characters.
function randomBelow(max) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

/**
 * A random password with at least one character from every chosen set.
 * Redrawing the whole password until it qualifies keeps every valid password
 * equally likely, unlike placing the required characters by hand.
 */
export function generatePassword(settings) {
  const required = alphabets(settings);
  const pool = required.join("");
  let password;
  do {
    password = Array.from(
      { length: settings.length },
      () => pool[randomBelow(pool.length)]
    ).join("");
  } while (
    !required.every((set) => [...password].some((char) => set.includes(char)))
  );
  return password;
}

export function kindOf(char) {
  if (SETS.numbers.includes(char)) return "number";
  if (SETS.symbols.includes(char)) return "symbol";
  return "letter";
}

const LEVELS = [
  { minBits: 90, id: "best", label: "Very strong" },
  { minBits: 70, id: "strong", label: "Strong" },
  { minBits: 50, id: "fair", label: "Fair" },
  { minBits: 0, id: "weak", label: "Weak" },
];

const GUESSES_PER_SECOND = 1e11;
const UNITS = [
  ["year", 31557600],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

function describeTime(seconds) {
  if (seconds < 1) return "less than a second";
  const [unit, size] = UNITS.find(([, value]) => seconds >= value);
  const count = Math.round(seconds / size);
  if (count >= 1e12) return "over a trillion years";
  const text = new Intl.NumberFormat("en", {
    notation: count >= 1e6 ? "compact" : "standard",
    compactDisplay: "long",
    maximumSignificantDigits: 2,
  }).format(count);
  return `about ${text} ${unit}${count === 1 ? "" : "s"}`;
}

/** Strength from how many passwords these settings could have produced. */
export function getStrength(settings) {
  const poolSize = alphabets(settings).join("").length;
  const bits = settings.length * Math.log2(poolSize);
  const { id, label } = LEVELS.find(({ minBits }) => bits >= minBits);
  // On average, half of all possibilities are tried before the right one.
  return {
    id,
    label,
    time: describeTime(2 ** (bits - 1) / GUESSES_PER_SECOND),
  };
}
