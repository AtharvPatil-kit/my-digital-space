"use client";

import { FormEvent, useState } from "react";
import "./our-space.css";

type Props = { initiallyUnlocked: boolean };

export default function OurSpace({ initiallyUnlocked }: Props) {
  const [unlocked, setUnlocked] = useState(initiallyUnlocked);
  const [password, setPassword] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [answering, setAnswering] = useState<"YES" | "NO" | null>(null);
  const [responseState, setResponseState] = useState<"idle" | "sending" | "saved" | "error">("idle");
  const [responseError, setResponseError] = useState("");

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUnlockError("");
    setUnlocking(true);
    try {
      const response = await fetch("/api/our-space/unlock", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to unlock this space.");
      setUnlocked(true);
    } catch (error) {
      setUnlockError(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setUnlocking(false);
    }
  }

  async function submitAnswer(choice: "YES" | "NO") {
    if (responseState === "sending" || responseState === "saved") return;
    setAnswering(choice);
    setResponseState("sending");
    setReֻǱ˞