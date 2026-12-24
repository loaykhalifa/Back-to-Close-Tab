# Back to Close Tab

By [**LOAYSAX**](https://github.com/loaykhalifa).

A mod for **Zen Browser**. Back returns to the previous page when the tab has one. With no Back history, Back closes an unpinned tab, including Glance. Pinned tabs and Essentials stay open.

Pair it with [Open Nested Glance in a Tab](https://github.com/loaykhalifa/Open-Nested-Glance-in-a-Tab) for a Chrome-inspired tab workflow in Zen. A Glance shortcut inside a preview opens a regular tab. Back can close that tab and return you to the preview when there is no earlier page.

| Current tab | What Back does |
|---|---|
| Has a previous page | Goes to the previous page. |
| Regular tab or active Glance with no previous page | Closes the tab or Glance. |
| Pinned tab or Essential with no previous page | Keeps it open. |
| Navigation state is unknown | Keeps the tab open. |

Back history means the current tab’s session history. Closing the last eligible tab follows Zen’s window settings.

## Install v1.2

Use a current Zen release with the native close-on-Back setting and a privileged browser-interface JavaScript loader such as [Sine](https://github.com/CosmoCreeper/Sine). The script was tested locally with Zen 1.28 beta and Sine 2.3c.

1. Install [Sine](https://github.com/sineorg/docs/blob/main/src/installation.md) and confirm it appears in Zen Settings.
2. Disable any existing copy of Back to Close or Glance Back to Close in Sine or your userscript loader. Keep one copy active.
3. In **Zen Settings → Sine**, install the GitHub repository `loaykhalifa/Back-to-Close-Tab`. Its [`theme.json`](./theme.json) registers the v1.2 script in the browser interface.
4. Enable the mod, then fully quit and reopen Zen.

![Installing Back to Close Tab in Zen Settings](docs/images/installation.jpg)

With another compatible loader, install [`zen-glance-back-to-close.uc.js`](./zen-glance-back-to-close.uc.js) as a browser-interface script according to the loader’s instructions. The [v1.2 release](https://github.com/loaykhalifa/Back-to-Close-Tab/releases/tag/v1.2) includes the same file as a download.

## Use and troubleshoot

Use Zen’s native Back action, including the two-finger Back swipe where Zen supports it. The script respects Zen’s `zen.tabs.close-on-back-with-no-history` preference. A website may still ask before it closes if it has unsaved work.

To test the Glance fix, open a link in Glance, open a separate regular tab from it, then go Back to close that new tab. Once Glance is active again, another Back closes it if it has no previous page.

If Back does nothing, confirm that only one copy is active and look for `[zenGlanceBackToClose] Back to Close enabled for regular tabs and Glance.` in Zen’s Browser Console. To remove the mod, disable it in Sine or remove it from your loader.

## Legacy script

[`backbutton-close-tab.uc.js`](./backbutton-close-tab.uc.js) remains available for manual installation. It uses its own gesture handling and configuration. See the [legacy instructions](https://github.com/loaykhalifa/Back-to-Close-Tab/tree/842bf5a91f07fe529811c1d258917506d6e8a069) for its inputs, tuning and troubleshooting.

## Development and bug reports

Run the checks with Node.js 18 or newer:

```sh
node --check zen-glance-back-to-close.uc.js
node --check backbutton-close-tab.uc.js
node --test tests/*.test.cjs
```

Tests use only built-in Node modules. Node.js is not required to use the mod. The tests exercise Back state and command dispatch in a mock browser. Use disposable tabs to test a physical trackpad gesture in Zen.

[Report a bug or request a feature](https://github.com/loaykhalifa/Back-to-Close-Tab/issues). Include your Zen and loader versions, the Back input used, the tab type, and reproduction steps.

## Privacy and security

The scripts use local browser state. They do not collect analytics or make remote requests. Browser-interface scripts run with elevated privileges. Review the source and keep a profile backup.

## License

No `LICENSE` file is currently included. Ask the maintainer about reuse and distribution terms.
