import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  MAX_LENGTH,
  MIN_LENGTH,
  cleanSettings,
  generatePassword,
  getStrength,
  kindOf,
} from "@/lib/password.mjs";

const STORAGE_KEY = "password-settings";

const SET_OPTIONS = [
  { name: "upper", label: "Uppercase", sample: "ABC", kind: "letter" },
  { name: "lower", label: "Lowercase", sample: "abc", kind: "letter" },
  { name: "numbers", label: "Numbers", sample: "123", kind: "number" },
  { name: "symbols", label: "Symbols", sample: "#$&", kind: "symbol" },
];

// Only the settings are remembered, never a password.
function loadSettings() {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return cleanSettings(null);
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage is blocked; the settings last until the page closes.
  }
}

export default function Generator() {
  const [settings, setSettings] = useState(loadSettings);
  const [password, setPassword] = useState(() => generatePassword(settings));
  const [copyState, setCopyState] = useState("idle");
  const timer = useRef(null);
  const { length, sets, skipLookAlikes } = settings;
  const strength = getStrength(settings);

  useEffect(() => () => clearTimeout(timer.current), []);

  const regenerate = (next = settings) => {
    setPassword(generatePassword(next));
    setCopyState("idle");
  };

  const update = (changes) => {
    const next = { ...settings, ...changes };
    setSettings(next);
    saveSettings(next);
    regenerate(next);
  };

  const toggleSet = (name) =>
    update({
      sets: sets.includes(name)
        ? sets.filter((item) => item !== name)
        : [...sets, name],
    });

  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(password);
      setCopyState("copied");
      timer.current = setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <Page $level={strength.id}>
      <Title>Password Generator</Title>

      <main>
        <Tiles $size={length <= 20 ? "large" : length <= 36 ? "medium" : "small"}>
          <HiddenText>Password: {password}</HiddenText>
          {[...password].map((char, index) => (
            <Tile key={index} $kind={kindOf(char)} aria-hidden="true">
              {char}
            </Tile>
          ))}
        </Tiles>

        <Summary>
          <Verdict>
            <strong>{strength.label}</strong>
            <span>
              A fast computer would need {strength.time} to guess it.
            </span>
          </Verdict>
          <Buttons>
            <Primary type="button" onClick={copy}>
              {copyState === "copied" ? "Copied" : "Copy password"}
            </Primary>
            <Secondary type="button" onClick={() => regenerate()}>
              New password
            </Secondary>
          </Buttons>
        </Summary>
        <CopyStatus role="status" $visible={copyState === "failed"}>
          {copyState === "copied" && "Password copied"}
          {copyState === "failed" &&
            "Your browser blocked copying. Select the password and copy it yourself."}
        </CopyStatus>

        <Controls>
          <div>
            <LengthLabel htmlFor="length">
              Length <output htmlFor="length">{length}</output>
            </LengthLabel>
            <Slider
              id="length"
              type="range"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={length}
              onChange={(e) => update({ length: Number(e.target.value) })}
            />
          </div>

          <fieldset>
            <legend>Characters</legend>
            <Options>
              {SET_OPTIONS.map(({ name, label, sample, kind }) => {
                const checked = sets.includes(name);
                return (
                  <Option key={name}>
                    <input
                      type="checkbox"
                      checked={checked}
                      // At least one set has to stay on.
                      disabled={checked && sets.length === 1}
                      onChange={() => toggleSet(name)}
                    />
                    <span>{label}</span>
                    <Sample $kind={kind} aria-hidden="true">
                      {sample}
                    </Sample>
                  </Option>
                );
              })}
              <Option>
                <input
                  type="checkbox"
                  checked={skipLookAlikes}
                  onChange={() => update({ skipLookAlikes: !skipLookAlikes })}
                />
                <span>Skip look-alikes, such as l, 1, O and 0</span>
              </Option>
            </Options>
          </fieldset>
        </Controls>
      </main>

      <Footer>
        Made in your browser and never sent anywhere. By{" "}
        <a href="https://mukesh-sharma.vercel.app/">Mukesh Sharma</a>
      </Footer>
    </Page>
  );
}

// The page colour follows the strength, which is also written out in words.
const LEVEL_COLORS = {
  weak: "#96291b",
  fair: "#7a4f00",
  strong: "#42591a",
  best: "#0d5a41",
};

const KIND_COLORS = { letter: "#12211b", number: "#0a4fc4", symbol: "#b3261e" };

const Page = styled.div`
  min-height: 100dvh;
  padding: 32px max(24px, calc((100% - 1080px) / 2));
  display: flex;
  flex-direction: column;
  background: ${({ $level }) => LEVEL_COLORS[$level]};
  transition: background 0.4s;
  main {
    flex: 1;
  }
  @media (max-width: 600px) {
    padding: 20px 16px;
  }
`;

const Title = styled.h1`
  margin: 0 0 40px;
  font-size: 1.25rem;
  font-weight: 700;
  @media (max-width: 600px) {
    margin-bottom: 24px;
  }
`;

const TILE_WIDTHS = { large: "82px", medium: "62px", small: "46px" };
const PHONE_TILE_WIDTHS = { large: "52px", medium: "40px", small: "32px" };

// The minimum height covers common lengths, so the controls don't jump about.
const Tiles = styled.div`
  --tile: ${({ $size }) => TILE_WIDTHS[$size]};
  min-height: 240px;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-end;
  gap: 8px;
  @media (max-width: 600px) {
    --tile: ${({ $size }) => PHONE_TILE_WIDTHS[$size]};
    min-height: 220px;
    gap: 5px;
  }
`;

const Tile = styled.span`
  width: var(--tile);
  height: calc(var(--tile) * 1.3);
  display: grid;
  place-items: center;
  border-radius: calc(var(--tile) * 0.1);
  background: #ffffff;
  color: ${({ $kind }) => KIND_COLORS[$kind]};
  font-family: var(--font-mono), monospace;
  font-size: calc(var(--tile) * 0.7);
  font-weight: 700;
  line-height: 1;
`;

const HiddenText = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  user-select: none;
`;

const Summary = styled.div`
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px 32px;
`;

const Verdict = styled.p`
  margin: 0;
  strong {
    display: block;
    font-size: 2.25rem;
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: -0.02em;
  }
  span {
    display: block;
    margin-top: 6px;
    font-size: 1.0625rem;
  }
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  @media (max-width: 600px) {
    width: 100%;
    button {
      flex: 1;
    }
  }
`;

const Primary = styled.button`
  min-width: 168px;
  min-height: 56px;
  padding: 0 24px;
  border: 2px solid #ffffff;
  border-radius: 8px;
  background: #ffffff;
  color: #12211b;
  font: inherit;
  font-size: 1.0625rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  &:hover {
    background: #e4ebe8;
  }
  @media (max-width: 600px) {
    min-width: 0;
    padding: 0 12px;
  }
  @media (max-width: 360px) {
    padding: 0 6px;
    font-size: 0.9375rem;
  }
`;

const Secondary = styled(Primary)`
  background: transparent;
  color: #ffffff;
  &:hover {
    background: rgba(255, 255, 255, 0.14);
  }
`;

const CopyStatus = styled.p`
  margin: ${({ $visible }) => ($visible ? "16px 0 0" : 0)};
  ${({ $visible }) =>
    !$visible &&
    "position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);"}
`;

const Controls = styled.div`
  margin-top: 40px;
  padding-top: 32px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 32px 64px;
  border-top: 2px solid rgba(255, 255, 255, 0.35);
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    margin-bottom: 12px;
    padding: 0;
    font-size: 1.0625rem;
    font-weight: 700;
  }
  @media (max-width: 760px) {
    margin-top: 28px;
    padding-top: 24px;
    grid-template-columns: minmax(0, 1fr);
  }
`;

const LengthLabel = styled.label`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 1.0625rem;
  font-weight: 700;
  output {
    font-size: 2.25rem;
    font-weight: 800;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
`;

const Slider = styled.input`
  width: 100%;
  height: 44px;
  margin: 8px 0 0;
  accent-color: #ffffff;
  cursor: pointer;
`;

const Options = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 24px;
  > :last-child {
    grid-column: 1 / -1;
  }
  @media (max-width: 400px) {
    column-gap: 12px;
  }
`;

const Option = styled.label`
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  input {
    flex: none;
    width: 22px;
    height: 22px;
    margin: 0;
    accent-color: #ffffff;
    cursor: inherit;
  }
  &:has(:disabled) {
    cursor: not-allowed;
  }
`;

const Sample = styled.span`
  margin-left: auto;
  padding: 2px 6px;
  border-radius: 4px;
  background: #ffffff;
  color: ${({ $kind }) => KIND_COLORS[$kind]};
  font-family: var(--font-mono), monospace;
  font-size: 0.875rem;
  font-weight: 700;
  @media (max-width: 400px) {
    display: none;
  }
`;

const Footer = styled.footer`
  margin-top: 40px;
  font-size: 0.9375rem;
  a {
    color: inherit;
  }
`;
