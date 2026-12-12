"use client";

import { useEffect } from "react";
import { useEngine } from "@/components/engine/AnimationEngine";
import { Preloader } from "@/components/layout/Preloader";
import { SceneProgress } from "@/components/layout/SceneProgress";
import { LionGateScene } from "@/components/scenes/LionGateScene";
import { FrescoScene } from "@/components/scenes/FrescoScene";
import { SummitHotspotScene } from "@/components/scenes/SummitHotspotScene";
import { WarriorsScene } from "@/components/scenes/WarriorsScene";
import { RoyalInnovationScene } from "@/components/scenes/RoyalInnovationScene";
import { SupportScene } from "@/components/scenes/SupportScene";
import { AgencySections } from "@/components/home/AgencySections";

/** Scrolls to a homepage chapter when arriving with a hash (e.g. /#advantage from another page). */
function HashScroll() {
  const { started, scrollTo } = useEngine();
  useEffect(() => {
    if (!started || !window.location.hash) return;
    const id = window.location.hash;
    const t = window.setTimeout(() => scrollTo(id, { immediate: true }), 120);
    return () => window.clearTimeout(t);
  }, [started, scrollTo]);
  return null;
}

export function HomeExperience() {
  return (
    <>
      <Preloader />
      <HashScroll />
      <SceneProgress />

      <LionGateScene />
      <FrescoScene />
      <SummitHotspotScene />
      <WarriorsScene />
      <RoyalInnovationScene />

      <AgencySections />

      <SupportScene />
    </>
  );
}
