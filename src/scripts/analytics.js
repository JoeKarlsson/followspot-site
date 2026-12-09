// Plausible, self-hosted as on Joe's other sites: no cookies, no personal data, bots and headless browsers skipped.
// Counts page views, Download clicks (tagged in the markup), outbound links, FAQ opens, 404s and the first script error on a page.
const PLAUSIBLE = 'https://plausible.joekarlsson.io/js/script.tagged-events.outbound-links.js';

// Queues events sent before the Plausible script loads. Defined even for bots, so nothing that calls it can throw.
window.plausible ??= (...args) => (window.plausible.q ??= []).push(args);

const isBot = navigator.webdriver || /bot|crawl|spider|scrape|headless|lighthouse/i.test(navigator.userAgent) || !navigator.languages?.length;

if (!isBot) {
	// The page requires Trusted Types, so a script URL needs a policy; this one allows exactly one URL.
	// Browsers without Trusted Types don't enforce them, so the plain URL is fine there.
	const policy = window.trustedTypes?.createPolicy('plausible', {
		createScriptURL: (url) => {
			if (url !== PLAUSIBLE) throw new TypeError(`Blocked script URL ${url}`);
			return url;
		},
	});
	const script = document.createElement('script');
	script.defer = true;
	script.dataset.domain = 'followspot.joekarlsson.com';
	script.src = policy ? policy.createScriptURL(PLAUSIBLE) : PLAUSIBLE;
	document.head.append(script);

	if (document.documentElement.dataset.page === 'not-found') window.plausible('404', { props: { path: location.pathname } });

	// Which questions people open says what stops them, the Gatekeeper one most of all
	for (const details of document.querySelectorAll('.faq details')) {
		details.addEventListener('toggle', () => {
			if (details.open) window.plausible('FAQ Open', { props: { question: details.querySelector('summary').textContent.trim() } });
		});
	}

	// Browser extensions throw into the page too; those aren't the site's errors
	const isFromExtension = (message, source) => /^(chrome|moz|safari-web)-extension:\/\//.test(source) || /trusted-types|TrustedTypePolicy/i.test(message);
	let reported = false;
	const report = (message, source) => {
		message = String(message);
		if (reported || isFromExtension(message, source)) return;
		reported = true;
		window.plausible('JS Error', { props: { message: message.slice(0, 200), source, path: location.pathname } });
	};
	addEventListener('error', (e) => report(e.message, `${e.filename}:${e.lineno}`));
	addEventListener('unhandledrejection', (e) => report(e.reason, 'promise'));
}
