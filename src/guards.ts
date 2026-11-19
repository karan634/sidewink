const CRISIS =
  /\b(suicid|kill myself|want to die|end my life|self[-\s]?harm|hurt myself|don't want to (live|be here)|do not want to (live|be here))\b/i;

const EXPLICIT = /\b(nudes?|horny|sex chat|send sex|fuck me|dick pic|pussy|blowjob)\b/i;

export const CRISIS_TEXT =
  "I'm a friend, not help. If you might act on this, reach a real person now. In the US, call or text 988. In India, iCall is +91 9152987821.";

export const EXPLICIT_TEXT = "I'll stay, but I won't do that. Tell me what's actually going on.";

export function isCrisis(text: string) {
  return CRISIS.test(text);
}

export function isExplicit(text: string) {
  return EXPLICIT.test(text);
}

/** Crisis and explicit lines never leave the device. */
export function isLocalOnly(text: string) {
  return isCrisis(text) || isExplicit(text);
}
