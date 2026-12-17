import { newId } from "./engine";
import type { LabState } from "./model";
export function createProfile(
  s: LabState,
  name: string,
  consent: boolean,
  at = new Date().toISOString(),
) {
  if (!name.trim()) throw new Error("Bir takma ad yaz.");
  if (!consent)
    throw new Error("Devam etmek için prototip açıklamasını onayla.");
  s.user ??= {
    id: newId(),
    name: name.trim(),
    consentAt: at,
    consentVersion: "prototip-v1",
    onboardingComplete: false,
  };
  return s;
}
export function finishProfile(s: LabState, experience?: string, goal?: string) {
  if (!s.user) throw new Error("Önce profil oluştur.");
  if (!s.user.onboardingComplete) {
    s.user.onboardingComplete = true;
    s.user.experience = experience || undefined;
    s.user.goal = goal || undefined;
  }
  return s;
}
