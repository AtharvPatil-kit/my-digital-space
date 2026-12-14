"use client";

import { FormEvent, useEffect, useState } from "react";
import "./our-space.css";

export default function OurSpace({ initiallyUnlocked }: { initiallyUnlocked: boolean }) {
  const [unlocked, setUnlocked] = useState(initiallyUnlocked);
  const [password, setPassword] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [busy, setBusy] = useState(false);
  const [answerBusy, setAnswerBusy] = useState(false);
  const [feelingsBusy, setFeelingsBusy] = useState(false);
  const [feelings, setFeelings] = useState("");
  const [responseMessage, setResponseMessage] = useState("");
  const [responseError, setResponseError] = useState("");

  useEffect(() => { fetch("/api/our-space/track", { method: "POST" }).catch(() => {}); }, []);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setUnlockError("");
    try {
      const response = await fetch("/api/our-space/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to unlock this space.");
      setUnlocked(true);
    } catch (error) {
      setUnlockError(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function sendSubmission(payload: { answer?: "YES" | "NO"; feelings?: string }) {
    setResponseError("");
    setResponseMessage("");
    try {
      const response = await fetch("/api/our-space/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Your message could not be saved.");
      setResponseMessage("Your message has been received. You can send another response anytime.");
      if (payload.feelings !== undefined) setFeelings("");
    } catch (error) {
      setResponseError(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  async function submitFeelings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!feelings.trim() || feelingsBusy) return;
    setFeelingsBusy(true);
    await sendSubmission({ feelings });
    setFeelingsBusy(false);
  }

  async function submitAnswer(answer: "YES" | "NO") {
    if (answerBusy) return;
    setAnswerBusy(true);
    await sendSubmission({ answer });
    setAnswerBusy(false);
  }

  return (
    <main className={"our-space " + (unlocked ? "is-unlocked" : "")}>
      <div className="grain" aria-hidden="true" />
      {!unlocked ? (
        <section className="entry-screen" aria-labelledby="entry-title">
          <div className="entry-mark"><span /></div>
          <p className="eyebrow">A PRIVATE SPACE</p>
          <h1 id="entry-title">Just Between Us<span>.</span></h1>
          <p className="entry-copy">Some things deserve a quiet place to be said.</p>
          <form className="unlock-card" onSubmit={unlock}>
            <label htmlFor="our-space-password">Enter our little secret</label>
            <p className="password-hint">Four numbers. Only you know what they mean.</p>
            <input id="our-space-password" type="password" inputMode="numeric" autoComplete="off"
              maxLength={4} pattern="[0-9]{4}" placeholder="• • • •" value={password}
              onChange={(event) => setPassword(event.target.value.replace(/\D/g, "").slice(0, 4))}
              aria-describedby="unlock-error" required />
            {unlockError && <p className="form-error" id="unlock-error" role="alert">{unlockError}</p>}
            <button className="unlock-button" type="submit" disabled={busy || password.length !== 4}>
              {busy ? "Opening…" : "Open our space"} <span aria-hidden="true">↗</span>
            </button>
          </form>
          <p className="entry-foot">A few words, written with care.</p>
        </section>
      ) : (
        <article className="letter-screen">
          <header className="letter-topline"><span>PRIVATE LETTER</span><span className="topline-rule" /><span>01 / 01</span></header>
          <div className="letter-content">
            <p className="eyebrow letter-eyebrow">SOME WORDS FROM THE HEART</p>
            <h1>Hey, Yaar<span>.</span></h1>
            <p className="letter-intro">I honestly don&apos;t know where to begin or how to put everything into words, but there are a few things I&apos;ve been carrying in my heart for a long time.</p>
            <p>First of all, I&apos;m sorry. I&apos;m sorry for everything I&apos;ve done in the past that might have hurt you, disappointed you, or made you feel differently about us. Maybe there were moments when I should have understood you better, listened more, or put my ego aside. I can&apos;t change what happened, but I genuinely wish I had handled some things differently.</p>
            <p>You know, sometimes I think about how everything between us came to a pause. And honestly, I don&apos;t believe it was because of a third person coming between us. It was simply two people, both holding on to their egos, neither willing to take that one step back.</p>
            <p>Maybe we both wanted to be understood, but somewhere along the way, we forgot to understand each other.</p>
            <p>But this time, I don&apos;t want my ego to come between us anymore. I&apos;m willing to step back. I&apos;m willing to let go of the arguments, the expectations, and the things that don&apos;t really matter. I don&apos;t want to force anything or make you feel that you owe me an explanation.</p>
            <p>I just want you to live freely, peacefully, and happily. Even if that means giving you the space you need.</p>
            <p>But I want you to know one thing: I&apos;m still here.</p>
            <blockquote>I haven&apos;t stopped caring about you.</blockquote>
            <p>I haven&apos;t forgotten the little moments, the conversations, or the memories we made. Maybe we aren&apos;t talking anymore, and maybe things aren&apos;t the same as they used to be, but that doesn&apos;t mean everything we shared suddenly stopped mattering to me.</p>
            <p>I don&apos;t know what you think about us anymore. I don&apos;t know whether you still feel the same way or whether you&apos;ve moved on. And honestly, that&apos;s something only you can answer.</p>
            <p>I&apos;m not asking you to come back because of our past. I&apos;m not asking you to make any promises. I just wish we could have one honest conversation, without ego, without fear, and without misunderstandings.</p>
            <p>If there&apos;s still a little place for me in your heart, I&apos;d love to know.</p>
            <p>And if you need time, I&apos;ll respect that too.</p>
            <p><strong>I&apos;m waiting for you, yaar.</strong> Not because I want to hold you back, but because what we had genuinely meant something to me. I don&apos;t know what the future holds, but I know that I haven&apos;t given up on the feelings I have for you.</p>
            <p>Take your time. Live your life. Smile, enjoy your days, and take care of yourself.</p>
            <p>And whenever you feel ready, if you ever want to talk, you know where to find me.</p>
            <p>I don&apos;t want our story to be decided by silence, misunderstandings, or two egos refusing to step back.</p>
            <p>I would rather hear the truth from you, whatever it may be, than keep guessing what we are to each other.</p>
            <p className="letter-signoff">Take care of yourself, yaar. You will always be someone special to me.</p>
            <p className="letter-signature">With all the feelings I never got to express.</p>
          </div>
          <section className="question-section" aria-labelledby="final-question">
            <p className="eyebrow">ONE LAST QUESTION</p>
            <h2 id="final-question">Would you like us to talk again, just once, honestly?</h2>
            <div className="answer-actions">
              <button type="button" className="answer-yes" onClick={() => submitAnswer("YES")} disabled={answerBusy}>
                {answerBusy ? "Sending…" : "YES"}
              </button>
              <button type="button" className="answer-no" onClick={() => submitAnswer("NO")} disabled={answerBusy}>
                {answerBusy ? "Sending…" : "NO"}
              </button>
            </div>
            <p className="answer-note">Whichever you choose, I&apos;ll respect it. You can change your answer anytime.</p>
          </section>
          <section className="feelings-section" aria-labelledby="feelings-title">
            <p className="eyebrow">YOUR SIDE MATTERS TOO</p>
            <h2 id="feelings-title">Would you like to tell me how you feel?</h2>
            <p className="feelings-intro">You can write whatever is on your mind. There is no pressure to say anything you don&apos;t want to.</p>
            <form onSubmit={submitFeelings}>
              <label className="sr-only" htmlFor="her-feelings">Write your feelings</label>
              <textarea id="her-feelings" value={feelings} maxLength={5000}
                onChange={(event) => setFeelings(event.target.value)}
                placeholder="Take your time. I’m listening…" rows={7} />
              <div className="feelings-submit-row">
                <span>{feelings.length}/5000</span>
                <button type="submit" disabled={feelingsBusy || !feelings.trim()}>
                  {feelingsBusy ? "Sending…" : "Send my feelings"}
                </button>
              </div>
            </form>
          </section>
          {responseMessage && <p className="submission-status" role="status">{responseMessage}</p>}
          {responseError && <p className="form-error response-error" role="alert">{responseError}</p>}
          <footer className="letter-footer">MADE WITH CARE <span>·</span> JUST BETWEEN US</footer>
        </article>
      )}
    </main>
  );
}
