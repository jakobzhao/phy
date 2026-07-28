import type { Metadata } from "next";
import AsteroidExplorer from "./AsteroidExplorer";

export const metadata: Metadata = {
  title: "Orbit Atlas — Asteroid Explorer",
  description:
    "Explore approximate asteroid trajectories using JPL orbital data.",
};

export default function Home() {
  return <AsteroidExplorer />;
}
