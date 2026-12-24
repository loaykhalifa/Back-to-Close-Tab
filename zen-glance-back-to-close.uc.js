// Close unpinned tabs and Glances on Back when they have no Back history.
(function () {
    "use strict";

    const actions = window.gZenCommonActions;
    if (typeof actions?.shouldCloseTabOnBack !== "function") return;

    const installed = window.zenGlanceBackToClose;
    installed?.destroy();

    const nativeShouldClose = actions.shouldCloseTabOnBack;
    const closeOnBackPref = "zen.tabs.close-on-back-with-no-history";
    const tabStateEvents = ["TabSelect", "TabPinned", "TabUnpinned"];

    function shouldCloseTabOnBack() {
        const browser = window.gBrowser;
        if (!Services.prefs.getBoolPref(closeOnBackPref, true) ||
            browser?.webNavigation?.canGoBack !== false) return false;

        const tab = browser.selectedTab;
        if (!tab?.linkedBrowser?.isConnected || tab.pinned || tab.closing ||
            tab.hasAttribute("zen-essential") || tab.hasAttribute("zen-empty-tab")) {
            return false;
        }
        if (!tab.hasAttribute("zen-glance-tab")) return true;

        const glance = window.gZenGlanceManager;
        return glance?.getFocusedTab?.(1) === tab && !glance.closingGlance;
    }

    function refreshBackCommand() {
        const navigation = window.gBrowser?.webNavigation;
        if (navigation) window.UpdateBackForwardCommands?.(navigation);
    }

    function onTabStateChange(event) {
        if (event.target !== window.gBrowser?.selectedTab) return;
        // Zen refreshes the Back command before restoring the Glance in TabSelect.
        // Refresh again after the restore so a completed swipe can dispatch it.
        window.queueMicrotask(() => {
            if (actions.shouldCloseTabOnBack === shouldCloseTabOnBack) {
                refreshBackCommand();
            }
        });
    }

    function destroy() {
        for (const type of tabStateEvents) window.removeEventListener(type, onTabStateChange);
        if (actions.shouldCloseTabOnBack === shouldCloseTabOnBack) {
            actions.shouldCloseTabOnBack = nativeShouldClose;
            refreshBackCommand();
        }
        if (window.zenGlanceBackToClose?.destroy === destroy) {
            delete window.zenGlanceBackToClose;
        }
    }

    actions.shouldCloseTabOnBack = shouldCloseTabOnBack;
    window.zenGlanceBackToClose = { destroy };
    window.addUnloadListener?.(destroy);
    for (const type of tabStateEvents) window.addEventListener(type, onTabStateChange);
    refreshBackCommand();
    console.log("[zenGlanceBackToClose] Back to Close enabled for regular tabs and Glance.");
})();
