"use client";

import { useMemo, useState } from "react";
import {
  convertBijoyToUnicode,
  convertUnicodeToBijoy,
  type ConversionDirection,
} from "@/lib/converter";

const bijoyExample =
  "Avwg evsjvq Mvb MvB| GKUv my›`i wewfbœ Abyôvb|";
const unicodeExample = "আমি বাংলায় গান গাই। একটা সুন্দর বিভিন্ন অনুষ্ঠান।";

export default function Home() {
  const [direction, setDirection] = useState<ConversionDirection>(
    "bijoy-to-unicode",
  );
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const isBijoyToUnicode = direction === "bijoy-to-unicode";
  const output = useMemo(
    () =>
      isBijoyToUnicode
        ? convertBijoyToUnicode(input)
        : convertUnicodeToBijoy(input),
    [input, isBijoyToUnicode],
  );
  const inputCount = [...input].length;
  const wordCount = input.trim() ? input.trim().split(/\s+/).length : 0;

  function changeDirection(nextDirection: ConversionDirection) {
    setDirection(nextDirection);
    setInput("");
    setNotice("");
    setCopied(false);
  }

  function reverseCurrentText() {
    setDirection(
      isBijoyToUnicode ? "unicode-to-bijoy" : "bijoy-to-unicode",
    );
    setInput(output);
    setNotice("");
    setCopied(false);
  }

  async function copyOutput() {
    if (!output) return;

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setNotice("Result copied to your clipboard.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setNotice("Clipboard access was blocked. Select the result to copy it.");
    }
  }

  function downloadOutput() {
    if (!output) return;

    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = isBijoyToUnicode ? "bangla-unicode.txt" : "bijoy-text.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  function loadExample() {
    setInput(isBijoyToUnicode ? bijoyExample : unicodeExample);
    setNotice("");
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Borno home">
          <span className="brand-mark" aria-hidden="true">
            অ
          </span>
          <span className="brand-name">borno</span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a href="#converter">Converter</a>
          <a href="#about">How it works</a>
        </nav>
        <span className="privacy-note">
          <span className="privacy-dot" />
          Private by design
        </span>
      </header>

      <section className="hero" id="converter">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            BANGLA TEXT CONVERTER
          </p>
          <h1>
            Your words,
            <br />
            <span>in the right script.</span>
          </h1>
          <p className="hero-description">
            Move effortlessly between Bijoy and Unicode. Paste your text,
            choose a direction, and let your Bangla flow.
          </p>
          <div className="hero-proof">
            <span className="proof-icon" aria-hidden="true">
              ✓
            </span>
            <span>Fast, accurate, and completely in your browser</span>
          </div>
        </div>

        <section className="converter-card" aria-label="Text converter">
          <div className="card-heading">
            <div>
              <p className="card-kicker">TEXT CONVERTER</p>
              <h2>Choose a direction</h2>
            </div>
            <span className="live-pill">
              <span />
              LIVE
            </span>
          </div>

          <div className="direction-picker" aria-label="Conversion direction">
            <button
              type="button"
              className={`direction-option ${isBijoyToUnicode ? "selected" : ""}`}
              aria-pressed={isBijoyToUnicode}
              onClick={() => changeDirection("bijoy-to-unicode")}
            >
              <span className="direction-script">ব</span>
              <span className="direction-label">
                <strong>Bijoy</strong>
                <small>Legacy text</small>
              </span>
              {isBijoyToUnicode && <span className="selected-check">✓</span>}
            </button>
            <span className="direction-arrow" aria-hidden="true">
              →
            </span>
            <button
              type="button"
              className={`direction-option ${!isBijoyToUnicode ? "selected" : ""}`}
              aria-pressed={!isBijoyToUnicode}
              onClick={() => changeDirection("unicode-to-bijoy")}
            >
              <span className="direction-script">অ</span>
              <span className="direction-label">
                <strong>Unicode</strong>
                <small>Modern Bangla</small>
              </span>
              {!isBijoyToUnicode && <span className="selected-check">✓</span>}
            </button>
          </div>

          <div className="editor-grid">
            <label className="editor-panel">
              <span className="editor-heading">
                <span>{isBijoyToUnicode ? "BIJOY TEXT" : "UNICODE TEXT"}</span>
                <span className="language-tag">
                  {isBijoyToUnicode ? "Legacy" : "বাংলা"}
                </span>
              </span>
              <textarea
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setNotice("");
                  setCopied(false);
                }}
                placeholder={
                  isBijoyToUnicode
                    ? "Paste or type Bijoy text here…"
                    : "এখানে ইউনিকোড বাংলা লিখুন…"
                }
                spellCheck={false}
                aria-label={isBijoyToUnicode ? "Bijoy input" : "Unicode input"}
              />
              <span className="editor-footer">
                <span>{inputCount} characters</span>
                <span>{wordCount} words</span>
              </span>
            </label>

            <div className="editor-connector" aria-hidden="true">
              <span>↓</span>
            </div>

            <section className="editor-panel output-panel" aria-label="Converted result">
              <div className="editor-heading">
                <span>{isBijoyToUnicode ? "UNICODE TEXT" : "BIJOY TEXT"}</span>
                <span className="language-tag result-tag">Result</span>
              </div>
              <textarea
                value={output}
                readOnly
                placeholder="Your converted text will appear here…"
                spellCheck={false}
                aria-label="Converted result"
              />
              <div className="editor-footer output-footer">
                <span>{[...output].length} characters</span>
                <button
                  type="button"
                  className="text-action"
                  onClick={reverseCurrentText}
                  disabled={!output}
                  aria-label="Use result as input in the opposite direction"
                >
                  <span aria-hidden="true">⇄</span> Reverse
                </button>
              </div>
            </section>
          </div>

          <div className="card-actions">
            <button type="button" className="example-button" onClick={loadExample}>
              <span aria-hidden="true">✳</span>
              Try an example
            </button>
            <div className="primary-actions">
              <button
                type="button"
                className="download-button"
                onClick={downloadOutput}
                disabled={!output}
              >
                <span aria-hidden="true">↓</span>
                Download
              </button>
              <button
                type="button"
                className={`copy-button ${copied ? "copied" : ""}`}
                onClick={copyOutput}
                disabled={!output}
              >
                <span aria-hidden="true">{copied ? "✓" : "▢"}</span>
                {copied ? "Copied" : "Copy result"}
              </button>
            </div>
          </div>
          <p className="notice" aria-live="polite">
            {notice || "Your text never leaves this device."}
          </p>
        </section>
      </section>

      <section className="feature-strip" aria-label="Converter benefits">
        <div className="feature">
          <span className="feature-icon">↗</span>
          <div>
            <strong>Two-way conversion</strong>
            <span>Bijoy to Unicode and back</span>
          </div>
        </div>
        <div className="feature">
          <span className="feature-icon">⌁</span>
          <div>
            <strong>Instant results</strong>
            <span>See every change as you type</span>
          </div>
        </div>
        <div className="feature">
          <span className="feature-icon">♧</span>
          <div>
            <strong>Nothing uploaded</strong>
            <span>Conversion runs on your device</span>
          </div>
        </div>
        <a className="learn-more" href="#about">
          Made for Bangla <span aria-hidden="true">↗</span>
        </a>
      </section>

      <section className="about-section" id="about">
        <div className="about-heading">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            SIMPLE BY DESIGN
          </p>
          <h2>
            One language.
            <br />
            <span>Two ways to write it.</span>
          </h2>
        </div>
        <div className="about-copy">
          <p>
            Bijoy is a familiar legacy keyboard layout, while Unicode makes
            Bangla text work seamlessly across today’s phones, websites, and
            apps. Borno helps you move between the two without losing your
            words.
          </p>
          <p>
            Paste your text above and the conversion happens instantly in your
            browser. Copy the result or save it as a text file whenever you’re
            ready.
          </p>
        </div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#" aria-label="Borno home">
          <span className="brand-mark" aria-hidden="true">
            অ
          </span>
          <span className="brand-name">borno</span>
        </a>
        <span>Made with care for Bangla text.</span>
        <a href="#converter">Back to converter ↑</a>
      </footer>
    </main>
  );
}
