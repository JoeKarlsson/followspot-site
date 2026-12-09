// The homepage demo: a pretend reader works through a script that explains the prompter.
// Each step is something the real tracker does: follow, hold on an ad-lib, hold through silence, jump on a skip.

export const PARAGRAPHS = [
	{ text: "Hi, I'm your script. Read me out loud and the highlight follows your voice, one word at a time." },
	{ text: 'Skip ahead, flub a word, or ad-lib a little. I match the words around your place and catch up.' },
	{ cue: '[Takes a sip of coffee]' },
	{ text: "Stop talking and I stop too. There's no scroll speed to set." },
	{ text: 'Everything you say goes to a Whisper model on this computer and nowhere else. No account, no cloud.' },
	{ text: "That's the whole trick. Download it and read your own script." },
];

export const norm = (t) => t.toLowerCase().replace(/[^a-z']/g, '');

/** Every spoken script word, in order. */
export const scriptWords = (paragraphs = PARAGRAPHS) => paragraphs.flatMap((p) => (p.text ? p.text.split(' ') : []));

/** Index of the first script word matching `text` at or after `from`; throws so a typo in the steps fails loudly. */
export function wordAt(words, text, from = 0) {
	const i = words.findIndex((w, k) => k >= from && norm(w) === norm(text));
	if (i < 0) throw new Error(`No script word "${text}" at or after ${from}`);
	return i;
}

export function demoSteps(words) {
	const at = (t, from) => wordAt(words, t, from);
	// The last word is looked up from the first, so a word repeated earlier in the script can't end a range before it starts
	const span = (first, last, from) => { const start = at(first, from); return [start, at(last, start)]; };
	return [
		{ read: span('Hi,', 'time.') },
		{ read: span('Skip', 'word,') },
		{ adlib: ['or', 'you', 'know', 'wing', 'it', 'a', 'bit'], note: 'None of that is in the script, so the highlight holds on “word,”.' },
		{ read: span('I', 'up.', at('Skip')), note: 'Back on script: “I match” lines up two words, so it moves on.' },
		{ pause: 2600, note: 'Quiet. Nothing heard, so nothing moves.' },
		{ read: span('Stop', 'set.') },
		{ read: span('Everything', 'computer') },
		{ skip: at('No', at('computer')), said: ['no', 'account', 'no', 'cloud'], note: 'Skipped “and nowhere else.” Two words matched further on, so it jumped ahead.' },
		{ read: span("That's", 'script.') },
	];
}

/**
 * One tick per spoken word or beat of silence. A tick may say a word (`say`), mark it as matching the script (`hit`),
 * and move the highlight (`to`). On a skip, the first matching word doesn't move it; the second does.
 */
export function buildPlan(words, steps, msPerTick) {
	const out = [];
	for (const s of steps) {
		if (s.read) for (let i = s.read[0]; i <= s.read[1]; i++) out.push({ say: norm(words[i]), hit: true, to: i, note: s.note });
		if (s.adlib) for (const t of s.adlib) out.push({ say: t, hit: false, note: s.note });
		if (s.pause) for (let t = 0; t < s.pause; t += msPerTick) out.push({ quiet: true, note: s.note });
		if (s.skip !== undefined) s.said.forEach((t, k) => out.push({ say: t, hit: true, to: k >= 1 ? s.skip + k : undefined, note: s.note }));
	}
	return out;
}
