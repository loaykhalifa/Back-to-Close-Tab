"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "zen-glance-back-to-close.uc.js"), "utf8");

function makeTab({ owner = null, pinned = false, history = false, attributes = [] } = {}) {
    return {
        owner, pinned, history, closing: false,
        linkedBrowser: { isConnected: true },
        hasAttribute: name => attributes.includes(name)
    };
}

function setup(tab = makeTab()) {
    const listeners = new Map();
    const tasks = [];
    let activeGlance = null;
    let enabled = true;
    let backCommandEnabled = false;
    const nativeShouldClose = () => Boolean(enabled && browser.selectedTab.owner && !browser.selectedTab.pinned);
    const actions = { shouldCloseTabOnBack: nativeShouldClose };
    const browser = {
        selectedTab: tab,
        webNavigation: { get canGoBack() { return browser.selectedTab.history; } }
    };
    const window = {
        gBrowser: browser,
        gZenCommonActions: actions,
        gZenGlanceManager: { getFocusedTab: () => activeGlance },
        addEventListener: (type, listener) => listeners.set(type, listener),
        removeEventListener: type => listeners.delete(type),
        queueMicrotask: task => tasks.push(task),
        UpdateBackForwardCommands(navigation) {
            backCommandEnabled = Boolean(navigation.canGoBack || actions.shouldCloseTabOnBack());
        }
    };
    const context = vm.createContext({
        window,
        Services: { prefs: { getBoolPref: () => enabled } },
        console: { log() {} }
    });
    const load = () => vm.runInContext(source, context);
    load();

    function emit(type, target) {
        listeners.get(type)?.({ target });
    }

    function flush() {
        while (tasks.length) tasks.shift()();
    }

    function select(target, glance = null) {
        browser.selectedTab = target;
        window.UpdateBackForwardCommands(browser.webNavigation);
        emit("TabSelect", target);
        // Glance restores its active tab during TabSelect, after the first command refresh.
        activeGlance = glance;
    }

    function back() {
        if (!backCommandEnabled) return "ignored";
        if (browser.webNavigation.canGoBack) return "navigate";
        return actions.shouldCloseTabOnBack() ? "close" : "ignored";
    }

    return {
        back, emit, flush, load, select,
        shouldClose: () => actions.shouldCloseTabOnBack(),
        disable: () => { enabled = false; },
        unload: () => window.zenGlanceBackToClose.destroy(),
        nativeRestored: () => actions.shouldCloseTabOnBack === nativeShouldClose && listeners.size === 0
    };
}

test("Back closes a regular tab opened without an owner", () => {
    const browser = setup();
    assert.equal(browser.back(), "close");
});

test("Back closes a newly opened Glance", () => {
    const browser = setup();
    const glance = makeTab({ owner: makeTab(), attributes: ["zen-glance-tab"] });
    browser.select(glance, glance);
    browser.flush();
    assert.equal(browser.back(), "close");
});

test("a restored Glance refreshes Back after TabSelect and closes", () => {
    const browser = setup();
    const glance = makeTab({ attributes: ["zen-glance-tab"] });
    const child = makeTab({ owner: glance });
    browser.select(child);
    browser.flush();
    assert.equal(browser.back(), "close");

    browser.select(glance, glance);
    assert.equal(browser.shouldClose(), true);
    assert.equal(browser.back(), "ignored");
    browser.flush();
    assert.equal(browser.back(), "close");
});

test("Back navigates normally when an unpinned or pinned tab has history", () => {
    for (const pinned of [false, true]) {
        assert.equal(setup(makeTab({ history: true, pinned })).back(), "navigate");
    }
});

test("pinned tabs, Essentials, empty placeholders and unknown history cannot close on Back", () => {
    for (const state of [
        { pinned: true },
        { attributes: ["zen-essential"] },
        { attributes: ["zen-empty-tab"] },
        { history: null }
    ]) {
        const browser = setup(makeTab({ owner: makeTab(), ...state }));
        assert.equal(browser.shouldClose(), false);
        assert.equal(browser.back(), "ignored");
    }
});

test("pinning and unpinning refresh the selected tab's Back command", () => {
    const tab = makeTab();
    const browser = setup(tab);
    tab.pinned = true;
    browser.emit("TabPinned", tab);
    browser.flush();
    assert.equal(browser.back(), "ignored");
    tab.pinned = false;
    browser.emit("TabUnpinned", tab);
    browser.flush();
    assert.equal(browser.back(), "close");
});

test("the native close-on-Back preference is respected", () => {
    const browser = setup();
    browser.disable();
    assert.equal(browser.shouldClose(), false);
    assert.equal(browser.back(), "ignored");
});

test("reloading and unloading restore the original Zen behavior", () => {
    const browser = setup();
    browser.load();
    assert.equal(browser.back(), "close");
    browser.unload();
    assert.equal(browser.nativeRestored(), true);
    assert.equal(browser.back(), "ignored");
});
