import { describe, expect, it } from "vitest";
import { TOPICS } from "./topics";
import { TRACKS } from "./types";
import { lessons } from "../lessons";

const FORBIDDEN = [/kesin(likle)? kazan/i, /garanti(li)? (getiri|kazanç)/i, /mutlaka al/i, /\bal(ın|malısın)\b/i, /tavsiye ediyoruz/i, /zengin ol/i];
const text = (t: (typeof TOPICS)[number]) => JSON.stringify(t);

describe("konu içerikleri", () => {
  it("kimlikler benzersiz, yollar geçerli", () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) expect(TRACKS.map((x) => x.id)).toContain(t.track);
  });
  for (const t of TOPICS)
    describe(t.id, () => {
      it("beş adımın içeriği tam", () => {
        expect(t.explain.length).toBeGreaterThanOrEqual(2);
        for (const c of t.explain) expect(c.text.length).toBeLessThan(260);
        expect(["real", "fictional", "user"]).toContain(t.example.kind);
        if (t.example.kind === "real") expect(t.example.source, "gerçek örneğin kaynağı").toBeTruthy();
        expect(t.quiz.length).toBeGreaterThanOrEqual(2);
        for (const q of t.quiz) {
          expect(q.correct).toBeGreaterThanOrEqual(0);
          expect(q.correct).toBeLessThan(q.options.length);
          expect(q.why.length).toBeGreaterThan(10);
        }
        expect(t.apply.href).toMatch(/^\/(piyasalar|portfoy|stratejiler|ogren|karar|profil)/);
      });
      it("egzersiz cevaplanabilir ve doğru cevabı var", () => {
        const e = t.exercise;
        if (e.type === "choice") expect(e.options.filter((o) => o.correct)).toHaveLength(1);
        if (e.type === "classify") {
          expect(e.items.length).toBeGreaterThanOrEqual(3);
          for (const i of e.items) expect(i.bucket).toBeLessThan(e.buckets.length);
          expect(new Set(e.items.map((i) => i.bucket)).size).toBeGreaterThan(1);
        }
        if (e.type === "numeric") expect(Number.isFinite(e.answer)).toBe(true);
        if (e.type === "order") expect(e.steps.length).toBeGreaterThanOrEqual(3);
      });
      it("yatırım tavsiyesi veya kazanç vaadi içermez", () => {
        for (const re of FORBIDDEN) expect(text(t), String(re)).not.toMatch(re);
      });
    });
  it("v9 öncesi 3 ders aynı kimlik ve kontrol maddesiyle sürüyor", () => {
    for (const l of lessons) {
      const t = TOPICS.find((x) => x.id === l.id)!;
      expect(t.title).toBe(l.title);
      expect(t.apply.checklist).toEqual({ kind: l.kind, text: l.checklist });
    }
  });
});
