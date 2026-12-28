// Samen overleven zonder server (alleen voor ?demo&samen=lobby, kies of gekozen): een tafel en een verbinding die niets doet.
import { ga } from "../kern/schermen.js";
import { save, mijnPid } from "../kern/opslag.js";

export async function toonSamen(gebied, hoe) {
  const ik = await mijnPid(), ander = "abc123abc123", tussen = hoe !== "lobby", niets = () => {};
  const golf = { golf: 4, per: { [ik]: { krachten: ["beer", "eik", "eik"], hp: 0.62 }, [ander]: { krachten: ["wolf"], hp: 0.25 } },
    keus: { [ik]: ["huid", "wolf", "bliksem"], [ander]: ["beer", "os", "muur"] }, gekozen: { [ander]: "os", ...(hoe === "gekozen" ? { [ik]: "wolf" } : {}) } };
  const tafel = { raid: "golven", fase: tussen ? "tussen" : "lobby", host: ik, gebied, spelers: [{ pid: ik, naam: save.ch.naam, lv: 34 }, { pid: ander, naam: "Brinna", lv: 12 }], ...(tussen ? golf : {}) };
  ga("raid", "K7QZM", gebied, { tafel, begin: null, golf: 3, rest: () => 42, kracht: niets, start: niets, weg: niets });
}
