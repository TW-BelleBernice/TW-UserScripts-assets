/* twdb compat pack "features" generated 2026-12-04T22:13:40.057Z — do not edit; from Compat/packs/slices/* */
/**
 * Compat pack: features (GENERATED — do not edit).
 * Author: Compat/packs/slices/*.js via assemble_compat_pack.mjs (C+A).
 */

/* ---- slice:shared ---- */
/**
 * Compat pack slice: shared
 * Authorable (C+A). Assembled into packs/features.js — do not edit features.js.
 * Race helpers (twdbCompatSettingOn, twdbCompatWarnDebounced, TWDB_WTK_FEATURE_GATES,
 * twdbEnsureExternalStorageGateWrap) live in Compat/compat_gates.js (in-bundle).
 */

/* twdbProfileCraftPointsExternalHookRegistered */
let twdbProfileCraftPointsExternalHookRegistered = false

/* twdbFortbattleChatTopicMitigationHookRegistered */
let twdbFortbattleChatTopicMitigationHookRegistered = false

/* twdbFortbattlePopupMitigationHookRegistered */
let twdbFortbattlePopupMitigationHookRegistered = false

/* twdbNotificationsMaxCountClampFromSettings */
function twdbNotificationsMaxCountClampFromSettings() {
	const raw = Settings.get("notifications_max_count", 4)
	const n = Number(raw)
	const x = Number.isFinite(n) ? Math.floor(n) : 4
	return Math.max(2, Math.min(8, x || 4))
}

/* TWDB_TOOLKIT_PREF_GATES */
const TWDB_TOOLKIT_PREF_GATES = [
	{ prefKey: "ids_popup", settingId: "item_tooltip_v3", defaultOn: true },
	{ prefKey: "fb_popup", settingId: "fortbattle_popup", defaultOn: true },
	{ prefKey: "critical_hits", settingId: "fortbattle_cemetery_criticals", defaultOn: false },
	{ prefKey: "fb_hits", settingId: "fortbattle_round_info", defaultOn: false },
	{ prefKey: "fb_info", settingId: "fortbattle_total_dmg", defaultOn: false },
	{ prefKey: "owned_forts", settingId: "owned_forts_tab", defaultOn: false },
]

/* twdbWestfortsUserscriptSeen */
let twdbWestfortsUserscriptSeen = false

/* twdbAnyCompatConflictScriptPresent */
function twdbAnyCompatConflictScriptPresent() {
	const keys = Object.keys(TWDB_COMPAT_SCRIPTS)
	for (let i = 0; i < keys.length; i++) {
		if (twdbIsCompatScriptPresent(keys[i])) {
			return true
		}
	}
	return false
}

/* TWDB_SETTING_CONFLICT_SCRIPTS */
const TWDB_SETTING_CONFLICT_SCRIPTS = Object.create(null)

/* twdbAddSettingConflict */
function twdbAddSettingConflict(settingId, scriptKey) {
	if (!settingId || !scriptKey || !TWDB_COMPAT_SCRIPTS[scriptKey]) {
		return
	}
	let list = TWDB_SETTING_CONFLICT_SCRIPTS[settingId]
	if (!list) {
		list = []
		TWDB_SETTING_CONFLICT_SCRIPTS[settingId] = list
	}
	if (list.indexOf(scriptKey) === -1) {
		list.push(scriptKey)
	}
}

/* twdbGetSettingConflictScripts */
function twdbGetSettingConflictScripts(settingId) {
	const keys = TWDB_SETTING_CONFLICT_SCRIPTS[settingId]
	if (!keys || !keys.length) {
		return []
	}
	const out = []
	for (let i = 0; i < keys.length; i++) {
		const key = keys[i]
		if (!twdbIsCompatScriptPresent(key)) {
			continue
		}
		const meta = TWDB_COMPAT_SCRIPTS[key]
		if (!meta) {
			continue
		}
		out.push({ key: key, label: meta.label, url: meta.url })
	}
	return out
}

/* twdbWarnToolkitFeatureBlocked */
function twdbWarnToolkitFeatureBlocked() {
	twdbCompatWarnDebounced(
		Language._("misc.toolkit_feature_blocked")
	)
}

/* twdbQuestUtilRowFeatureEnabledForMitigation */
function twdbQuestUtilRowFeatureEnabledForMitigation() {
	return (
		Settings.get("quest_util_craft", false) ||
		Settings.get("quest_util_market", false) ||
		Settings.get("quest_util_shop", false) ||
		Settings.get("quest_util_wear", false) ||
		Settings.get("quest_util_itemcount", false)
	)
}

/* twdbQuestUtilKbLinkDedupeCalclinks */
function twdbQuestUtilKbLinkDedupeCalclinks(quest) {
	if (!Settings.get("quest_util_kb_link", false)) {
		return
	}
	try {
		const $strong =
			quest.el && typeof quest.el.find === "function"
				? quest.el.find(".quest_description_container .strong")
				: null
		if (!$strong || !$strong.length) {
			return
		}
		$strong.find(".quest_calclink").remove()
		const $ours = $strong.find(".twdb_questutil_kb_link")
		if ($ours.length > 1) {
			$ours.slice(1).remove()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEnsureQuestUtilKbLinkPostRenderDedupe */
function twdbEnsureQuestUtilKbLinkPostRenderDedupe() {
	if (typeof Quest === "undefined" || typeof Quest.prototype.render !== "function") {
		return false
	}
	if (!Settings.get("quest_util_kb_link", false)) {
		return true
	}
	const current = Quest.prototype.render
	if (current && current.__twdbQuestKbLinkDedupeOuter) {
		return true
	}
	const wrapper = function twdbQuestKbLinkDedupeRender() {
		const result = wrapper.__twdbInner.apply(this, arguments)
		twdbQuestUtilKbLinkDedupeCalclinks(this)
		return result
	}
	wrapper.__twdbInner = current
	wrapper.__twdbQuestKbLinkDedupeOuter = true
	Quest.prototype.render = wrapper
	return true
}

/* twdbActiveFortbattleCountMitigationRetryTimer */
let twdbActiveFortbattleCountMitigationRetryTimer = null

/* twdbWestfortsImportMitigationRetryTimer */
let twdbWestfortsImportMitigationRetryTimer = null

/* twdbMitigateWestfortsImportLink */
function twdbMitigateWestfortsImportLink() {
	if (!Settings.get("import_westforts", true)) {
		return
	}
	const run = function () {
		try {
			const btn = document.getElementById("westforts_link_div")
			const isOurs = btn && (btn.getAttribute("data-twdb_westforts") === "1" || btn.__twdb_westforts)
			if (btn && !isOurs) {
				twdbWestfortsUserscriptSeen = true
				btn.remove()
				const js = document.getElementById("westforts_js")
				if (js) {
					js.remove()
				}
				if (typeof importWestForts === "function") {
					importWestForts()
				}
			} else {
				const js = document.getElementById("westforts_js")
				if (js && js.getAttribute("data-twdb_westforts") !== "1" && !js.__twdb_westforts) {
					twdbWestfortsUserscriptSeen = true
				}
			}
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (twdbWestfortsImportMitigationRetryTimer !== null) {
		return
	}
	let n = 0
	twdbWestfortsImportMitigationRetryTimer = setInterval(function () {
		n++
		run()
		if (n >= 20) {
			clearInterval(twdbWestfortsImportMitigationRetryTimer)
			twdbWestfortsImportMitigationRetryTimer = null
		}
	}, 500)
}

/* twdbRemoveWorkNotificationsClearConflicts */
function twdbRemoveWorkNotificationsClearConflicts() {
	try {
		const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
		const notiBar = root.WestUi?.NotiBar
		for (const key of ["main", "work"]) {
			const bar = notiBar?.[key]
			if (!bar?.element) {
				continue
			}
			const host = bar.element
			const $host = host?.jquery ? host : $(host)
			$host.find(".tw2gui_window_buttons_close").not(".twdb_work_notifications_clear").remove()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbFbaMapPeopleFlagLocked */
let twdbFbaMapPeopleFlagLocked = false

/* twdbMitigateFortBattleAssistantMapPeopleHover */
function twdbMitigateFortBattleAssistantMapPeopleHover() {
	if (!twdbCompatSettingOn("map_players_alliance_hover", true)) {
		return
	}
	try {
		const body = document.body
		if (!body) {
			return
		}
		if (!twdbFbaMapPeopleFlagLocked) {
			try {
				Object.defineProperty(body, "__twirPeople", {
					configurable: true,
					enumerable: false,
					get: function () {
						return true
					},
					set: function () {
						/* swallow FBA's own assignment */
					},
				})
				twdbFbaMapPeopleFlagLocked = true
			} catch (_defineErr) {
				body.__twirPeople = true
			}
		} else {
			try {
				body.__twirPeople = true
			} catch (_assignErr) {
				/* getter-only lock already in place */
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateFortBattleAssistantMapPeopleHoverWithRetry */
function twdbMitigateFortBattleAssistantMapPeopleHoverWithRetry() {
	twdbMitigateFortBattleAssistantMapPeopleHover()
	const delays = [0, 100, 500, 1500, 3000, 6000, 12000, 20000]
	for (let i = 0; i < delays.length; i++) {
		window.setTimeout(twdbMitigateFortBattleAssistantMapPeopleHover, delays[i])
	}
}

/* ---- slice:clothcache ---- */
/**
 * Compat pack slice: clothcache
 * Authorable (C+A). Assembled into packs/features.js — do not edit features.js.
 */

/* twdbCompatRegisterTwdsPrefSpecs() */
twdbCompatRegisterTwdsPrefSpecs([
	{ settingId: "job_show_collectibles", prefKey: "jobwindow_show_collectibles", missingDefault: true, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheJobShowCollectibles" },
	{ settingId: "job_show_luck", prefKey: "jobwindow_show_luckp", missingDefault: true, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheJobwindowShowLuck" },
	{ settingId: "daily_tasks_warning", prefKey: "misc_daily_activities_warning", missingDefault: true, forceValue: false, ourDefaultOn: true, syncName: "twdbSyncClothcacheDailyTasksWarning" },
	{ settingId: "unread_telegrams_highlight", prefKey: "misc_highlight_telegrams", missingDefault: false, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheUnreadTelegramsHighlightSetting" },
	{ settingId: "misc_sheriff_minbounty", prefKey: "misc_sheriff_minbounty", missingDefault: true, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheSheriffMinbounty" },
	{ settingId: "quest_tracker_warning", prefKey: "misc_mark_tracker_when_finishable", missingDefault: true, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheQuestTrackerWarning" },
	{ settingId: "fortbattle_chat_health", prefKey: "misc_fortbattle_chatext", missingDefault: true, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheFortbattleChatHealth" },
	{ settingId: "click_profile_for_description", prefKey: "misc_profile_text_click", missingDefault: true, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheMiscProfileTextClick" },
	{ settingId: "market_sellstat", prefKey: "market_sellstat", missingDefault: true, forceValue: false, ourDefaultOn: false, syncName: "twdbSyncClothcacheMarketSellstat" },
	{ settingId: "wof_rewards_count", prefKey: "misc_wof_showcount", missingDefault: false, forceValue: false, ourDefaultOn: false, schedule: "twds_retries", syncName: "twdbSyncClothcacheWofRewardsCount", afterForce: function () { if (typeof $ !== "undefined") { $(".TWDS_wof_count").remove() } } },
	{ settingId: "wof_nuggets_off", prefKey: "misc_avoid_nuggets", missingDefault: false, forceValue: false, ourDefaultOn: false, schedule: "twds_retries", syncName: "twdbSyncClothcacheAvoidNuggets", afterForce: function () { if (typeof changeWofNuggets === "function") { changeWofNuggets() } } },
])

/* twdbMiniChatTabsTwdsHookRegistered */
let twdbMiniChatTabsTwdsHookRegistered = false

/* twdbMitigateClothcacheMiniChatTabs */
function twdbMitigateClothcacheMiniChatTabs() {
	if (!Settings.get("mini_chat", false)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const clearTabsOnclick = function () {
		try {
			const t = document.querySelector("#ui_chat .tabs")
			if (t && t.onclick) {
				t.onclick = null
			}
		} catch (_e) {
			/* ignore */
		}
	}
	clearTabsOnclick()
	if (!twdbMiniChatTabsTwdsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbMiniChatTabsTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(clearTabsOnclick)
		} catch (_e) {
			twdbMiniChatTabsTwdsHookRegistered = false
		}
	}
	window.setTimeout(clearTabsOnclick, 0)
	window.setTimeout(clearTabsOnclick, 100)
	window.setTimeout(clearTabsOnclick, 500)
	window.setTimeout(clearTabsOnclick, 1500)
	window.setTimeout(clearTabsOnclick, 2500)
}

/* twdbMitigateClothcacheFortCharacterColorsConflicts */
function twdbMitigateClothcacheFortCharacterColorsConflicts() {
	if (!Settings.get("fortbattle_player_colors", false)) {
		return
	}
	try {
		if (window.TWDS && window.TWDS.fbchat) {
			if (typeof window.TWDS.fbchat.clickhelper === "function") {
				window.TWDS.fbchat.clickhelper = function () { }
			}
		}
		$("#fort_battle_window, #windows")
			.find(".TWDS_charinfocolor,.TWDS_charinfocolorclear,.TWDS_copycharname")
			.remove()
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateClothcacheMinimapSearchmode */
function twdbMitigateClothcacheMinimapSearchmode() {
	if (!Settings.get("minimap_shortcuts", false)) {
		return
	}
	try {
		if (!window.TWDS || !window.TWDS.minimap) {
			return
		}
		if (typeof window.TWDS.minimap.searchmodehandler === "function") {
			window.TWDS.minimap.searchmodehandler = function () { }
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbHandlerLooksLikeClothcacheMinimapJobsearchKeyup */
function twdbHandlerLooksLikeClothcacheMinimapJobsearchKeyup(fn) {
	const src = String(fn || "")
	if (!src) {
		return false
	}
	if (src.includes("ghost|g|indian|i|center|c|home|h")) {
		return true
	}
	if (src.includes("TWDS_searchmode")) {
		return true
	}
	if (src.includes("keyCode === 13") && src.includes("tw2gui_jobsearchbar_results")) {
		return true
	}
	if (src.includes("1920") && src.includes("2176") && src.includes("GameMap.center")) {
		return true
	}
	return false
}

/* twdbStripClothcacheMinimapInputHandlers */
function twdbStripClothcacheMinimapInputHandlers($input) {
	try {
		const jq = window.jQuery || $
		if (!jq || typeof jq._data !== "function") {
			return
		}
		const el = $input && $input.get ? $input.get(0) : null
		if (!el) {
			return
		}
		const events = jq._data(el, "events")
		const list = events && events.keyup ? events.keyup.slice() : []
		for (let i = 0; i < list.length; i++) {
			const meta = list[i]
			const fn = meta && meta.handler
			if (twdbHandlerLooksLikeClothcacheMinimapJobsearchKeyup(fn)) {
				$input.off("keyup", fn)
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbStripClothcacheDelegatedMinimapHandlers */
function twdbStripClothcacheDelegatedMinimapHandlers() {
	try {
		const jq = window.jQuery || $
		if (!jq || typeof jq._data !== "function") {
			return
		}
		const scanTargets = [document, document.body]
		for (let t = 0; t < scanTargets.length; t++) {
			const target = scanTargets[t]
			if (!target) {
				continue
			}
			const events = jq._data(target, "events")
			const list = events && events.keyup ? events.keyup.slice() : []
			for (let i = 0; i < list.length; i++) {
				const meta = list[i]
				const sel = String(meta && meta.selector ? meta.selector : "")
				const fn = meta && meta.handler
				if (!sel.includes(".tw2gui_jobsearch_string")) {
					continue
				}
				if (twdbHandlerLooksLikeClothcacheMinimapJobsearchKeyup(fn)) {
					jq(target).off("keyup", sel, fn)
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEnsureClothcacheMinimapUiinitWrapped */
function twdbEnsureClothcacheMinimapUiinitWrapped() {
	if (!Settings.get("minimap_shortcuts", false) && !Settings.get("minimap_nearest_job_center", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent !== "function" || !twdbIsClothcachePresent()) {
		return
	}
	try {
		const mm = window.TWDS && window.TWDS.minimap
		if (!mm || typeof mm.uiinit !== "function" || mm.__twdbClothcalcUiinitWrapped) {
			return
		}
		const orig = mm.uiinit
		mm.uiinit = function () {
			const ret = orig.apply(this, arguments)
			try {
				if (typeof twdbGetMinimapSearchInput !== "function") {
					return ret
				}
				const $inp = twdbGetMinimapSearchInput()
				if (!$inp || !$inp.length) {
					return ret
				}
				if (Settings.get("minimap_shortcuts", false) && typeof twdbBindMinimapShortcutHandlersOnInput === "function") {
					twdbBindMinimapShortcutHandlersOnInput($inp)
				}
				if (
					Settings.get("minimap_nearest_job_center", true) &&
					typeof twdbBindMinimapNearestJobCenterHandlersOnInput === "function"
				) {
					twdbBindMinimapNearestJobCenterHandlersOnInput($inp)
				}
			} catch (_e) {
				/* ignore */
			}
			return ret
		}
		mm.__twdbClothcalcUiinitWrapped = true
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateClothcacheMinimapBundle */
function twdbMitigateClothcacheMinimapBundle() {
	twdbEnsureClothcacheMinimapUiinitWrapped()
	twdbMitigateClothcacheMinimapSearchmode()
	twdbStripClothcacheDelegatedMinimapHandlers()
	try {
		if (typeof twdbGetMinimapSearchInput !== "function") {
			return
		}
		const $inp = twdbGetMinimapSearchInput()
		if (!$inp || !$inp.length) {
			return
		}
		if (Settings.get("minimap_shortcuts", false) && typeof twdbBindMinimapShortcutHandlersOnInput === "function") {
			twdbBindMinimapShortcutHandlersOnInput($inp)
		}
		if (
			Settings.get("minimap_nearest_job_center", true) &&
			typeof twdbBindMinimapNearestJobCenterHandlersOnInput === "function"
		) {
			twdbBindMinimapNearestJobCenterHandlersOnInput($inp)
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigationSlashClothcacheBundle */
function twdbMitigationSlashClothcacheBundle() {
	twdbScheduleClothcacheSlashCoexistence()
	twdbReapplyChatSlashOperationsIfClothcache()
}

/* for (let i = 0; i < TWDB_SLASH_CLOTHCACHE_CONFLICT_IDS.lengt */
for (let i = 0; i < TWDB_SLASH_CLOTHCACHE_CONFLICT_IDS.length; i++) {
	twdbRegisterExternalMitigation(TWDB_SLASH_CLOTHCACHE_CONFLICT_IDS[i], twdbMitigationSlashClothcacheBundle)
}

/* twdbFriendreqClothcacheTwdsHookRegistered */
let twdbFriendreqClothcacheTwdsHookRegistered = false

/* twdbClothcacheFriendreqPrefCaptured */
let twdbClothcacheFriendreqPrefCaptured = false

/* twdbClothcacheFriendreqUserPref */
let twdbClothcacheFriendreqUserPref = null

/* twdbMitigateClothcacheFriendrequestCounter */
function twdbMitigateClothcacheFriendrequestCounter() {
	if (!Settings.get("friendrequest_counter")) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		try {
			const twds = window.TWDS
			if (!twds || !twds.friendrequestcounter) {
				return
			}
			if (twds.settings && typeof twds.settings === "object") {
				if (!twdbClothcacheFriendreqPrefCaptured) {
					const p = twds.settings.friendrequestcounter
					if (typeof p === "boolean") {
						twdbClothcacheFriendreqUserPref = p
					} else {
						twdbClothcacheFriendreqUserPref = true
					}
					twdbClothcacheFriendreqPrefCaptured = true
				}
				twds.settings.friendrequestcounter = false
			}
			if (
				typeof EventHandler !== "undefined" &&
				EventHandler.unlisten &&
				typeof twds.friendrequestcounter.update === "function"
			) {
				EventHandler.unlisten("friend_invitation_sent", twds.friendrequestcounter.update)
			}
			const FL = window.FriendslistWindow
			if (
				FL &&
				typeof FL.TWDS_backup_setOpenRequests === "function" &&
				FL.setOpenRequests === twds.friendrequestcounter.setopenrequests
			) {
				FL.setOpenRequests = FL.TWDS_backup_setOpenRequests
			}
			if (typeof twds.friendrequestcounter.update === "function") {
				twds.friendrequestcounter.update()
			}
			if (typeof $ !== "undefined") {
				$("#ui_bottombar .TWDS_requestcounter").remove()
			}
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (!twdbFriendreqClothcacheTwdsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbFriendreqClothcacheTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbFriendreqClothcacheTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbRestoreClothcacheFriendrequestCounter */
function twdbRestoreClothcacheFriendrequestCounter() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheFriendreqPrefCaptured = false
		twdbClothcacheFriendreqUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.friendrequestcounter) {
			twdbClothcacheFriendreqPrefCaptured = false
			twdbClothcacheFriendreqUserPref = null
			return
		}
		if (twds.settings && typeof twds.settings === "object" && twdbClothcacheFriendreqPrefCaptured) {
			twds.settings.friendrequestcounter = twdbClothcacheFriendreqUserPref
		}
		const FL = window.FriendslistWindow
		if (FL && typeof twds.friendrequestcounter.setopenrequests === "function") {
			FL.setOpenRequests = twds.friendrequestcounter.setopenrequests
		}
		if (
			twds.settings &&
			twds.settings.friendrequestcounter &&
			typeof EventHandler !== "undefined" &&
			EventHandler.listen &&
			typeof twds.friendrequestcounter.update === "function"
		) {
			EventHandler.listen("friend_invitation_sent", twds.friendrequestcounter.update)
		}
		if (typeof twds.friendrequestcounter.update === "function") {
			twds.friendrequestcounter.update()
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheFriendreqPrefCaptured = false
	twdbClothcacheFriendreqUserPref = null
}

/* twdbSyncClothcacheFriendrequestCounter */
function twdbSyncClothcacheFriendrequestCounter(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheFriendrequestCounter()
	} else {
		twdbRestoreClothcacheFriendrequestCounter()
	}
}

/* twdbRegisterExternalMitigation(mini_chat) */
twdbRegisterExternalMitigation("mini_chat", twdbMitigateClothcacheMiniChatTabs)

/* twdbRegisterExternalMitigation(fortbattle_player_colors) */
twdbRegisterExternalMitigation("fortbattle_player_colors", twdbMitigateClothcacheFortCharacterColorsConflicts)

/* twdbRegisterExternalMitigation(minimap_shortcuts) */
twdbRegisterExternalMitigation("minimap_shortcuts", twdbMitigateClothcacheMinimapBundle)

/* twdbRegisterExternalMitigation(minimap_nearest_job_center) */
twdbRegisterExternalMitigation("minimap_nearest_job_center", twdbMitigateClothcacheMinimapBundle)

/* twdbRegisterExternalMitigation(friendrequest_counter) */
twdbRegisterExternalMitigation("friendrequest_counter", twdbMitigateClothcacheFriendrequestCounter)

/* twdbFriendslistClothcacheTwdsHookRegistered */
let twdbFriendslistClothcacheTwdsHookRegistered = false

/* twdbClothcacheFriendslistPrefCaptured */
let twdbClothcacheFriendslistPrefCaptured = false

/* twdbClothcacheFriendslistUserPref */
let twdbClothcacheFriendslistUserPref = null

/* twdbMitigateClothcacheFriendslistWindow */
function twdbMitigateClothcacheFriendslistWindow() {
	if (!Settings.get("friendslist_window_info")) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		try {
			const twds = window.TWDS
			if (!twds || !twds.settings || typeof twds.settings !== "object") {
				return
			}
			if (!twdbClothcacheFriendslistPrefCaptured) {
				const p = twds.settings.misc_enhance_friendslistwindow
				if (typeof p === "boolean") {
					twdbClothcacheFriendslistUserPref = p
				} else {
					twdbClothcacheFriendslistUserPref = true
				}
				twdbClothcacheFriendslistPrefCaptured = true
			}
			twds.settings.misc_enhance_friendslistwindow = false
			if (typeof $ !== "undefined") {
				$(".TWDS_friendslistwindow_num").remove()
			}
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (!twdbFriendslistClothcacheTwdsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbFriendslistClothcacheTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbFriendslistClothcacheTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbRestoreClothcacheFriendslistWindow */
function twdbRestoreClothcacheFriendslistWindow() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheFriendslistPrefCaptured = false
		twdbClothcacheFriendslistUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheFriendslistPrefCaptured = false
			twdbClothcacheFriendslistUserPref = null
			return
		}
		if (twdbClothcacheFriendslistPrefCaptured) {
			twds.settings.misc_enhance_friendslistwindow = twdbClothcacheFriendslistUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheFriendslistPrefCaptured = false
	twdbClothcacheFriendslistUserPref = null
}

/* twdbSyncClothcacheFriendslistWindow */
function twdbSyncClothcacheFriendslistWindow(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheFriendslistWindow()
	} else {
		twdbRestoreClothcacheFriendslistWindow()
	}
}

/* twdbRegisterExternalMitigation(friendslist_window_info) */
twdbRegisterExternalMitigation("friendslist_window_info", twdbMitigateClothcacheFriendslistWindow)

/* twdbEventCurrencyTwdsHookRegistered */
let twdbEventCurrencyTwdsHookRegistered = false

/* twdbClothcacheEventCurrencyFastclickCaptured */
let twdbClothcacheEventCurrencyFastclickCaptured = false

/* twdbClothcacheEventCurrencyFastclickOrig */
let twdbClothcacheEventCurrencyFastclickOrig = null

/* twdbClothcacheEventCurrencyFastclickNoop */
function twdbClothcacheEventCurrencyFastclickNoop() { }

/* twdbMitigateClothcacheEventCurrencyClickSendAll */
function twdbMitigateClothcacheEventCurrencyClickSendAll() {
	if (!Settings.get("event_currency_click_send_all", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		if (!Settings.get("event_currency_click_send_all", true)) {
			return
		}
		try {
			const twds = window.TWDS
			if (!twds || !twds.friends || typeof twds.friends !== "object") {
				return
			}
			const cur = twds.friends.fastclick
			if (!twdbClothcacheEventCurrencyFastclickCaptured) {
				if (typeof cur === "function" && cur !== twdbClothcacheEventCurrencyFastclickNoop) {
					twdbClothcacheEventCurrencyFastclickOrig = cur
				}
				twdbClothcacheEventCurrencyFastclickCaptured = true
			}
			twds.friends.fastclick = twdbClothcacheEventCurrencyFastclickNoop
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (!twdbEventCurrencyTwdsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbEventCurrencyTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbEventCurrencyTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
}

/* twdbRestoreClothcacheEventCurrencyClickSendAll */
function twdbRestoreClothcacheEventCurrencyClickSendAll() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheEventCurrencyFastclickCaptured = false
		twdbClothcacheEventCurrencyFastclickOrig = null
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.friends && typeof twdbClothcacheEventCurrencyFastclickOrig === "function") {
			twds.friends.fastclick = twdbClothcacheEventCurrencyFastclickOrig
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheEventCurrencyFastclickCaptured = false
	twdbClothcacheEventCurrencyFastclickOrig = null
}

/* twdbSyncClothcacheEventCurrencyClickSendAll */
function twdbSyncClothcacheEventCurrencyClickSendAll(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheEventCurrencyClickSendAll()
	} else {
		twdbRestoreClothcacheEventCurrencyClickSendAll()
	}
}

/* twdbRegisterExternalMitigation(event_currency_click_send_all) */
twdbRegisterExternalMitigation("event_currency_click_send_all", twdbMitigateClothcacheEventCurrencyClickSendAll)

/* twdbClothcacheTaskqueueFaviconTwdsHookRegistered */
let twdbClothcacheTaskqueueFaviconTwdsHookRegistered = false

/* twdbClothcacheTaskqueueFaviconPrefsCaptured */
let twdbClothcacheTaskqueueFaviconPrefsCaptured = false

/* twdbClothcacheTaskqueueFaviconUserPrefs */
let twdbClothcacheTaskqueueFaviconUserPrefs = Object.create(null)

/* twdbClothcacheTaskqueueFaviconHandlerBackup */
let twdbClothcacheTaskqueueFaviconHandlerBackup = null

/* twdbClothcacheTaskqueueFaviconAnyOursOn */
function twdbClothcacheTaskqueueFaviconAnyOursOn() {
	return !!(
		Settings.get("taskqueue_length_in_favicon", false) ||
		Settings.get("taskqueue_idle_in_favicon", false) ||
		Settings.get("taskqueue_sleep_in_favicon", false)
	)
}

/* twdbRemoveClothcacheTaskqueueFaviconDom */
function twdbRemoveClothcacheTaskqueueFaviconDom() {
	try {
		const shortcut = document.querySelector("#TWDS_shortcuticon")
		if (shortcut && shortcut.parentNode) {
			shortcut.remove()
		}
		const twds = window.TWDS
		const tq = twds && twds.taskqueue
		if (tq) {
			const my = tq.myfavicon
			if (my && my !== -1) {
				if (typeof my.remove === "function") {
					my.remove()
				} else if (my.parentNode) {
					my.parentNode.removeChild(my)
				}
			}
			tq.myfavicon = null
		}
		let old = tq && tq.oldfavicon
		if (!old || !old.isConnected) {
			old =
				document.querySelector("link.TWDS_faviconbackup") ||
				document.querySelector("link[rel='TWDS_disabled']")
		}
		const oursOwnsIcon =
			twdbClothcacheTaskqueueFaviconAnyOursOn() || !!document.querySelector("#twdb_shortcuticon")
		if (oursOwnsIcon) {
			// Keep vanilla disabled so the browser does not prefer it over #twdb_shortcuticon.
			if (old && old.isConnected) {
				old.classList.remove("TWDS_faviconbackup")
				old.classList.add("twdb_favicon_backup")
				if (old.rel === "shortcut icon" || old.rel === "TWDS_disabled") {
					old.rel = "twdb_disabled"
				}
				if (tq) {
					tq.oldfavicon = old
				}
			}
			return
		}
		if (old) {
			old.rel = "shortcut icon"
			old.classList.remove("TWDS_faviconbackup")
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateClothcacheTaskqueueFavicon */
function twdbMitigateClothcacheTaskqueueFavicon() {
	if (!twdbClothcacheTaskqueueFaviconAnyOursOn()) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		try {
			const twds = window.TWDS
			if (!twds || !twds.settings || typeof twds.settings !== "object") {
				return
			}
			if (!twdbClothcacheTaskqueueFaviconPrefsCaptured) {
				const s = twds.settings
				twdbClothcacheTaskqueueFaviconUserPrefs.taskqueue_length_in_favicon =
					typeof s.taskqueue_length_in_favicon === "boolean" ? s.taskqueue_length_in_favicon : false
				twdbClothcacheTaskqueueFaviconUserPrefs.taskqueue_length0_in_favicon =
					typeof s.taskqueue_length0_in_favicon === "boolean" ? s.taskqueue_length0_in_favicon : false
				twdbClothcacheTaskqueueFaviconUserPrefs.taskqueue_sleep_in_favicon =
					typeof s.taskqueue_sleep_in_favicon === "boolean" ? s.taskqueue_sleep_in_favicon : false
				const healthPref = s.taskqueue_show_health_in_favicon
				twdbClothcacheTaskqueueFaviconUserPrefs.taskqueue_show_health_in_favicon =
					typeof healthPref === "number" && Number.isFinite(healthPref) ? healthPref : 0
				twdbClothcacheTaskqueueFaviconPrefsCaptured = true
			}
			twds.settings.taskqueue_length_in_favicon = false
			twds.settings.taskqueue_length0_in_favicon = false
			twds.settings.taskqueue_sleep_in_favicon = false
			twds.settings.taskqueue_show_health_in_favicon = 0
			const tq = twds.taskqueue
			if (tq && typeof tq.faviconhandler === "function") {
				if (!twdbClothcacheTaskqueueFaviconHandlerBackup) {
					twdbClothcacheTaskqueueFaviconHandlerBackup = tq.faviconhandler
				}
				// Do not call the backup handler while ours is on — with settings forced
				// off it re-enables vanilla `shortcut icon` and races our overlay.
				tq.faviconhandler = function () { }
			}
			twdbRemoveClothcacheTaskqueueFaviconDom()
			if (typeof taskqueueFaviconCore !== "undefined" && taskqueueFaviconCore && typeof taskqueueFaviconCore.update === "function") {
				taskqueueFaviconCore.update()
			}
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (
		!twdbClothcacheTaskqueueFaviconTwdsHookRegistered &&
		window.TWDS &&
		typeof window.TWDS.registerStartFunc === "function"
	) {
		twdbClothcacheTaskqueueFaviconTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbClothcacheTaskqueueFaviconTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbRestoreClothcacheTaskqueueFavicon */
function twdbRestoreClothcacheTaskqueueFavicon() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheTaskqueueFaviconPrefsCaptured = false
		twdbClothcacheTaskqueueFaviconUserPrefs = Object.create(null)
		twdbClothcacheTaskqueueFaviconHandlerBackup = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.taskqueue) {
			twdbClothcacheTaskqueueFaviconPrefsCaptured = false
			twdbClothcacheTaskqueueFaviconUserPrefs = Object.create(null)
			twdbClothcacheTaskqueueFaviconHandlerBackup = null
			return
		}
		const tq = twds.taskqueue
		if (twdbClothcacheTaskqueueFaviconHandlerBackup) {
			tq.faviconhandler = twdbClothcacheTaskqueueFaviconHandlerBackup
			twdbClothcacheTaskqueueFaviconHandlerBackup = null
		}
		if (twds.settings && twdbClothcacheTaskqueueFaviconPrefsCaptured) {
			const p = twdbClothcacheTaskqueueFaviconUserPrefs
			twds.settings.taskqueue_length_in_favicon = p.taskqueue_length_in_favicon
			twds.settings.taskqueue_length0_in_favicon = p.taskqueue_length0_in_favicon
			twds.settings.taskqueue_sleep_in_favicon = p.taskqueue_sleep_in_favicon
			twds.settings.taskqueue_show_health_in_favicon = p.taskqueue_show_health_in_favicon
		}
		if (typeof tq.faviconhandler === "function") {
			tq.faviconhandler()
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheTaskqueueFaviconPrefsCaptured = false
	twdbClothcacheTaskqueueFaviconUserPrefs = Object.create(null)
}

/* twdbSyncClothcacheTaskqueueFavicon */
function twdbSyncClothcacheTaskqueueFavicon() {
	if (twdbClothcacheTaskqueueFaviconAnyOursOn()) {
		twdbMitigateClothcacheTaskqueueFavicon()
	} else {
		twdbRestoreClothcacheTaskqueueFavicon()
	}
}

/* twdbRegisterExternalMitigation(taskqueue_length_in_favicon) */
twdbRegisterExternalMitigation("taskqueue_length_in_favicon", twdbMitigateClothcacheTaskqueueFavicon)

/* twdbRegisterExternalMitigation(taskqueue_idle_in_favicon) */
twdbRegisterExternalMitigation("taskqueue_idle_in_favicon", twdbMitigateClothcacheTaskqueueFavicon)

/* twdbRegisterExternalMitigation(taskqueue_sleep_in_favicon) */
twdbRegisterExternalMitigation("taskqueue_sleep_in_favicon", twdbMitigateClothcacheTaskqueueFavicon)

/* twdbClothcacheTaskqueueLogsPrefCaptured */
let twdbClothcacheTaskqueueLogsPrefCaptured = false

/* twdbClothcacheTaskqueueLogsUserPref */
let twdbClothcacheTaskqueueLogsUserPref = null

/* twdbClothcacheTaskqueueLogsTwdsHookRegistered */
let twdbClothcacheTaskqueueLogsTwdsHookRegistered = false

/* twdbClothcacheNextactionUpdateBackup */
let twdbClothcacheNextactionUpdateBackup = null

/* twdbMitigateClothcacheTaskqueueLogs */
function twdbMitigateClothcacheTaskqueueLogs() {
	if (!Settings.get("taskqueue_logs", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		try {
			const twds = window.TWDS
			if (!twds || !twds.settings || typeof twds.settings !== "object") {
				return
			}
			if (!twdbClothcacheTaskqueueLogsPrefCaptured) {
				const pref = twds.settings.taskqueue_nextaction
				twdbClothcacheTaskqueueLogsUserPref = typeof pref === "boolean" ? pref : true
				twdbClothcacheTaskqueueLogsPrefCaptured = true
			}
			twds.settings.taskqueue_nextaction = false
			if (typeof $ !== "undefined") {
				$("#ui_bottomright #TWDS_nextaction").remove()
			}
			const na = twds.nextaction
			if (na && typeof na.update === "function") {
				if (!twdbClothcacheNextactionUpdateBackup) {
					twdbClothcacheNextactionUpdateBackup = na.update
				}
				na.update = function () { }
				if (typeof twdbClothcacheNextactionUpdateBackup === "function") {
					try {
						twdbClothcacheNextactionUpdateBackup.call(na, true)
					} catch (_e2) {
						/* ignore */
					}
				}
			}
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (
		!twdbClothcacheTaskqueueLogsTwdsHookRegistered &&
		window.TWDS &&
		typeof window.TWDS.registerStartFunc === "function"
	) {
		twdbClothcacheTaskqueueLogsTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbClothcacheTaskqueueLogsTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbRestoreClothcacheTaskqueueLogs */
function twdbRestoreClothcacheTaskqueueLogs() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheTaskqueueLogsPrefCaptured = false
		twdbClothcacheTaskqueueLogsUserPref = null
		twdbClothcacheNextactionUpdateBackup = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheTaskqueueLogsPrefCaptured = false
			twdbClothcacheTaskqueueLogsUserPref = null
			twdbClothcacheNextactionUpdateBackup = null
			return
		}
		if (twdbClothcacheTaskqueueLogsPrefCaptured) {
			twds.settings.taskqueue_nextaction = twdbClothcacheTaskqueueLogsUserPref
		}
		const na = twds.nextaction
		if (na && twdbClothcacheNextactionUpdateBackup) {
			na.update = twdbClothcacheNextactionUpdateBackup
			twdbClothcacheNextactionUpdateBackup = null
		}
		if (
			twdbClothcacheTaskqueueLogsPrefCaptured &&
			twdbClothcacheTaskqueueLogsUserPref &&
			na &&
			typeof na.queueupdate === "function"
		) {
			na.queueupdate()
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheTaskqueueLogsPrefCaptured = false
	twdbClothcacheTaskqueueLogsUserPref = null
}

/* twdbSyncClothcacheTaskqueueLogs */
function twdbSyncClothcacheTaskqueueLogs(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheTaskqueueLogs()
	} else {
		twdbRestoreClothcacheTaskqueueLogs()
	}
}

/* twdbRegisterExternalMitigation(taskqueue_logs) */
twdbRegisterExternalMitigation("taskqueue_logs", twdbMitigateClothcacheTaskqueueLogs)

/* twdbClothcacheWofOktoberfestSpeedupPrefCaptured */
let twdbClothcacheWofOktoberfestSpeedupPrefCaptured = false

/* twdbClothcacheWofOktoberfestSpeedupUserPref */
let twdbClothcacheWofOktoberfestSpeedupUserPref = null

/* twdbMitigateClothcacheWofOktoberfestSpeedup */
function twdbMitigateClothcacheWofOktoberfestSpeedup() {
	if (!Settings.get("wof_oktoberfest_speedup", false)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	if (typeof twdbEnsureClothcacheFeatureGuards === "function") {
		twdbEnsureClothcacheFeatureGuards()
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheWofOktoberfestSpeedupPrefCaptured) {
			const pref = twds.settings.misc_gamblewindow_speedup
			twdbClothcacheWofOktoberfestSpeedupUserPref = typeof pref === "boolean" ? pref : false
			twdbClothcacheWofOktoberfestSpeedupPrefCaptured = true
		}
		twds.settings.misc_gamblewindow_speedup = false
		twdbForceClothcacheGatedCheckboxesOff()
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreClothcacheWofOktoberfestSpeedup */
function twdbRestoreClothcacheWofOktoberfestSpeedup() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheWofOktoberfestSpeedupPrefCaptured = false
		twdbClothcacheWofOktoberfestSpeedupUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheWofOktoberfestSpeedupPrefCaptured = false
			twdbClothcacheWofOktoberfestSpeedupUserPref = null
			return
		}
		if (twdbClothcacheWofOktoberfestSpeedupPrefCaptured) {
			twds.settings.misc_gamblewindow_speedup = twdbClothcacheWofOktoberfestSpeedupUserPref
			// Clothcache only patches in its setting callback; re-apply / restore animateIcons ourselves.
			const gw = window.GambleWindow
			if (gw && typeof gw._TWDS_backup_animateIcons === "function") {
				if (twdbClothcacheWofOktoberfestSpeedupUserPref) {
					const patchedSrc = gw._TWDS_backup_animateIcons
						.toString()
						.replace(/\b200\b/g, "20")
						.replace(/\b500\b/, "50")
					// eslint-disable-next-line no-eval
					eval("GambleWindow.animateIcons=" + patchedSrc)
				} else {
					gw.animateIcons = gw._TWDS_backup_animateIcons
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheWofOktoberfestSpeedupPrefCaptured = false
	twdbClothcacheWofOktoberfestSpeedupUserPref = null
}

/* twdbSyncClothcacheWofOktoberfestSpeedup */
function twdbSyncClothcacheWofOktoberfestSpeedup(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheWofOktoberfestSpeedup()
	} else {
		twdbRestoreClothcacheWofOktoberfestSpeedup()
	}
}

/* twdbRegisterExternalMitigation(wof_oktoberfest_speedup) */
twdbRegisterExternalMitigation("wof_oktoberfest_speedup", twdbMitigateClothcacheWofOktoberfestSpeedup)

/* twdbClothcacheFortbattlePopupMovePrefCaptured */
let twdbClothcacheFortbattlePopupMovePrefCaptured = false

/* twdbClothcacheFortbattlePopupMoveUserPref */
let twdbClothcacheFortbattlePopupMoveUserPref = null

/* twdbGateClothcacheFbmiscShowCellPopupHtml5 */
function twdbGateClothcacheFbmiscShowCellPopupHtml5() {
	try {
		const twds = window.TWDS
		if (!twds || !twds.fbmisc || typeof twds.fbmisc.showCellPopupHtml5 !== "function") {
			return
		}
		const raw = twds.fbmisc.showCellPopupHtml5
		if (raw.__twdbFbmiscMoveGated) {
			return
		}
		const gated = function twdbGatedFbmiscShowCellPopupHtml5(x, y, cellIdx) {
			const oursDock =
				(typeof Settings !== "undefined" && Settings.get("fortbattle_popup", true)) ||
				(typeof Settings !== "undefined" && Settings.get("fortbattle_popup_move", true))
			const ccWantsMove = !!(twds.settings && twds.settings.fbmisc_movepopup)
			// ClothCalc docking or their pref off → never pin to window corner with fake clientX/Y
			if (oursDock || !ccWantsMove) {
				if (this.popup && this.popup.idx !== cellIdx) {
					this.changeCellPopupText(cellIdx)
				} else if (this.popup && typeof this.popup.updatePosition === "function") {
					this.popup.updatePosition({ clientX: x, clientY: y }, true)
				}
				return
			}
			return raw.apply(this, arguments)
		}
		gated.__twdbFbmiscMoveGated = true
		gated.__twdbFbmiscMoveRaw = raw
		twds.fbmisc.showCellPopupHtml5 = gated
		if (
			typeof FortBattleWindow !== "undefined" &&
			FortBattleWindow.showCellPopupHtml5 === raw
		) {
			FortBattleWindow.showCellPopupHtml5 = gated
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateClothcacheFortbattlePopupMove */
function twdbMitigateClothcacheFortbattlePopupMove() {
	const oursMove = Settings.get("fortbattle_popup_move", true)
	const oursPopup = Settings.get("fortbattle_popup", true)
	if (!oursMove && !oursPopup) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheFortbattlePopupMovePrefCaptured) {
			const pref = twds.settings.fbmisc_movepopup
			twdbClothcacheFortbattlePopupMoveUserPref = typeof pref === "boolean" ? pref : true
			twdbClothcacheFortbattlePopupMovePrefCaptured = true
		}
		// Pref is cosmetic in clothcache (their patch ignores it); still force off for UI parity.
		if (oursMove || oursPopup) {
			twds.settings.fbmisc_movepopup = false
		}
	} catch (_e) {
		/* ignore */
	}
	twdbGateClothcacheFbmiscShowCellPopupHtml5()
	if (oursMove && typeof twdbInstallFortbattlePopupMovePatch === "function") {
		twdbInstallFortbattlePopupMovePatch()
	}
}

/* twdbRestoreClothcacheFortbattlePopupMove */
function twdbRestoreClothcacheFortbattlePopupMove() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheFortbattlePopupMovePrefCaptured = false
		twdbClothcacheFortbattlePopupMoveUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.fbmisc && typeof twds.fbmisc.showCellPopupHtml5 === "function") {
			const cur = twds.fbmisc.showCellPopupHtml5
			if (cur.__twdbFbmiscMoveGated && typeof cur.__twdbFbmiscMoveRaw === "function") {
				twds.fbmisc.showCellPopupHtml5 = cur.__twdbFbmiscMoveRaw
				if (
					typeof FortBattleWindow !== "undefined" &&
					FortBattleWindow.showCellPopupHtml5 === cur
				) {
					FortBattleWindow.showCellPopupHtml5 = cur.__twdbFbmiscMoveRaw
				}
			}
		}
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheFortbattlePopupMovePrefCaptured = false
			twdbClothcacheFortbattlePopupMoveUserPref = null
			return
		}
		if (twdbClothcacheFortbattlePopupMovePrefCaptured) {
			twds.settings.fbmisc_movepopup = twdbClothcacheFortbattlePopupMoveUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheFortbattlePopupMovePrefCaptured = false
	twdbClothcacheFortbattlePopupMoveUserPref = null
}

/* twdbSyncClothcacheFortbattlePopupMove */
function twdbSyncClothcacheFortbattlePopupMove(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheFortbattlePopupMove()
		if (typeof snippetsFortbattlePopupMove === "function") {
			snippetsFortbattlePopupMove()
		}
	} else {
		// Keep clothcache gated while enriched fortbattle_popup is still on
		if (Settings.get("fortbattle_popup", true)) {
			twdbMitigateClothcacheFortbattlePopupMove()
			if (typeof twdbUninstallFortbattlePopupMove === "function") {
				twdbUninstallFortbattlePopupMove()
			}
			return
		}
		twdbRestoreClothcacheFortbattlePopupMove()
		if (typeof twdbUninstallFortbattlePopupMove === "function") {
			twdbUninstallFortbattlePopupMove()
		}
	}
}

/* twdbClothcacheVipendtimePrefCaptured */
let twdbClothcacheVipendtimePrefCaptured = false

/* twdbClothcacheVipendtimeUserPref */
let twdbClothcacheVipendtimeUserPref = null

/* twdbVipendtimeClothcacheTwdsHookRegistered */
let twdbVipendtimeClothcacheTwdsHookRegistered = false

/* twdbVipendtimeClothcacheGuardIntervalId */
let twdbVipendtimeClothcacheGuardIntervalId = 0

/* twdbClothcacheVipendtimeOriginalHandler */
let twdbClothcacheVipendtimeOriginalHandler = null

/* twdbMitigateClothcacheVipendtimeShow */
function twdbMitigateClothcacheVipendtimeShow() {
	if (!Settings.get("vipendtime_show", false)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		try {
			const twds = window.TWDS
			if (!twds || !twds.settings || typeof twds.settings !== "object") {
				return
			}
			if (!twdbClothcacheVipendtimePrefCaptured) {
				const pref = twds.settings.vipendtime_show
				twdbClothcacheVipendtimeUserPref = typeof pref === "boolean" ? pref : false
				twdbClothcacheVipendtimePrefCaptured = true
			}
			const vip = twds.vipendtime
			if (vip && typeof vip === "object") {
				// Hard-disable clothcache's periodic writer while our feature is active.
				if (!twdbClothcacheVipendtimeOriginalHandler && typeof vip.handler === "function") {
					twdbClothcacheVipendtimeOriginalHandler = vip.handler
				}
				if (vip.interval) {
					window.clearInterval(vip.interval)
					vip.interval = 0
				}
				vip.handler = function () { }
			}
			twds.settings.vipendtime_show = false
			if (typeof $ !== "undefined") {
				$("#buffbars .buffbar_vip .bag_item_mini .TWDS_vipendtime").remove()
			}
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (!twdbVipendtimeClothcacheTwdsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbVipendtimeClothcacheTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbVipendtimeClothcacheTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
	if (!twdbVipendtimeClothcacheGuardIntervalId) {
		twdbVipendtimeClothcacheGuardIntervalId = window.setInterval(run, 5000)
	}
}

/* twdbRestoreClothcacheVipendtimeShow */
function twdbRestoreClothcacheVipendtimeShow() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheVipendtimePrefCaptured = false
		twdbClothcacheVipendtimeUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheVipendtimePrefCaptured = false
			twdbClothcacheVipendtimeUserPref = null
			return
		}
		if (twdbClothcacheVipendtimePrefCaptured) {
			twds.settings.vipendtime_show = twdbClothcacheVipendtimeUserPref
		}
		const vip = twds.vipendtime
		if (vip && typeof vip === "object") {
			if (twdbClothcacheVipendtimeOriginalHandler) {
				vip.handler = twdbClothcacheVipendtimeOriginalHandler
			}
			if (vip.interval) {
				window.clearInterval(vip.interval)
				vip.interval = 0
			}
			if (twdbClothcacheVipendtimePrefCaptured && twdbClothcacheVipendtimeUserPref && typeof vip.handler === "function") {
				vip.handler()
				vip.interval = window.setInterval(vip.handler, 60 * 1000)
			}
		}
	} catch (_e) {
		/* ignore */
	}
	if (twdbVipendtimeClothcacheGuardIntervalId) {
		window.clearInterval(twdbVipendtimeClothcacheGuardIntervalId)
		twdbVipendtimeClothcacheGuardIntervalId = 0
	}
	twdbClothcacheVipendtimePrefCaptured = false
	twdbClothcacheVipendtimeUserPref = null
	twdbClothcacheVipendtimeOriginalHandler = null
}

/* twdbSyncClothcacheVipendtimeShow */
function twdbSyncClothcacheVipendtimeShow(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheVipendtimeShow()
	} else {
		twdbRestoreClothcacheVipendtimeShow()
	}
}

/* twdbRegisterExternalMitigation(vipendtime_show) */
twdbRegisterExternalMitigation("vipendtime_show", twdbMitigateClothcacheVipendtimeShow)

/* twdbClothcacheTownwindowAlliancePrefCaptured */
let twdbClothcacheTownwindowAlliancePrefCaptured = false

/* twdbClothcacheTownwindowAllianceUserPref */
let twdbClothcacheTownwindowAllianceUserPref = null

/* twdbMitigateClothcacheTownwindowAlliance */
function twdbMitigateClothcacheTownwindowAlliance() {
	if (!Settings.get("townwindow_alliance", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheTownwindowAlliancePrefCaptured) {
			const pref = twds.settings.townwindow_alliance
			twdbClothcacheTownwindowAllianceUserPref = typeof pref === "boolean" ? pref : true
			twdbClothcacheTownwindowAlliancePrefCaptured = true
		}
		twds.settings.townwindow_alliance = false
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreClothcacheTownwindowAlliance */
function twdbRestoreClothcacheTownwindowAlliance() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheTownwindowAlliancePrefCaptured = false
		twdbClothcacheTownwindowAllianceUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheTownwindowAlliancePrefCaptured = false
			twdbClothcacheTownwindowAllianceUserPref = null
			return
		}
		if (twdbClothcacheTownwindowAlliancePrefCaptured) {
			twds.settings.townwindow_alliance = twdbClothcacheTownwindowAllianceUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheTownwindowAlliancePrefCaptured = false
	twdbClothcacheTownwindowAllianceUserPref = null
}

/* twdbSyncClothcacheTownwindowAlliance */
function twdbSyncClothcacheTownwindowAlliance(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheTownwindowAlliance()
	} else {
		twdbRestoreClothcacheTownwindowAlliance()
	}
}

/* twdbClothcacheProfileCraftPointsPrefCaptured */
let twdbClothcacheProfileCraftPointsPrefCaptured = false

/* twdbClothcacheProfileCraftPointsUserPref */
let twdbClothcacheProfileCraftPointsUserPref = null

/* twdbMitigateClothcacheProfileCraftPoints */
function twdbMitigateClothcacheProfileCraftPoints() {
	if (!Settings.get("profile_craft_points", false)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheProfileCraftPointsPrefCaptured) {
			const pref = twds.settings.profilewindow_craftpoints
			twdbClothcacheProfileCraftPointsUserPref = typeof pref === "boolean" ? pref : true
			twdbClothcacheProfileCraftPointsPrefCaptured = true
		}
		twds.settings.profilewindow_craftpoints = false
		if (typeof $ !== "undefined") {
			$(".TWDS_craftpoints").remove()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreClothcacheProfileCraftPoints */
function twdbRestoreClothcacheProfileCraftPoints() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheProfileCraftPointsPrefCaptured = false
		twdbClothcacheProfileCraftPointsUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheProfileCraftPointsPrefCaptured = false
			twdbClothcacheProfileCraftPointsUserPref = null
			return
		}
		if (twdbClothcacheProfileCraftPointsPrefCaptured) {
			twds.settings.profilewindow_craftpoints = twdbClothcacheProfileCraftPointsUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheProfileCraftPointsPrefCaptured = false
	twdbClothcacheProfileCraftPointsUserPref = null
}

/* twdbClothcacheFbCharIconsPrefCaptured */
let twdbClothcacheFbCharIconsPrefCaptured = false

/* twdbClothcacheFbCharIconsUserPref */
let twdbClothcacheFbCharIconsUserPref = null

/* twdbMitigateClothcacheFbCharIcons */
function twdbMitigateClothcacheFbCharIcons() {
	if (!Settings.get("fortbattle_player_icons", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheFbCharIconsPrefCaptured) {
			const pref = twds.settings.fbmisc_charicons
			twdbClothcacheFbCharIconsUserPref = typeof pref === "boolean" ? pref : true
			twdbClothcacheFbCharIconsPrefCaptured = true
		}
		twds.settings.fbmisc_charicons = false
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreClothcacheFbCharIcons */
function twdbRestoreClothcacheFbCharIcons() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheFbCharIconsPrefCaptured = false
		twdbClothcacheFbCharIconsUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheFbCharIconsPrefCaptured = false
			twdbClothcacheFbCharIconsUserPref = null
			return
		}
		if (twdbClothcacheFbCharIconsPrefCaptured) {
			twds.settings.fbmisc_charicons = twdbClothcacheFbCharIconsUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheFbCharIconsPrefCaptured = false
	twdbClothcacheFbCharIconsUserPref = null
}

/* twdbClothcacheFbChattopicPrefCaptured */
let twdbClothcacheFbChattopicPrefCaptured = false

/* twdbClothcacheFbChattopicUserPref */
let twdbClothcacheFbChattopicUserPref = null

/* twdbMitigateClothcacheFbChattopic */
function twdbMitigateClothcacheFbChattopic() {
	if (!Settings.get("fortbattle_chat_topic", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheFbChattopicPrefCaptured) {
			const pref = twds.settings.fbmisc_chattopic
			twdbClothcacheFbChattopicUserPref = typeof pref === "boolean" ? pref : true
			twdbClothcacheFbChattopicPrefCaptured = true
		}
		twds.settings.fbmisc_chattopic = false
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreClothcacheFbChattopic */
function twdbRestoreClothcacheFbChattopic() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheFbChattopicPrefCaptured = false
		twdbClothcacheFbChattopicUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheFbChattopicPrefCaptured = false
			twdbClothcacheFbChattopicUserPref = null
			return
		}
		if (twdbClothcacheFbChattopicPrefCaptured) {
			twds.settings.fbmisc_chattopic = twdbClothcacheFbChattopicUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheFbChattopicPrefCaptured = false
	twdbClothcacheFbChattopicUserPref = null
}

/* twdbClothcacheFortbattleBetterCtrlPrefCaptured */
let twdbClothcacheFortbattleBetterCtrlPrefCaptured = false

/* twdbClothcacheFortbattleBetterCtrlUserPref */
let twdbClothcacheFortbattleBetterCtrlUserPref = null

/* twdbMitigateClothcacheFortbattleBetterControlButtons */
function twdbMitigateClothcacheFortbattleBetterControlButtons() {
	if (!Settings.get("fortbattle_better_control_buttons", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheFortbattleBetterCtrlPrefCaptured) {
			const pref = twds.settings.fbmisc_controlbuttons
			twdbClothcacheFortbattleBetterCtrlUserPref = typeof pref === "boolean" ? pref : true
			twdbClothcacheFortbattleBetterCtrlPrefCaptured = true
		}
		twds.settings.fbmisc_controlbuttons = false
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreClothcacheFortbattleBetterControlButtons */
function twdbRestoreClothcacheFortbattleBetterControlButtons() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheFortbattleBetterCtrlPrefCaptured = false
		twdbClothcacheFortbattleBetterCtrlUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheFortbattleBetterCtrlPrefCaptured = false
			twdbClothcacheFortbattleBetterCtrlUserPref = null
			return
		}
		if (twdbClothcacheFortbattleBetterCtrlPrefCaptured) {
			twds.settings.fbmisc_controlbuttons = twdbClothcacheFortbattleBetterCtrlUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheFortbattleBetterCtrlPrefCaptured = false
	twdbClothcacheFortbattleBetterCtrlUserPref = null
}

/* twdbFortbattleBetterCtrlTwdsHookRegistered */
let twdbFortbattleBetterCtrlTwdsHookRegistered = false

/* twdbMitigateClothcacheFortbattleBetterControlButtonsBundle */
function twdbMitigateClothcacheFortbattleBetterControlButtonsBundle() {
	if (!Settings.get("fortbattle_better_control_buttons", true)) {
		return
	}
	twdbMitigateClothcacheFortbattleBetterControlButtons()
	if (typeof twdbApplyFortbattleBetterControlButtonsPatch === "function") {
		twdbApplyFortbattleBetterControlButtonsPatch()
	}
	if (!twdbFortbattleBetterCtrlTwdsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbFortbattleBetterCtrlTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(function () {
				twdbMitigateClothcacheFortbattleBetterControlButtons()
				if (typeof twdbApplyFortbattleBetterControlButtonsPatch === "function") {
					twdbApplyFortbattleBetterControlButtonsPatch()
				}
			})
		} catch (_e) {
			twdbFortbattleBetterCtrlTwdsHookRegistered = false
		}
	}
	const run = function () {
		twdbMitigateClothcacheFortbattleBetterControlButtons()
		if (typeof twdbApplyFortbattleBetterControlButtonsPatch === "function") {
			twdbApplyFortbattleBetterControlButtonsPatch()
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbSyncClothcacheFortbattleBetterControlButtons */
function twdbSyncClothcacheFortbattleBetterControlButtons(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheFortbattleBetterControlButtonsBundle()
	} else {
		if (typeof twdbRemoveFortbattleBetterControlButtonsPatch === "function") {
			twdbRemoveFortbattleBetterControlButtonsPatch()
		}
		twdbRestoreClothcacheFortbattleBetterControlButtons()
	}
}

/* twdbRegisterExternalMitigation(fortbattle_better_control_buttons) */
twdbRegisterExternalMitigation(
	"fortbattle_better_control_buttons",
	twdbMitigateClothcacheFortbattleBetterControlButtonsBundle
)

/* twdbNotificationsMaxCountClothcacheTwdsHookRegistered */
let twdbNotificationsMaxCountClothcacheTwdsHookRegistered = false

/* twdbMitigateClothcacheNotificationsMaxCount */
function twdbMitigateClothcacheNotificationsMaxCount() {
	const run = function () {
		try {
			const v = twdbNotificationsMaxCountClampFromSettings()
			const twds = window.TWDS
			if (twds && twds.settings && typeof twds.settings === "object") {
				twds.settings.misc_notibar_main_max = v
			}
			if (typeof snippetsNotificationsMaxCountApply === "function") {
				snippetsNotificationsMaxCountApply(v)
			}
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (
		!twdbNotificationsMaxCountClothcacheTwdsHookRegistered &&
		window.TWDS &&
		typeof window.TWDS.registerStartFunc === "function"
	) {
		twdbNotificationsMaxCountClothcacheTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbNotificationsMaxCountClothcacheTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbRegisterExternalMitigation(notifications_max_count) */
twdbRegisterExternalMitigation("notifications_max_count", twdbMitigateClothcacheNotificationsMaxCount)

/* twdbClothcacheBankingAutoHometownPrefCaptured */
let twdbClothcacheBankingAutoHometownPrefCaptured = false

/* twdbClothcacheBankingAutoHometownUserPref */
let twdbClothcacheBankingAutoHometownUserPref = null

/* twdbClothcacheBankingAutoHometownRetryTimer */
let twdbClothcacheBankingAutoHometownRetryTimer = null

/* twdbMitigateClothcacheBankingAutoHometown */
function twdbMitigateClothcacheBankingAutoHometown() {
	if (!Settings.get("auto_deposit", false)) {
		return
	}
	const attempt = () => {
		if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
			return false
		}
		try {
			if (typeof twdbEnsureClothcacheFeatureGuards === "function") {
				twdbEnsureClothcacheFeatureGuards()
			}
			const twds = window.TWDS
			if (!twds || !twds.settings || typeof twds.settings !== "object") {
				return false
			}
			if (!twdbClothcacheBankingAutoHometownPrefCaptured) {
				const pref = twds.settings.banking_auto_hometown
				twdbClothcacheBankingAutoHometownUserPref = typeof pref === "boolean" ? pref : false
				twdbClothcacheBankingAutoHometownPrefCaptured = true
			}
			twds.settings.banking_auto_hometown = false
			if (twds.banking && typeof twds.banking.autohome_toggle === "function") {
				twds.banking.autohome_toggle(false)
			} else if (twds.banking && typeof twds.banking.autohome_check === "function") {
				EventHandler.unlisten("position_change", twds.banking.autohome_check)
			}
			twdbForceClothcacheGatedCheckboxesOff()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbClothcacheBankingAutoHometownRetryTimer !== null) {
			clearInterval(twdbClothcacheBankingAutoHometownRetryTimer)
			twdbClothcacheBankingAutoHometownRetryTimer = null
		}
		return
	}
	if (twdbClothcacheBankingAutoHometownRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbClothcacheBankingAutoHometownRetryTimer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbClothcacheBankingAutoHometownRetryTimer)
			twdbClothcacheBankingAutoHometownRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreClothcacheBankingAutoHometown */
function twdbRestoreClothcacheBankingAutoHometown() {
	if (twdbClothcacheBankingAutoHometownRetryTimer !== null) {
		clearInterval(twdbClothcacheBankingAutoHometownRetryTimer)
		twdbClothcacheBankingAutoHometownRetryTimer = null
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheBankingAutoHometownPrefCaptured = false
		twdbClothcacheBankingAutoHometownUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheBankingAutoHometownPrefCaptured = false
			twdbClothcacheBankingAutoHometownUserPref = null
			return
		}
		if (twdbClothcacheBankingAutoHometownPrefCaptured) {
			twds.settings.banking_auto_hometown = twdbClothcacheBankingAutoHometownUserPref
			if (
				twdbClothcacheBankingAutoHometownUserPref &&
				twds.banking &&
				typeof twds.banking.autohome_toggle === "function"
			) {
				twds.banking.autohome_toggle(true)
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheBankingAutoHometownPrefCaptured = false
	twdbClothcacheBankingAutoHometownUserPref = null
}

/* twdbRegisterExternalMitigation(auto_deposit) */
twdbRegisterExternalMitigation("auto_deposit", twdbMitigateAutoDepositExternals)

/* twdbClothcacheBankingDepositButtonPrefCaptured */
let twdbClothcacheBankingDepositButtonPrefCaptured = false

/* twdbClothcacheBankingDepositButtonUserPref */
let twdbClothcacheBankingDepositButtonUserPref = null

/* twdbClothcacheBankingDepositButtonRetryTimer */
let twdbClothcacheBankingDepositButtonRetryTimer = null

/* twdbClothcacheDepositInitWrapped */
let twdbClothcacheDepositInitWrapped = false

/* twdbEnsureClothcacheDepositInitWrap */
function twdbEnsureClothcacheDepositInitWrap() {
	const twds = window.TWDS
	if (!twds || !twds.banking || typeof twds.banking.depositinit !== "function") {
		return false
	}
	if (twdbClothcacheDepositInitWrapped || twds.banking.depositinit.__twdbDepositGate) {
		twdbClothcacheDepositInitWrapped = true
		return true
	}
	try {
		const origInit = twds.banking.depositinit
		twds.banking.depositinit = function () {
			if (Settings.get("deposit", true)) {
				try {
					twds.settings.banking_deposit_button = false
				} catch (_e) {
					/* ignore */
				}
				const depositEl = document.querySelector("#deposit")
				if (depositEl) {
					delete depositEl.onclick
				}
				if (typeof bindBankTopbarDepositClick === "function") {
					bindBankTopbarDepositClick()
				}
				return
			}
			return origInit.apply(this, arguments)
		}
		twds.banking.depositinit.__twdbDepositGate = true
		twds.banking.depositinit.__twdbOrig = origInit
		twdbClothcacheDepositInitWrapped = true
	} catch (_e2) {
		return false
	}
	return true
}

/* twdbMitigateClothcacheBankingDepositButton */
function twdbMitigateClothcacheBankingDepositButton() {
	if (!Settings.get("deposit", true)) {
		return
	}
	const attempt = () => {
		if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
			return false
		}
		try {
			if (typeof twdbEnsureClothcacheFeatureGuards === "function") {
				twdbEnsureClothcacheFeatureGuards()
			}
			const twds = window.TWDS
			if (!twds || !twds.settings || typeof twds.settings !== "object") {
				return false
			}
			if (!twdbClothcacheBankingDepositButtonPrefCaptured) {
				const pref = twds.settings.banking_deposit_button
				twdbClothcacheBankingDepositButtonUserPref = typeof pref === "boolean" ? pref : true
				twdbClothcacheBankingDepositButtonPrefCaptured = true
			}
			twds.settings.banking_deposit_button = false
			twdbEnsureClothcacheDepositInitWrap()
			const depositEl = document.querySelector("#deposit")
			if (depositEl) {
				delete depositEl.onclick
			}
			if (twds.banking && typeof twds.banking.depositinit === "function") {
				twds.banking.depositinit()
			}
			if (typeof bindBankTopbarDepositClick === "function") {
				bindBankTopbarDepositClick()
			}
			twdbForceClothcacheGatedCheckboxesOff()
		} catch (_e) {
			/* ignore */
		}
		return twdbClothcacheDepositInitWrapped || !!(window.TWDS && window.TWDS.banking)
	}
	if (attempt() && twdbClothcacheDepositInitWrapped) {
		if (twdbClothcacheBankingDepositButtonRetryTimer !== null) {
			clearInterval(twdbClothcacheBankingDepositButtonRetryTimer)
			twdbClothcacheBankingDepositButtonRetryTimer = null
		}
		return
	}
	if (twdbClothcacheBankingDepositButtonRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbClothcacheBankingDepositButtonRetryTimer = setInterval(() => {
		attempts++
		if ((attempt() && twdbClothcacheDepositInitWrapped) || attempts >= 40) {
			clearInterval(twdbClothcacheBankingDepositButtonRetryTimer)
			twdbClothcacheBankingDepositButtonRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreClothcacheBankingDepositButton */
function twdbRestoreClothcacheBankingDepositButton() {
	if (twdbClothcacheBankingDepositButtonRetryTimer !== null) {
		clearInterval(twdbClothcacheBankingDepositButtonRetryTimer)
		twdbClothcacheBankingDepositButtonRetryTimer = null
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheBankingDepositButtonPrefCaptured = false
		twdbClothcacheBankingDepositButtonUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheBankingDepositButtonPrefCaptured = false
			twdbClothcacheBankingDepositButtonUserPref = null
			return
		}
		if (twdbClothcacheBankingDepositButtonPrefCaptured) {
			twds.settings.banking_deposit_button = twdbClothcacheBankingDepositButtonUserPref
			if (twds.banking && typeof twds.banking.depositinit === "function") {
				twds.banking.depositinit()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheBankingDepositButtonPrefCaptured = false
	twdbClothcacheBankingDepositButtonUserPref = null
}

/* twdbRegisterExternalMitigation(deposit) */
twdbRegisterExternalMitigation("deposit", twdbMitigateClothcacheBankingDepositButton)

/* twdbClothcacheGateUserPrefs */
const twdbClothcacheGateUserPrefs = Object.create(null)

/* TWDB_CLOTHCACHE_SETTING_GATES */
const TWDB_CLOTHCACHE_SETTING_GATES = [
	{ twdsKey: "itempopup_enable", settingId: "item_tooltip_v3", defaultOn: true },
	{ twdsKey: "friendrequestcounter", settingId: "friendrequest_counter", defaultOn: true },
	{ twdsKey: "misc_enhance_friendslistwindow", settingId: "friendslist_window_info", defaultOn: true },
	{ twdsKey: "misc_wof_showcount", settingId: "wof_rewards_count", defaultOn: true },
	{ twdsKey: "misc_avoid_nuggets", settingId: "wof_nuggets_off", defaultOn: false },
	{ twdsKey: "jobwindow_show_collectibles", settingId: "job_show_collectibles", defaultOn: true },
	{ twdsKey: "jobwindow_show_luckp", settingId: "job_show_luck", defaultOn: true },
	{ twdsKey: "taskqueue_length_in_favicon", settingId: "taskqueue_length_in_favicon", defaultOn: true },
	{ twdsKey: "taskqueue_length0_in_favicon", settingId: "taskqueue_idle_in_favicon", defaultOn: true },
	{ twdsKey: "taskqueue_sleep_in_favicon", settingId: "taskqueue_sleep_in_favicon", defaultOn: true },
	{ twdsKey: "taskqueue_nextaction", settingId: "taskqueue_logs", defaultOn: true },
	{ twdsKey: "misc_daily_activities_warning", settingId: "daily_tasks_warning", defaultOn: true },
	{ twdsKey: "misc_highlight_telegrams", settingId: "unread_telegrams_highlight", defaultOn: true },
	{ twdsKey: "misc_sheriff_minbounty", settingId: "misc_sheriff_minbounty", defaultOn: true },
	{ twdsKey: "misc_gamblewindow_speedup", settingId: "wof_oktoberfest_speedup", defaultOn: false },
	{ twdsKey: "misc_mark_tracker_when_finishable", settingId: "quest_tracker_warning", defaultOn: true },
	{ twdsKey: "misc_fortbattle_chatext", settingId: "fortbattle_chat_health", defaultOn: true },
	{ twdsKey: "fbmisc_movepopup", settingId: "fortbattle_popup_move", defaultOn: true },
	{ twdsKey: "misc_profile_text_click", settingId: "click_profile_for_description", defaultOn: true },
	{ twdsKey: "vipendtime_show", settingId: "vipendtime_show", defaultOn: true },
	{ twdsKey: "market_sellstat", settingId: "market_sellstat", defaultOn: true },
	{ twdsKey: "banking_auto_hometown", settingId: "auto_deposit", defaultOn: false },
	{ twdsKey: "banking_deposit_button", settingId: "deposit", defaultOn: true },
	{ twdsKey: "townwindow_alliance", settingId: "townwindow_alliance", defaultOn: true },
	{ twdsKey: "profilewindow_craftpoints", settingId: "profile_craft_points", defaultOn: false },
	{ twdsKey: "fbmisc_charicons", settingId: "fortbattle_player_icons", defaultOn: true },
	{ twdsKey: "fbmisc_chattopic", settingId: "fortbattle_chat_topic", defaultOn: true },
	{ twdsKey: "fbmisc_controlbuttons", settingId: "fortbattle_better_control_buttons", defaultOn: true },
	{
		twdsKey: "quest_add_util_buttons",
		settingId: "quest_util_craft",
		defaultOn: false,
		alsoOn: [
			["quest_util_market", false],
			["quest_util_shop", false],
			["quest_util_wear", false],
		],
	},
	{ twdsKey: "quest_show_itemcount", settingId: "quest_util_itemcount", defaultOn: false },
	{ twdsKey: "fbmisc_fbcount", settingId: "active_fortbattle_count", defaultOn: true },
	{ twdsKey: "fbmisc_walk", settingId: "fortbattle_waytime", defaultOn: true },
	{ twdsKey: "no_jobgroup_animation", settingId: "no_jobgroup_animation", defaultOn: false },
	{ twdsKey: "quest_cancel_question", settingId: "quest_cancel", defaultOn: true },
	{ twdsKey: "quest_color_finishable", settingId: "colored_quest", defaultOn: false },
	{ twdsKey: "questgroup_show_intro", settingId: "questgroup_show_intro", defaultOn: false },
	{ twdsKey: "misc_tailor_scrollbar_fix", settingId: "town_shop_pages", defaultOn: true },
	{ twdsKey: "town_shop_collect_switch", settingId: "town_shop_collect_switch", defaultOn: true },
	{ twdsKey: "town_shop_search", settingId: "town_shop_search", defaultOn: true },
	{ twdsKey: "upshop_sell_max_minus_1", settingId: "collector_sell", defaultOn: true },
	{ twdsKey: "town_shop_maxminus1", settingId: "collector_sell", defaultOn: true },
]

/* twdbWarnClothcacheFeatureBlocked */
function twdbWarnClothcacheFeatureBlocked() {
	twdbCompatWarnDebounced(
		Language._("misc.clothcache_feature_blocked")
	)
}

/* twdbClothcacheGateBlocked */
function twdbClothcacheGateBlocked(gate) {
	if (twdbCompatSettingOn(gate.settingId, gate.defaultOn)) {
		return true
	}
	if (Array.isArray(gate.alsoOn)) {
		for (let i = 0; i < gate.alsoOn.length; i++) {
			if (twdbCompatSettingOn(gate.alsoOn[i][0], gate.alsoOn[i][1])) {
				return true
			}
		}
	}
	return false
}

/* twdbForceClothcacheGatedSettingsOff */
function twdbForceClothcacheGatedSettingsOff() {
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		for (let i = 0; i < TWDB_CLOTHCACHE_SETTING_GATES.length; i++) {
			const gate = TWDB_CLOTHCACHE_SETTING_GATES[i]
			if (twdbClothcacheGateBlocked(gate)) {
				twds.settings[gate.twdsKey] = false
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbClothcacheFindGateByTwdsKey */
function twdbClothcacheFindGateByTwdsKey(twdsKey) {
	for (let i = 0; i < TWDB_CLOTHCACHE_SETTING_GATES.length; i++) {
		if (TWDB_CLOTHCACHE_SETTING_GATES[i].twdsKey === twdsKey) {
			return TWDB_CLOTHCACHE_SETTING_GATES[i]
		}
	}
	return null
}

/* twdbClothcacheTwdsKeyBlocked */
function twdbClothcacheTwdsKeyBlocked(twdsKey) {
	const gate = twdbClothcacheFindGateByTwdsKey(twdsKey)
	return !!(gate && twdbClothcacheGateBlocked(gate))
}

/* twdbForceClothcacheGatedCheckboxesOff */
function twdbForceClothcacheGatedCheckboxesOff() {
	try {
		const $root = $("#TWDS_settings")
		if (!$root.length) {
			return
		}
		for (let i = 0; i < TWDB_CLOTHCACHE_SETTING_GATES.length; i++) {
			const gate = TWDB_CLOTHCACHE_SETTING_GATES[i]
			if (!twdbClothcacheGateBlocked(gate)) {
				continue
			}
			$root.find('input.TWDS_setting[data-setting-name="' + gate.twdsKey + '"]').each(function () {
				if (this.type === "checkbox" && this.checked) {
					this.checked = false
				}
			})
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbReassertClothcacheGateSideEffects */
function twdbReassertClothcacheGateSideEffects(gate) {
	if (!gate) {
		return
	}
	try {
		twdbApplyExternalMitigation(gate.settingId)
	} catch (_e) {
		/* ignore */
	}
	if (Array.isArray(gate.alsoOn)) {
		for (let i = 0; i < gate.alsoOn.length; i++) {
			try {
				twdbApplyExternalMitigation(gate.alsoOn[i][0])
			} catch (_e2) {
				/* ignore */
			}
		}
	}
	// Oktoberfest speedup: Clothcache callback restores `_TWDS_backup_animateIcons` when "off".
	if (gate.twdsKey === "misc_gamblewindow_speedup" && typeof twdbSyncWofOktoberfestSpeedup === "function") {
		try {
			twdbSyncWofOktoberfestSpeedup(true)
		} catch (_e3) {
			/* ignore */
		}
	} else if (
		gate.twdsKey === "misc_gamblewindow_speedup" &&
		typeof twdbApplyWofOktoberfestSpeedupPatch === "function"
	) {
		try {
			twdbApplyWofOktoberfestSpeedupPatch()
		} catch (_e4) {
			/* ignore */
		}
	}
}

/* twdbUndoClothcacheGatedSettingChange */
function twdbUndoClothcacheGatedSettingChange(twdsKey, triedEnable) {
	if (!twdbClothcacheTwdsKeyBlocked(twdsKey)) {
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings === "object") {
			twds.settings[twdsKey] = false
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		$("#TWDS_settings")
			.find('input.TWDS_setting[data-setting-name="' + twdsKey + '"]')
			.each(function () {
				if (this.type === "checkbox" && this.checked) {
					this.checked = false
				}
			})
	} catch (_e2) {
		/* ignore */
	}
	if (triedEnable) {
		twdbClothcacheGateUserPrefs[twdsKey] = true
		twdbWarnClothcacheFeatureBlocked()
	}
	twdbReassertClothcacheGateSideEffects(twdbClothcacheFindGateByTwdsKey(twdsKey))
}

/* twdbClothcacheSettingsChangeGateBound */
let twdbClothcacheSettingsChangeGateBound = false

/* twdbClothcacheActivateTabWrapped */
let twdbClothcacheActivateTabWrapped = false

/* twdbClothcacheFeatureGuardsRetryTimer */
let twdbClothcacheFeatureGuardsRetryTimer = null

/* twdbWrapClothcacheGatedSettingCallbacks */
function twdbWrapClothcacheGatedSettingCallbacks() {
	try {
		const list = window.TWDS && window.TWDS.settingList
		if (!list || typeof list.length !== "number") {
			return false
		}
		for (let i = 0; i < list.length; i++) {
			const entry = list[i]
			if (!entry || !entry.name || typeof entry.callback !== "function") {
				continue
			}
			if (entry.callback.__twdbClothcacheGate) {
				continue
			}
			if (!twdbClothcacheFindGateByTwdsKey(entry.name)) {
				continue
			}
			const key = entry.name
			const orig = entry.callback
			entry.callback = function () {
				if (twdbClothcacheTwdsKeyBlocked(key)) {
					try {
						if (window.TWDS && window.TWDS.settings) {
							window.TWDS.settings[key] = false
						}
					} catch (_e) {
						/* ignore */
					}
					return
				}
				return orig.apply(this, arguments)
			}
			entry.callback.__twdbClothcacheGate = true
		}
		return true
	} catch (_e) {
		return false
	}
}

/* twdbEnsureClothcacheSettingsChangeGate */
function twdbEnsureClothcacheSettingsChangeGate() {
	if (twdbClothcacheSettingsChangeGateBound) {
		return true
	}
	if (typeof $ === "undefined" || typeof $.fn !== "object") {
		return false
	}
	try {
		$(document)
			.off("change.twdbClothcacheGate", ".TWDS_setting")
			.on("change.twdbClothcacheGate", ".TWDS_setting", function () {
				const name = this.dataset && this.dataset.settingName
				if (!name || !twdbClothcacheTwdsKeyBlocked(name)) {
					return
				}
				const triedEnable = this.type === "checkbox" ? !!this.checked : true
				const key = name
				window.setTimeout(function () {
					twdbUndoClothcacheGatedSettingChange(key, triedEnable)
				}, 0)
			})
		twdbClothcacheSettingsChangeGateBound = true
	} catch (_e) {
		return false
	}
	return true
}

/* twdbHookClothcacheSettingsUi */
function twdbHookClothcacheSettingsUi() {
	twdbForceClothcacheGatedSettingsOff()
	twdbForceClothcacheGatedCheckboxesOff()
	twdbWrapClothcacheGatedSettingCallbacks()
	twdbEnsureClothcacheSettingsChangeGate()
}

/* twdbEnsureClothcacheActivateTabWrap */
function twdbEnsureClothcacheActivateTabWrap() {
	const twds = window.TWDS
	if (!twds || typeof twds.activateTab !== "function") {
		return false
	}
	if (twdbClothcacheActivateTabWrapped || twds.activateTab.__twdbClothcacheGate) {
		twdbClothcacheActivateTabWrapped = true
		return true
	}
	try {
		const origActivate = twds.activateTab
		twds.activateTab = function (k) {
			if (k === "settings") {
				try {
					twdbForceClothcacheGatedSettingsOff()
				} catch (_e) {
					/* ignore */
				}
			}
			const result = origActivate.apply(this, arguments)
			if (k === "settings") {
				try {
					window.setTimeout(twdbHookClothcacheSettingsUi, 0)
					window.setTimeout(twdbHookClothcacheSettingsUi, 50)
				} catch (_e2) {
					/* ignore */
				}
			}
			return result
		}
		twds.activateTab.__twdbClothcacheGate = true
		twdbClothcacheActivateTabWrapped = true
	} catch (_e) {
		return false
	}
	return true
}

/* twdbEnsureClothcacheFeatureGuards */
function twdbEnsureClothcacheFeatureGuards() {
	twdbEnsureExternalStorageGateWrap()
	const uiReady = twdbEnsureClothcacheActivateTabWrap()
	const changeReady = twdbEnsureClothcacheSettingsChangeGate()
	twdbWrapClothcacheGatedSettingCallbacks()
	twdbForceClothcacheGatedSettingsOff()
	twdbForceClothcacheGatedCheckboxesOff()
	if (uiReady && changeReady) {
		if (twdbClothcacheFeatureGuardsRetryTimer !== null) {
			clearInterval(twdbClothcacheFeatureGuardsRetryTimer)
			twdbClothcacheFeatureGuardsRetryTimer = null
		}
		return true
	}
	if (twdbClothcacheFeatureGuardsRetryTimer !== null) {
		return false
	}
	let attempts = 0
	twdbClothcacheFeatureGuardsRetryTimer = setInterval(function () {
		attempts++
		if (twdbEnsureClothcacheFeatureGuards() || attempts >= 40) {
			clearInterval(twdbClothcacheFeatureGuardsRetryTimer)
			twdbClothcacheFeatureGuardsRetryTimer = null
		}
	}, 250)
	return false
}

/* twdbSanitizeTwdsSettingsJsonWrite */
function twdbSanitizeTwdsSettingsJsonWrite(value) {
	try {
		const parsed = JSON.parse(value)
		if (!parsed || typeof parsed !== "object") {
			return value
		}
		let prev = {}
		try {
			const raw = localStorage.getItem("TWDS_settings")
			if (raw && raw.indexOf("{") === 0) {
				prev = JSON.parse(raw) || {}
			}
		} catch (_e) {
			/* ignore */
		}
		let attempted = false
		const rawIncoming = parsed
		for (let i = 0; i < TWDB_CLOTHCACHE_SETTING_GATES.length; i++) {
			const gate = TWDB_CLOTHCACHE_SETTING_GATES[i]
			const key = gate.twdsKey
			if (!twdbClothcacheGateBlocked(gate)) {
				if (typeof rawIncoming[key] === "boolean") {
					twdbClothcacheGateUserPrefs[key] = rawIncoming[key]
				}
				continue
			}
			if (rawIncoming[key] === true) {
				attempted = true
				twdbClothcacheGateUserPrefs[key] = true
			} else if (typeof twdbClothcacheGateUserPrefs[key] !== "boolean") {
				if (typeof prev[key] === "boolean") {
					twdbClothcacheGateUserPrefs[key] = prev[key]
				} else if (typeof rawIncoming[key] === "boolean") {
					twdbClothcacheGateUserPrefs[key] = rawIncoming[key]
				}
			}
			if (typeof twdbClothcacheGateUserPrefs[key] === "boolean") {
				parsed[key] = twdbClothcacheGateUserPrefs[key]
			} else if (typeof prev[key] === "boolean") {
				parsed[key] = prev[key]
			}
		}
		if (attempted) {
			twdbWarnClothcacheFeatureBlocked()
		}
		window.setTimeout(function () {
			twdbForceClothcacheGatedSettingsOff()
			twdbForceClothcacheGatedCheckboxesOff()
			// Only re-assert side effects after a blocked re-enable fight; routine saves just need force-off.
			if (attempted) {
				for (let j = 0; j < TWDB_CLOTHCACHE_SETTING_GATES.length; j++) {
					const g = TWDB_CLOTHCACHE_SETTING_GATES[j]
					if (twdbClothcacheGateBlocked(g)) {
						twdbReassertClothcacheGateSideEffects(g)
					}
				}
			}
		}, 0)
		return JSON.stringify(parsed)
	} catch (_e) {
		return value
	}
}

/* twdbAnyClothcacheGateActive */
function twdbAnyClothcacheGateActive() {
	for (let i = 0; i < TWDB_CLOTHCACHE_SETTING_GATES.length; i++) {
		if (twdbClothcacheGateBlocked(TWDB_CLOTHCACHE_SETTING_GATES[i])) {
			return true
		}
	}
	return false
}

/* twdbRegisterExternalMitigation(map_job_owned_count) */
twdbRegisterExternalMitigation("map_job_owned_count", twdbMitigateMapJobPopupExternals)

/* twdbUnwrapExternalItemPopupLayers */
function twdbUnwrapExternalItemPopupLayers() {
	if (typeof ItemPopup === "undefined" || !twdbItemTooltipEnhancementActive()) {
		return
	}
	try {
		const twds = window.TWDS
		if (
			twds &&
			twds.settings &&
			twds.settings.itempopup_enable === false &&
			ItemPopup._twds_backup_getXHTML
		) {
			const popupEnhancement = twds.items && twds.items.popupenhancement
			if (popupEnhancement && ItemPopup.getXHTML === popupEnhancement) {
				ItemPopup.getXHTML = ItemPopup._twds_backup_getXHTML
			}
		}
		const tk = window.TWBattleToolkit
		if (tk && tk.preferences && tk.preferences.ids_popup === false && ItemPopup.getXHTMLOrigin) {
			const src = Function.prototype.toString.call(ItemPopup.getXHTML)
			if (src.indexOf("getXHTMLOrigin") >= 0) {
				ItemPopup.getXHTML = ItemPopup.getXHTMLOrigin
			}
		}
		const twx = window.TWX
		if (twx && twx.Data && twx.Data.ShortPopups === false && ItemPopup.getXHTML_twx) {
			const shortBackup = ItemPopup.getXHTML_twx
			const currentSrc = Function.prototype.toString.call(ItemPopup.getXHTML)
			if (currentSrc.indexOf("getXHTML_twx") >= 0) {
				ItemPopup.getXHTML = shortBackup
			}
			const frozen = ItemPopup.__twdb_v3_vanilla_getXHTML
			if (typeof frozen === "function") {
				const frozenSrc = Function.prototype.toString.call(frozen)
				if (frozenSrc.indexOf("getXHTML_twx") >= 0 || frozen === ItemPopup.getXHTML) {
					ItemPopup.__twdb_v3_vanilla_getXHTML = shortBackup
				}
			}
			delete ItemPopup.getXHTML_twx
		}
		// Peel TWIR ItemPopup wrapper when present as outermost (flags gated separately via Features.get).
		if (typeof ItemPopup.twir_getXHTML === "function" && !ItemPopup.__twdb_tooltip_v3) {
			const twirSrc = Function.prototype.toString.call(ItemPopup.getXHTML)
			if (twirSrc.indexOf("twir_getXHTML") >= 0 && ItemPopup.getXHTML !== ItemPopup.twir_getXHTML) {
				ItemPopup.getXHTML = ItemPopup.twir_getXHTML
			}
		}
		delete ItemPopup.__twdb_vanilla_getXHTML
	} catch (_e) {
		/* ignore */
	}
}

/* twdbClothcacheItemPopupTwdsHookRegistered */
let twdbClothcacheItemPopupTwdsHookRegistered = false

/* twdbClothcacheItemPopupPrefCaptured */
let twdbClothcacheItemPopupPrefCaptured = false

/* twdbClothcacheItemPopupUserPref */
let twdbClothcacheItemPopupUserPref = false

/* twdbReadClothcacheSettingBool */
function twdbReadClothcacheSettingBool(key, defaultValue) {
	try {
		const raw = localStorage.getItem("TWDS_settings")
		if (raw && raw.indexOf("{") === 0) {
			const settings = JSON.parse(raw)
			if (typeof settings[key] === "boolean") {
				return settings[key]
			}
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings[key] === "boolean") {
			return twds.settings[key]
		}
	} catch (_e) {
		/* ignore */
	}
	return defaultValue
}

/* twdbMitigateClothcacheItemPopup */
function twdbMitigateClothcacheItemPopup() {
	if (!twdbItemTooltipEnhancementActive()) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		try {
			const twds = window.TWDS
			if (!twds || !twds.settings || typeof twds.settings !== "object") {
				return
			}
			if (!twdbClothcacheItemPopupPrefCaptured) {
				twdbClothcacheItemPopupUserPref = twdbReadClothcacheSettingBool("itempopup_enable", false)
				twdbClothcacheItemPopupPrefCaptured = true
			}
			twds.settings.itempopup_enable = false
			twdbUnwrapExternalItemPopupLayers()
		} catch (_e) {
			/* ignore */
		}
	}
	run()
	if (!twdbClothcacheItemPopupTwdsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbClothcacheItemPopupTwdsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbClothcacheItemPopupTwdsHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
	window.setTimeout(run, 3500)
}

/* twdbRestoreClothcacheItemPopup */
function twdbRestoreClothcacheItemPopup() {
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheItemPopupPrefCaptured = false
			return
		}
		if (twdbClothcacheItemPopupPrefCaptured) {
			twds.settings.itempopup_enable = twdbClothcacheItemPopupUserPref
			if (twdbClothcacheItemPopupUserPref && twds.items && typeof twds.items.start === "function") {
				twds.items.start()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheItemPopupPrefCaptured = false
}

/* twdbSyncClothcacheItemPopup */
function twdbSyncClothcacheItemPopup(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateClothcacheItemPopup()
	} else {
		twdbRestoreClothcacheItemPopup()
	}
}

/* twdbRegisterExternalMitigation(item_tooltip_v3) */
twdbRegisterExternalMitigation("item_tooltip_v3", twdbMitigateItemTooltipV3Externals)

/* twdbRegisterExternalMitigation(quest_util_kb_link) */
twdbRegisterExternalMitigation("quest_util_kb_link", twdbMitigateTwcalcQuestKbLink)

/* twdbClothcacheQuestUtilRetryTimer */
let twdbClothcacheQuestUtilRetryTimer = null

/* twdbClothcacheQuestUtilPrefCaptured */
let twdbClothcacheQuestUtilPrefCaptured = false

/* twdbClothcacheQuestAddUtilButtonsUserPref */
let twdbClothcacheQuestAddUtilButtonsUserPref = null

/* twdbClothcacheQuestShowItemcountUserPref */
let twdbClothcacheQuestShowItemcountUserPref = null

/* twdbMitigateClothcacheQuestUtilButtons */
function twdbMitigateClothcacheQuestUtilButtons() {
	if (!twdbQuestUtilRowFeatureEnabledForMitigation()) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			return
		}
		if (!twdbClothcacheQuestUtilPrefCaptured) {
			const utilPref = twds.settings.quest_add_util_buttons
			const countPref = twds.settings.quest_show_itemcount
			twdbClothcacheQuestAddUtilButtonsUserPref = typeof utilPref === "boolean" ? utilPref : false
			twdbClothcacheQuestShowItemcountUserPref = typeof countPref === "boolean" ? countPref : false
			twdbClothcacheQuestUtilPrefCaptured = true
		}
		twds.settings.quest_add_util_buttons = false
		twds.settings.quest_show_itemcount = false
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreClothcacheQuestUtilButtons */
function twdbRestoreClothcacheQuestUtilButtons() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		twdbClothcacheQuestUtilPrefCaptured = false
		twdbClothcacheQuestAddUtilButtonsUserPref = null
		twdbClothcacheQuestShowItemcountUserPref = null
		return
	}
	try {
		const twds = window.TWDS
		if (!twds || !twds.settings || typeof twds.settings !== "object") {
			twdbClothcacheQuestUtilPrefCaptured = false
			twdbClothcacheQuestAddUtilButtonsUserPref = null
			twdbClothcacheQuestShowItemcountUserPref = null
			return
		}
		if (twdbClothcacheQuestUtilPrefCaptured) {
			twds.settings.quest_add_util_buttons = twdbClothcacheQuestAddUtilButtonsUserPref
			twds.settings.quest_show_itemcount = twdbClothcacheQuestShowItemcountUserPref
		}
	} catch (_e) {
		/* ignore */
	}
	twdbClothcacheQuestUtilPrefCaptured = false
	twdbClothcacheQuestAddUtilButtonsUserPref = null
	twdbClothcacheQuestShowItemcountUserPref = null
}

/* twdbMitigateClothcacheQuestUtilButtonsWithRetry */
function twdbMitigateClothcacheQuestUtilButtonsWithRetry() {
	twdbMitigateClothcacheQuestUtilButtons()
	if (twdbClothcacheQuestUtilRetryTimer !== null) {
		return
	}
	let n = 0
	twdbClothcacheQuestUtilRetryTimer = setInterval(() => {
		n++
		twdbMitigateClothcacheQuestUtilButtons()
		if (n >= 40) {
			clearInterval(twdbClothcacheQuestUtilRetryTimer)
			twdbClothcacheQuestUtilRetryTimer = null
		}
	}, 250)
}

/* twdbRegisterExternalMitigation(quest_util_craft) */
twdbRegisterExternalMitigation("quest_util_craft", twdbMitigateClothcacheQuestUtilButtonsWithRetry)

/* twdbRegisterExternalMitigation(quest_util_market) */
twdbRegisterExternalMitigation("quest_util_market", twdbMitigateClothcacheQuestUtilButtonsWithRetry)

/* twdbRegisterExternalMitigation(quest_util_shop) */
twdbRegisterExternalMitigation("quest_util_shop", twdbMitigateQuestUtilShopExternalsWithRetry)

/* twdbRegisterExternalMitigation(quest_util_wear) */
twdbRegisterExternalMitigation("quest_util_wear", twdbMitigateClothcacheQuestUtilButtonsWithRetry)

/* twdbRegisterExternalMitigation(quest_util_itemcount) */
twdbRegisterExternalMitigation("quest_util_itemcount", twdbMitigateClothcacheQuestUtilButtonsWithRetry)

/* twdbRegisterExternalMitigation(active_fortbattle_count) */
twdbRegisterExternalMitigation("active_fortbattle_count", twdbMitigateActiveFortbattleCountExternals)

/* twdbRegisterExternalMitigation(fortbattle_waytime) */
twdbRegisterExternalMitigation("fortbattle_waytime", twdbMitigateFortbattleWaytimeExternals)

/* twdbMitigateClothcacheNoJobgroupAnimation */
function twdbMitigateClothcacheNoJobgroupAnimation() {
	if (!Settings.get("no_jobgroup_animation", false)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings === "object") {
			twds.settings.no_jobgroup_animation = false
		}
		const proto = window.GameMap && GameMap.Radialmenu && GameMap.Radialmenu.prototype
		if (!proto) {
			return
		}
		const clothOpen = twds && twds.map && twds.map.radialmenu_open
		if (clothOpen && proto.open === clothOpen && typeof proto._TWDS_map_backup_open === "function") {
			proto.open = proto._TWDS_map_backup_open
			proto.close = proto._TWDS_map_backup_close
			delete proto._twdbRadialmenuOpenBackup
			delete proto._twdbRadialmenuCloseBackup
		}
		if (typeof snippetsNoJobgroupAnimation === "function") {
			snippetsNoJobgroupAnimation()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(no_jobgroup_animation) */
twdbRegisterExternalMitigation("no_jobgroup_animation", twdbMitigateClothcacheNoJobgroupAnimation)

/* twdbMitigateClothcacheQuestCancel */
function twdbMitigateClothcacheQuestCancel() {
	if (!Settings.get("quest_cancel", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings === "object") {
			twds.settings.quest_cancel_question = false
		}
		if (typeof QuestWindow !== "undefined" && typeof QuestWindow._TWDS_backup_cancelQuest === "function") {
			QuestWindow.cancelQuest = QuestWindow._TWDS_backup_cancelQuest
		}
		if (typeof injectQuestCancelDialog === "function" && !QuestWindow.cancelQuest.__twdb_quest_cancel) {
			injectQuestCancelDialog()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(quest_cancel) */
twdbRegisterExternalMitigation("quest_cancel", twdbMitigateClothcacheQuestCancel)

/* twdbMitigateClothcacheUpshopSellMaxMinus1 */
function twdbMitigateClothcacheUpshopSellMaxMinus1() {
	if (!Settings.get("collector_sell", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings === "object") {
			twds.settings.upshop_sell_max_minus_1 = false
			twds.settings.town_shop_maxminus1 = false
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(colored_quest) */
twdbRegisterExternalMitigation("colored_quest", twdbMitigateColoredQuestExternals)

/* twdbRegisterExternalMitigation(employer_speed_set) */
twdbRegisterExternalMitigation("employer_speed_set", twdbMitigateEmployerSpeedSetExternals)

/* twdbRegisterExternalMitigation(smart_speed_set) */
twdbRegisterExternalMitigation("smart_speed_set", twdbMitigateSmartSpeedSetExternals)

/* twdbMitigateClothcacheQuestgroupShowIntro */
function twdbMitigateClothcacheQuestgroupShowIntro() {
	if (!Settings.get("questgroup_show_intro", false)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings === "object") {
			twds.settings.questgroup_show_intro = false
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(questgroup_show_intro) */
twdbRegisterExternalMitigation("questgroup_show_intro", twdbMitigateClothcacheQuestgroupShowIntro)

/* twdbMitigateClothcacheTownShopPages */
function twdbMitigateClothcacheTownShopPages() {
	if (!Settings.get("town_shop_pages", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings === "object") {
			twds.settings.misc_tailor_scrollbar_fix = false
		}
		document.body.classList.remove("TWDS_fix_tailor_scrollbar")
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(town_shop_pages) */
twdbRegisterExternalMitigation("town_shop_pages", twdbMitigateClothcacheTownShopPages)

/* twdbMitigateClothcacheTownShopTraderFilters */
function twdbMitigateClothcacheTownShopTraderFilters() {
	const ours =
		!!Settings.get("town_shop_collect_switch", true) || !!Settings.get("town_shop_search", true)
	if (!ours) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	try {
		const twds = window.TWDS
		if (twds && twds.settings && typeof twds.settings === "object") {
			twds.settings.town_shop_collect_switch = false
			twds.settings.town_shop_search = false
		}
		$(".TWDS_trader_filter_collectibles").remove()
		$(".TWDS_trader_town_shop_search").remove()
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(town_shop_collect_switch) */
twdbRegisterExternalMitigation("town_shop_collect_switch", twdbMitigateClothcacheTownShopTraderFilters)

/* twdbRegisterExternalMitigation(town_shop_search) */
twdbRegisterExternalMitigation("town_shop_search", twdbMitigateClothcacheTownShopTraderFilters)

/* twdbRegisterExternalMitigation(import_westforts) */
twdbRegisterExternalMitigation("import_westforts", twdbMitigateWestfortsImportLink)

/* twdbRegisterExternalMitigation(job_queue_bar_offset) */
twdbRegisterExternalMitigation("job_queue_bar_offset", twdbMitigateEssentialsPortedFeaturesBundle)

/* twdbRegisterExternalMitigation(userscripts_menubar) */
twdbRegisterExternalMitigation("userscripts_menubar", twdbMitigateEssentialsPortedFeaturesBundle)

/* twdbClothcacheItemusageDomHookRegistered */
let twdbClothcacheItemusageDomHookRegistered = false

/* twdbClothcacheItemusageEventsBound */
let twdbClothcacheItemusageEventsBound = false

/* twdbClothcacheItemusageObserver */
let twdbClothcacheItemusageObserver = null

/* twdbPeelClothcacheItemusageinfoSpans */
function twdbPeelClothcacheItemusageinfoSpans() {
	try {
		if (typeof $ !== "undefined") {
			$(".TWDS_itemusageinfo").remove()
		} else if (typeof document !== "undefined" && document.querySelectorAll) {
			document.querySelectorAll(".TWDS_itemusageinfo").forEach(function (node) {
				node.remove()
			})
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbUnwrapClothcacheItemusageInitDisplay */
function twdbUnwrapClothcacheItemusageInitDisplay() {
	try {
		const proto = window.tw2widget && window.tw2widget.InventoryItem && window.tw2widget.InventoryItem.prototype
		if (!proto || typeof proto.initDisplay !== "function" || !proto.initDisplay.__twdbItemusagePeel) {
			return
		}
		if (typeof proto.__twdb_itemusage_initDisplay_backup === "function") {
			proto.initDisplay = proto.__twdb_itemusage_initDisplay_backup
		}
		try {
			delete proto.__twdb_itemusage_initDisplay_backup
		} catch (_e) {
			/* ignore */
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbClothcacheItemusageSettingOn */
function twdbClothcacheItemusageSettingOn() {
	return typeof Settings !== "undefined" && !!Settings.get("clothcache_itemusageinfo", false)
}

/* twdbEnsureClothcacheItemusageDomObserver */
function twdbEnsureClothcacheItemusageDomObserver() {
	if (twdbClothcacheItemusageObserver || typeof MutationObserver === "undefined") {
		return
	}
	const root = document.body || document.documentElement
	if (!root) {
		return
	}
	twdbClothcacheItemusageObserver = new MutationObserver(function (mutations) {
		if (!twdbClothcacheItemusageSettingOn()) {
			return
		}
		for (let m = 0; m < mutations.length; m++) {
			const added = mutations[m].addedNodes
			for (let i = 0; i < added.length; i++) {
				const node = added[i]
				if (!node || node.nodeType !== 1) {
					continue
				}
				if (node.classList && node.classList.contains("TWDS_itemusageinfo")) {
					node.remove()
					continue
				}
				if (typeof node.querySelectorAll === "function") {
					const spans = node.querySelectorAll(".TWDS_itemusageinfo")
					for (let s = 0; s < spans.length; s++) {
						spans[s].remove()
					}
				}
			}
		}
	})
	twdbClothcacheItemusageObserver.observe(root, { childList: true, subtree: true })
}

/* twdbStopClothcacheItemusageDomPeel */
function twdbStopClothcacheItemusageDomPeel() {
	if (twdbClothcacheItemusageObserver) {
		try {
			twdbClothcacheItemusageObserver.disconnect()
		} catch (_e) {
			/* ignore */
		}
		twdbClothcacheItemusageObserver = null
	}
}

/* twdbSuppressClothcacheItemusageinfo */
function twdbSuppressClothcacheItemusageinfo() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	twdbUnwrapClothcacheItemusageInitDisplay()
	const run = function () {
		if (!twdbClothcacheItemusageSettingOn()) {
			return
		}
		twdbEnsureClothcacheItemusageDomObserver()
		twdbPeelClothcacheItemusageinfoSpans()
	}
	run()
	if (!twdbClothcacheItemusageEventsBound && typeof EventHandler !== "undefined" && typeof EventHandler.listen === "function") {
		twdbClothcacheItemusageEventsBound = true
		try {
			EventHandler.listen("inventory_ready", run)
			EventHandler.listen("inventory_loaded", run)
		} catch (_e) {
			twdbClothcacheItemusageEventsBound = false
		}
	}
	if (!twdbClothcacheItemusageDomHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbClothcacheItemusageDomHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbClothcacheItemusageDomHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbSyncClothcacheItemusageinfo */
function twdbSyncClothcacheItemusageinfo(disableOn) {
	if (disableOn) {
		twdbSuppressClothcacheItemusageinfo()
	} else {
		twdbStopClothcacheItemusageDomPeel()
		twdbUnwrapClothcacheItemusageInitDisplay()
	}
}

/* twdbRegisterExternalMitigation(clothcache_itemusageinfo) */
twdbRegisterExternalMitigation("clothcache_itemusageinfo", twdbSuppressClothcacheItemusageinfo)

/* twdbClothcacheRecruitLoaderSafe */
let twdbClothcacheRecruitLoaderSafe = false

/* twdbClothcacheRecruitOpenWrapInstalled */
let twdbClothcacheRecruitOpenWrapInstalled = false

/* twdbClothcacheRecruitHookRegistered */
let twdbClothcacheRecruitHookRegistered = false

/* twdbClothcacheRecruitHideLoader */
function twdbClothcacheRecruitHideLoader() {
	try {
		const win = window.TWDS && window.TWDS.recruit && window.TWDS.recruit.win
		if (win && typeof win.hideLoader === "function") {
			win.hideLoader()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEnsureClothcacheRecruitLoaderSafety */
function twdbEnsureClothcacheRecruitLoaderSafety() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const twds = window.TWDS
	if (!twds || !twds.recruit || typeof twds.recruit.load !== "function") {
		return
	}
	if (twds.recruit.load.__twdbRecruitLoaderSafe) {
		twdbClothcacheRecruitLoaderSafe = true
		return
	}
	const prev = twds.recruit.__twdb_load_backup || twds.recruit.load
	twds.recruit.__twdb_load_backup = prev
	const wrapped = function () {
		let ret
		try {
			ret = twds.recruit.__twdb_load_backup.apply(this, arguments)
		} catch (err) {
			twdbClothcacheRecruitHideLoader()
			throw err
		}
		if (ret && typeof ret.then === "function") {
			return ret.then(
				function (value) {
					twdbClothcacheRecruitHideLoader()
					return value
				},
				function (err) {
					twdbClothcacheRecruitHideLoader()
					throw err
				}
			)
		}
		twdbClothcacheRecruitHideLoader()
		return ret
	}
	wrapped.__twdbRecruitLoaderSafe = true
	twds.recruit.load = wrapped
	twdbClothcacheRecruitLoaderSafe = true
}

/* twdbEnsureClothcacheRecruitOpenwindowGate */
function twdbEnsureClothcacheRecruitOpenwindowGate() {
	const twds = window.TWDS
	if (!twds || !twds.recruit || typeof twds.recruit.openwindow !== "function") {
		return
	}
	if (twds.recruit.openwindow.__twdbRecruitOpenGate) {
		twdbClothcacheRecruitOpenWrapInstalled = true
		return
	}
	const prev = twds.recruit.__twdb_openwindow_backup || twds.recruit.openwindow
	twds.recruit.__twdb_openwindow_backup = prev
	const gated = function (fortid) {
		twdbEnsureClothcacheRecruitLoaderSafety()
		if (typeof Settings !== "undefined" && Settings.get("clothcache_recruiting_window", false)) {
			return
		}
		return twds.recruit.__twdb_openwindow_backup.apply(this, arguments)
	}
	gated.__twdbRecruitOpenGate = true
	twds.recruit.openwindow = gated
	twdbClothcacheRecruitOpenWrapInstalled = true
}

/* twdbPeelClothcacheRecruitingWindowLinks */
function twdbPeelClothcacheRecruitingWindowLinks() {
	try {
		if (typeof $ !== "undefined") {
			$("a").filter(function () {
				const oc = this.getAttribute("onclick") || ""
				return oc.indexOf("TWDS.recruit.openwindow") !== -1
			}).remove()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEnsureClothcacheRecruitInfoAreaGate */
function twdbEnsureClothcacheRecruitInfoAreaGate() {
	try {
		const FBW = window.FortBattleWindow
		if (!FBW || typeof FBW.getInfoArea !== "function") {
			return
		}
		if (FBW.getInfoArea.__twdbRecruitInfoGate) {
			return
		}
		const prev = FBW.getInfoArea
		FBW.__twdb_cc_recruit_infoarea_backup = prev
		const gated = function () {
			let htm = FBW.__twdb_cc_recruit_infoarea_backup.apply(this, arguments)
			try {
				if (typeof Settings !== "undefined" && Settings.get("clothcache_recruiting_window", false)) {
					htm = String(htm == null ? "" : htm).replace(
						/<a\b[^>]*\bonclick\s*=\s*(['"])[^'"]*TWDS\.recruit\.openwindow[^'"]*\1[^>]*>[\s\S]*?<\/a>\s*(?:<br\s*\/?>)?/gi,
						""
					)
				}
			} catch (_e) {
				/* ignore */
			}
			return htm
		}
		gated.__twdbRecruitInfoGate = true
		FBW.getInfoArea = gated
	} catch (_e) {
		/* ignore */
	}
}

/* twdbSuppressClothcacheRecruitingWindow */
function twdbSuppressClothcacheRecruitingWindow() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		twdbEnsureClothcacheRecruitLoaderSafety()
		twdbEnsureClothcacheRecruitOpenwindowGate()
		twdbEnsureClothcacheRecruitInfoAreaGate()
		twdbPeelClothcacheRecruitingWindowLinks()
	}
	run()
	if (!twdbClothcacheRecruitHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbClothcacheRecruitHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbClothcacheRecruitHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbAllowClothcacheRecruitingWindow */
function twdbAllowClothcacheRecruitingWindow() {
	const run = function () {
		twdbEnsureClothcacheRecruitLoaderSafety()
		twdbEnsureClothcacheRecruitOpenwindowGate()
		twdbEnsureClothcacheRecruitInfoAreaGate()
	}
	run()
	if (!twdbClothcacheRecruitHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbClothcacheRecruitHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbClothcacheRecruitHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbSyncClothcacheRecruitingWindow */
function twdbSyncClothcacheRecruitingWindow(disableOn) {
	if (disableOn) {
		twdbSuppressClothcacheRecruitingWindow()
		return
	}
	twdbAllowClothcacheRecruitingWindow()
}

/* twdbRegisterExternalMitigation(clothcache_recruiting_window) */
twdbRegisterExternalMitigation("clothcache_recruiting_window", twdbSuppressClothcacheRecruitingWindow)

/* twdbTelegramBbCodesClothcacheHeadPeelHookRegistered */
let twdbTelegramBbCodesClothcacheHeadPeelHookRegistered = false

/* twdbTelegramHeadLayoutClothcachePeelOn */
function twdbTelegramHeadLayoutClothcachePeelOn() {
	if (typeof Settings === "undefined") {
		return false
	}
	return (
		!!Settings.get("enhance_telegrams", true) || !!Settings.get("telegram_bb_codes", true)
	)
}

/* twdbTelegramBbCodesClothcacheHeadPeelOn */
function twdbTelegramBbCodesClothcacheHeadPeelOn() {
	return twdbTelegramHeadLayoutClothcachePeelOn()
}

/* twdbStripClothcacheTelegramHeadCssText */
function twdbStripClothcacheTelegramHeadCssText(css) {
	if (!css || css.indexOf(".tw2gui_window.telegram") === -1) {
		return css
	}
	let out = ""
	let i = 0
	const n = css.length
	while (i < n) {
		const open = css.indexOf("{", i)
		if (open === -1) {
			out += css.slice(i)
			break
		}
		const selector = css.slice(i, open)
		let depth = 1
		let j = open + 1
		while (j < n && depth > 0) {
			const ch = css.charAt(j)
			if (ch === "{") {
				depth++
			} else if (ch === "}") {
				depth--
			}
			j++
		}
		const rule = css.slice(i, j)
		const sel = selector.replace(/\/\*[\s\S]*?\*\//g, "")
		const isTelegramHead =
			/\.tw2gui_window\.telegram/.test(sel) &&
			(/\.add-player\b/.test(sel) || /telegram-head/.test(sel))
		if (!isTelegramHead) {
			out += rule
		}
		i = j
	}
	return out
}

/* twdbPeelClothcacheTelegramHeadRulesFromStyleHack */
function twdbPeelClothcacheTelegramHeadRulesFromStyleHack() {
	try {
		const el = document.getElementById("TWDS_style_hack")
		if (!el) {
			return
		}
		const css = el.textContent || ""
		const next = twdbStripClothcacheTelegramHeadCssText(css)
		if (next !== css) {
			el.textContent = next
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbUnwrapClothcacheInsertStylesTelegramStrip */
function twdbUnwrapClothcacheInsertStylesTelegramStrip() {
	try {
		const twds = window.TWDS
		if (!twds || !twds.insertStyles || !twds.insertStyles.__twdbTelegramStrip) {
			return
		}
		if (typeof twds.__twdb_insertStyles_backup === "function") {
			twds.insertStyles = twds.__twdb_insertStyles_backup
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEnsureClothcacheInsertStylesTelegramStrip */
function twdbEnsureClothcacheInsertStylesTelegramStrip() {
	if (!twdbTelegramBbCodesClothcacheHeadPeelOn()) {
		return
	}
	const twds = window.TWDS
	if (!twds || typeof twds.insertStyles !== "function") {
		twdbPeelClothcacheTelegramHeadRulesFromStyleHack()
		return
	}
	if (twds.insertStyles.__twdbTelegramStrip) {
		twdbPeelClothcacheTelegramHeadRulesFromStyleHack()
		return
	}
	const prev = twds.__twdb_insertStyles_backup || twds.insertStyles
	twds.__twdb_insertStyles_backup = prev
	const wrapped = function () {
		prev.apply(this, arguments)
		if (twdbTelegramBbCodesClothcacheHeadPeelOn()) {
			twdbPeelClothcacheTelegramHeadRulesFromStyleHack()
		}
	}
	wrapped.__twdbTelegramStrip = true
	twds.insertStyles = wrapped
	twdbPeelClothcacheTelegramHeadRulesFromStyleHack()
}

/* twdbMitigateClothcacheTelegramHeadForTelegramBb */
function twdbMitigateClothcacheTelegramHeadForTelegramBb() {
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	const run = function () {
		twdbEnsureClothcacheInsertStylesTelegramStrip()
	}
	run()
	if (
		!twdbTelegramBbCodesClothcacheHeadPeelHookRegistered &&
		window.TWDS &&
		typeof window.TWDS.registerStartFunc === "function"
	) {
		twdbTelegramBbCodesClothcacheHeadPeelHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbTelegramBbCodesClothcacheHeadPeelHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
}

/* twdbSyncTelegramBbCodesClothcacheHeadPeel */
function twdbSyncTelegramBbCodesClothcacheHeadPeel(peelOn) {
	if (peelOn) {
		twdbMitigateClothcacheTelegramHeadForTelegramBb()
		return
	}
	twdbUnwrapClothcacheInsertStylesTelegramStrip()
	try {
		if (window.TWDS && typeof window.TWDS.insertStyles === "function") {
			window.TWDS.insertStyles()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(telegram_bb_codes) */
twdbRegisterExternalMitigation("telegram_bb_codes", twdbMitigateClothcacheTelegramHeadForTelegramBb)

/* twdbRegisterExternalMitigation(enhance_telegrams) */
twdbRegisterExternalMitigation("enhance_telegrams", twdbMitigateClothcacheTelegramHeadForTelegramBb)

/* twdbPeelClothcachePrebattleScroll */
function twdbPeelClothcachePrebattleScroll() {
	try {
		if (typeof $ !== "undefined") {
			$("a.TWDS_prebattle_scroll").remove()
		} else if (typeof document !== "undefined" && document.querySelectorAll) {
			document.querySelectorAll("a.TWDS_prebattle_scroll").forEach(function (node) {
				node.remove()
			})
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateClothcachePrebattleCenter */
function twdbMitigateClothcachePrebattleCenter() {
	if (!Settings.get("fortbattle_prebattle_center", true)) {
		twdbPeelClothcachePrebattleScroll()
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	twdbPeelClothcachePrebattleScroll()
}

/* twdbRegisterExternalMitigation(fortbattle_prebattle_center) */
twdbRegisterExternalMitigation("fortbattle_prebattle_center", twdbMitigateClothcachePrebattleCenter)

/* TWDB_CLOTHCACHE_EXTRA_GATES */
const TWDB_CLOTHCACHE_EXTRA_GATES = [
	{ fn: "TWDS.collections.openwindow", settingId: "achievement_collections_tab", defaultOn: true },
	{ fn: "TWDS.allimap.openwindow", settingId: "alliance_world_map", defaultOn: true },
	{ fn: "TWDS.shopsearch.openwindow", settingId: "shop_search", defaultOn: true },
]

/* twdbClothcacheExtraFnBlocked */
function twdbClothcacheExtraFnBlocked(fn) {
	if (!fn) {
		return false
	}
	for (let i = 0; i < TWDB_CLOTHCACHE_EXTRA_GATES.length; i++) {
		const gate = TWDB_CLOTHCACHE_EXTRA_GATES[i]
		if (gate.fn === fn && twdbCompatSettingOn(gate.settingId, gate.defaultOn)) {
			return true
		}
	}
	return false
}

/* twdbFilterClothcacheExtraList */
function twdbFilterClothcacheExtraList() {
	const twds = window.TWDS
	if (!twds || !Array.isArray(twds.extraList)) {
		return
	}
	const next = []
	for (let i = 0; i < twds.extraList.length; i++) {
		const e = twds.extraList[i]
		if (e && twdbClothcacheExtraFnBlocked(e.fn)) {
			continue
		}
		next.push(e)
	}
	twds.extraList = next
}

/* twdbClothcacheRegisterExtraGateWrapped */
let twdbClothcacheRegisterExtraGateWrapped = false

/* twdbEnsureClothcacheRegisterExtraGate */
function twdbEnsureClothcacheRegisterExtraGate() {
	const twds = window.TWDS
	if (!twds || typeof twds.registerExtra !== "function") {
		return false
	}
	if (twds.registerExtra.__twdbExtraGate) {
		twdbFilterClothcacheExtraList()
		return true
	}
	const prev = twds.registerExtra.__twdbOrigRegisterExtra || twds.registerExtra
	const gated = function (fn, text, help) {
		if (twdbClothcacheExtraFnBlocked(fn)) {
			return
		}
		return prev.apply(this, arguments)
	}
	gated.__twdbExtraGate = true
	gated.__twdbOrigRegisterExtra = prev
	twds.registerExtra = gated
	twdbClothcacheRegisterExtraGateWrapped = true
	twdbFilterClothcacheExtraList()
	return true
}

/* twdbPeelClothcacheAchievementWindowOpen */
function twdbPeelClothcacheAchievementWindowOpen() {
	const AW = typeof AchievementWindow !== "undefined" ? AchievementWindow : null
	if (!AW || typeof AW.open !== "function") {
		return false
	}
	const backup = AW.TWDS_backup_open
	if (typeof backup !== "function") {
		return false
	}
	try {
		const openSrc =
			typeof AW.open === "function" ? Function.prototype.toString.call(AW.open) : ""
		const twdbOpenSrc =
			typeof AW.twdb_open === "function" ? Function.prototype.toString.call(AW.twdb_open) : ""
		const clothcacheOnTop =
			openSrc.indexOf("TWDS_backup_open") >= 0 &&
			(openSrc.indexOf("Explorer") >= 0 || openSrc.indexOf("updateContent") >= 0) &&
			openSrc.indexOf("twdb_open") < 0 &&
			openSrc.indexOf("scheduleEnsureTab") < 0 &&
			openSrc.indexOf("__twdb_ach_tab") < 0
		const clothcacheUnderUs =
			typeof AW.twdb_open === "function" &&
			twdbOpenSrc.indexOf("TWDS_backup_open") >= 0 &&
			(twdbOpenSrc.indexOf("Explorer") >= 0 || twdbOpenSrc.indexOf("updateContent") >= 0)

		if (clothcacheOnTop) {
			AW.open = backup
		} else if (clothcacheUnderUs) {
			AW.twdb_open = backup
		}

		// If Clothcache rebinds AW.open → acwindow.open later, return the instance and skip their Explorer patch.
		const twds = window.TWDS
		if (twds && twds.acwindow && typeof twds.acwindow.open === "function" && !twds.acwindow.open.__twdbCollectionsPeel) {
			const peeled = function (userid, tab) {
				const opener = AW.TWDS_backup_open
				if (typeof opener === "function") {
					return opener.call(this, userid, tab)
				}
				return undefined
			}
			peeled.__twdbCollectionsPeel = true
			twds.acwindow.open = peeled
		}
		return true
	} catch (_e) {
		return false
	}
}

/* twdbNoopClothcacheOpenwindow */
function twdbNoopClothcacheOpenwindow(nsPath) {
	const parts = String(nsPath || "").split(".")
	if (parts.length < 2) {
		return
	}
	let ctx = window
	for (let i = 0; i < parts.length - 1; i++) {
		ctx = ctx && ctx[parts[i]]
	}
	if (!ctx) {
		return
	}
	const method = parts[parts.length - 1]
	if (typeof ctx[method] !== "function") {
		return
	}
	if (ctx[method].__twdbNoop) {
		return
	}
	const prev = ctx["__twdb_openwindow_backup_" + method] || ctx[method]
	ctx["__twdb_openwindow_backup_" + method] = prev
	const noop = function () {
		/* blocked while ClothCalc equivalent is on */
	}
	noop.__twdbNoop = true
	ctx[method] = noop
}

/* twdbMitigateClothcacheCollectionsOverlap */
function twdbMitigateClothcacheCollectionsOverlap() {
	if (!twdbCompatSettingOn("achievement_collections_tab", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	twdbEnsureClothcacheRegisterExtraGate()
	twdbFilterClothcacheExtraList()
	twdbPeelClothcacheAchievementWindowOpen()
	twdbNoopClothcacheOpenwindow("TWDS.collections.openwindow")
}

/* twdbMitigateClothcacheAllianceMapOverlap */
function twdbMitigateClothcacheAllianceMapOverlap() {
	if (!twdbCompatSettingOn("alliance_world_map", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	twdbEnsureClothcacheRegisterExtraGate()
	twdbFilterClothcacheExtraList()
	twdbNoopClothcacheOpenwindow("TWDS.allimap.openwindow")
}

/* twdbMitigateClothcacheShopSearchOverlap */
function twdbMitigateClothcacheShopSearchOverlap() {
	if (!twdbCompatSettingOn("shop_search", true)) {
		return
	}
	if (typeof twdbIsClothcachePresent === "function" && !twdbIsClothcachePresent()) {
		return
	}
	twdbEnsureClothcacheRegisterExtraGate()
	twdbFilterClothcacheExtraList()
	twdbNoopClothcacheOpenwindow("TWDS.shopsearch.openwindow")
}

/* twdbClothcacheExtrasOverlapHookRegistered */
let twdbClothcacheExtrasOverlapHookRegistered = false

/* twdbRunAllClothcacheExtrasOverlapMitigations */
function twdbRunAllClothcacheExtrasOverlapMitigations() {
	twdbMitigateClothcacheCollectionsOverlap()
	twdbMitigateClothcacheAllianceMapOverlap()
	twdbMitigateClothcacheShopSearchOverlap()
}

/* twdbScheduleClothcacheExtrasOverlapMitigations */
function twdbScheduleClothcacheExtrasOverlapMitigations() {
	twdbRunAllClothcacheExtrasOverlapMitigations()
	if (!twdbClothcacheExtrasOverlapHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbClothcacheExtrasOverlapHookRegistered = true
		try {
			window.TWDS.registerStartFunc(twdbRunAllClothcacheExtrasOverlapMitigations)
		} catch (_e) {
			twdbClothcacheExtrasOverlapHookRegistered = false
		}
	}
	window.setTimeout(twdbRunAllClothcacheExtrasOverlapMitigations, 0)
	window.setTimeout(twdbRunAllClothcacheExtrasOverlapMitigations, 100)
	window.setTimeout(twdbRunAllClothcacheExtrasOverlapMitigations, 500)
	window.setTimeout(twdbRunAllClothcacheExtrasOverlapMitigations, 1500)
	window.setTimeout(twdbRunAllClothcacheExtrasOverlapMitigations, 2500)
}

/* twdbMitigateClothcacheCollectionsOverlapWithRetry */
function twdbMitigateClothcacheCollectionsOverlapWithRetry() {
	twdbScheduleClothcacheExtrasOverlapMitigations()
}

/* twdbMitigateClothcacheAllianceMapOverlapWithRetry */
function twdbMitigateClothcacheAllianceMapOverlapWithRetry() {
	twdbScheduleClothcacheExtrasOverlapMitigations()
}

/* twdbMitigateClothcacheShopSearchOverlapWithRetry */
function twdbMitigateClothcacheShopSearchOverlapWithRetry() {
	twdbScheduleClothcacheExtrasOverlapMitigations()
}

/* twdbRegisterExternalMitigation(achievement_collections_tab) */
twdbRegisterExternalMitigation("achievement_collections_tab", twdbMitigateClothcacheCollectionsOverlapWithRetry)

/* twdbRegisterExternalMitigation(alliance_world_map) */
twdbRegisterExternalMitigation("alliance_world_map", twdbMitigateClothcacheAllianceMapOverlapWithRetry)

/* twdbRegisterExternalMitigation(shop_search) */
twdbRegisterExternalMitigation("shop_search", twdbMitigateClothcacheShopSearchOverlapWithRetry)

/* twdbRegisterExternalMitigation(map_players_alliance_hover) */
twdbRegisterExternalMitigation("map_players_alliance_hover", twdbMitigateFortBattleAssistantMapPeopleHoverWithRetry)

;

/* ---- slice:twir ---- */
/**
 * Compat pack slice: twir
 * Authorable (C+A). Assembled into packs/features.js — do not edit features.js.
 */

/* twdbMitigateTwirShopCollectionBadges */
function twdbMitigateTwirShopCollectionBadges() {
	if (!Settings.get("collector", false)) {
		return
	}
	try {
		const shopProto = west?.game?.shop?.item?.view?.prototype
		if (shopProto) {
			shopProto.twir_Collections = function () {
				return ""
			}
		}
		if (tw2widget?.TraderItem?.prototype) {
			tw2widget.TraderItem.prototype.twir_Collections = function () {
				return this.divMain
			}
		}
		if (tw2widget?.ItemTraderItem?.prototype) {
			tw2widget.ItemTraderItem.prototype.twir_Collections = function () {
				return this.divMain
			}
		}
		if (typeof $ !== "undefined") {
			$(".shop_item > .twir_collectible").remove()
			$(".shop_item > img[src*='items/yield/toolbox.png']").filter(function () {
				return !$(this).closest(".item").length
			}).remove()
			$(".item_trader .twir_collectible, .item_trader_mini .twir_collectible").remove()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRegisterExternalMitigation(collector) */
twdbRegisterExternalMitigation("collector", twdbMitigateTwirShopCollectionBadges)

/* twdbTwirMarketBidderRetryTimer */
let twdbTwirMarketBidderRetryTimer = null

/* twdbTwirMarketBidderShowDialogBackup */
let twdbTwirMarketBidderShowDialogBackup = null

/* twdbIsTwirBidderUpdateTableWrap */
function twdbIsTwirBidderUpdateTableWrap(fn) {
	if (typeof fn !== "function") {
		return false
	}
	if (fn.__twdbMarketBidder || fn.__twdbImprovedMarket) {
		return false
	}
	try {
		const src = Function.prototype.toString.call(fn)
		return src.indexOf("twir_bidder") !== -1 || src.indexOf("twir_updateTable") !== -1
	} catch (_e) {
		return false
	}
}

/* twdbMitigateTwirMarketBidder */
function twdbMitigateTwirMarketBidder() {
	if (!Settings.get("market_bidder", true)) {
		return
	}
	const attempt = function () {
		try {
			if (typeof twdbMarketBidderPeelTwirSlots === "function") {
				twdbMarketBidderPeelTwirSlots()
			} else if (typeof MarketWindow !== "undefined" && MarketWindow.Buy) {
				const buy = MarketWindow.Buy
				const inner =
					typeof buy.twir_updateTable === "function" ? buy.twir_updateTable : null
				if (inner && twdbIsTwirBidderUpdateTableWrap(buy.updateTable)) {
					buy.updateTable = inner
				}
				if (inner && twdbIsTwirBidderUpdateTableWrap(buy.updateTable_backup)) {
					buy.updateTable_backup = inner
				}
				if (
					inner &&
					typeof buy.twdb_bidder_updateTable === "function" &&
					twdbIsTwirBidderUpdateTableWrap(buy.twdb_bidder_updateTable)
				) {
					buy.twdb_bidder_updateTable = inner
				}
			}
			if (window.TWIR && TWIR.Bidder && typeof TWIR.Bidder.showDialog === "function") {
				if (!twdbTwirMarketBidderShowDialogBackup && !TWIR.Bidder.showDialog.__twdbNooped) {
					twdbTwirMarketBidderShowDialogBackup = TWIR.Bidder.showDialog
				}
				if (!TWIR.Bidder.showDialog.__twdbNooped) {
					TWIR.Bidder.showDialog = function () {}
					TWIR.Bidder.showDialog.__twdbNooped = true
				}
			}
			if (typeof $ !== "undefined") {
				$(".twir_bidder").remove()
			}
			// Keep our hook outermost after peeling a TWIR-over-us wrap.
			if (typeof twdbMarketBidderInstallHook === "function") {
				twdbMarketBidderInstallHook()
			}
			const twirPresent = !!(window.TWIR && TWIR.Bidder)
			if (!twirPresent) {
				return false
			}
			const buy = typeof MarketWindow !== "undefined" ? MarketWindow.Buy : null
			// Bidder.init() may not have wrapped yet — keep retrying until twir_updateTable exists.
			if (!buy || typeof buy.twir_updateTable !== "function") {
				return false
			}
			return (
				!twdbIsTwirBidderUpdateTableWrap(buy.updateTable) &&
				!twdbIsTwirBidderUpdateTableWrap(buy.updateTable_backup) &&
				!twdbIsTwirBidderUpdateTableWrap(buy.twdb_bidder_updateTable)
			)
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwirMarketBidderRetryTimer !== null) {
			clearInterval(twdbTwirMarketBidderRetryTimer)
			twdbTwirMarketBidderRetryTimer = null
		}
		return
	}
	if (twdbTwirMarketBidderRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwirMarketBidderRetryTimer = setInterval(function () {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwirMarketBidderRetryTimer)
			twdbTwirMarketBidderRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwirMarketBidder */
function twdbRestoreTwirMarketBidder() {
	if (twdbTwirMarketBidderRetryTimer !== null) {
		clearInterval(twdbTwirMarketBidderRetryTimer)
		twdbTwirMarketBidderRetryTimer = null
	}
	try {
		if (
			window.TWIR &&
			TWIR.Bidder &&
			typeof twdbTwirMarketBidderShowDialogBackup === "function"
		) {
			TWIR.Bidder.showDialog = twdbTwirMarketBidderShowDialogBackup
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirMarketBidderShowDialogBackup = null
}

/* twdbSyncTwirMarketBidder */
function twdbSyncTwirMarketBidder(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirMarketBidder()
	} else {
		twdbRestoreTwirMarketBidder()
	}
}

/* twdbRegisterExternalMitigation(market_bidder) */
twdbRegisterExternalMitigation("market_bidder", twdbMitigateTwirMarketBidder)

/* if (typeof TWDB !== "undefined" && TWDB.Compat && typeof TWD */
if (typeof TWDB !== "undefined" && TWDB.Compat && typeof TWDB.Compat.install === "function") {
	TWDB.Compat.install("twdbMitigate_market_bidder", twdbMitigateTwirMarketBidder)
	TWDB.Compat.install("twdbRestore_market_bidder", twdbRestoreTwirMarketBidder)
	TWDB.Compat.install("twdbSyncTwirMarketBidder", twdbSyncTwirMarketBidder)
}

/* twdbTwirTownwindowAllianceHookRegistered */
let twdbTwirTownwindowAllianceHookRegistered = false

/* twdbTwirTownwindowAllianceOriginalInit */
let twdbTwirTownwindowAllianceOriginalInit = null

/* twdbMitigateTwirTownwindowAlliance */
function twdbMitigateTwirTownwindowAlliance() {
	if (!Settings.get("townwindow_alliance", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("fb_ali_name")
	try {
		if (typeof TownWindow !== "undefined") {
			// ClothCalc already wrapped TownWindow.init; never overwrite it.
			if (TownWindow.init && TownWindow.init.__twdbTownwindowAllianceWrapped) {
				return
			}
			if (!twdbTwirTownwindowAllianceOriginalInit && typeof TownWindow.twir_init === "function") {
				twdbTwirTownwindowAllianceOriginalInit = TownWindow.twir_init
			}
			if (
				typeof TownWindow.twir_init === "function" &&
				typeof TownWindow.init === "function" &&
				TownWindow.init !== TownWindow.twir_init
			) {
				TownWindow.init = TownWindow.twir_init
			}
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		if (typeof $ !== "undefined") {
			$(".town-overview .tow_forumlink").remove()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbRestoreTwirTownwindowAlliance */
function twdbRestoreTwirTownwindowAlliance() {
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features.update === "function") {
			TWIR.Features.update()
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		if (
			typeof TownWindow !== "undefined" &&
			typeof TownWindow.init === "function" &&
			typeof twdbTwirTownwindowAllianceOriginalInit === "function"
		) {
			// If our mitigation forced vanilla init, restore the TWIR wrapper entrypoint.
			if (TownWindow.init === twdbTwirTownwindowAllianceOriginalInit) {
				TownWindow.init = twdbTwirTownwindowAllianceOriginalInit
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirTownwindowAllianceOriginalInit = null
}

/* twdbMitigateTwirProfileCraftPoints */
function twdbMitigateTwirProfileCraftPoints() {
	if (!Settings.get("profile_craft_points", false)) {
		return
	}
	twdbMitigateTwirGatedFeature("prof_craft_points")
}

/* twdbRestoreTwirProfileCraftPoints */
function twdbRestoreTwirProfileCraftPoints() {
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features.update === "function") {
			TWIR.Features.update()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbTwirFbCharIconsHookRegistered */
let twdbTwirFbCharIconsHookRegistered = false

/* twdbMitigateTwirFbCharIcons */
function twdbMitigateTwirFbCharIcons() {
	if (!Settings.get("fortbattle_player_icons", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("fb_char_icons")
	twdbMitigateClothcacheFbCharIcons()
	twdbWrapTwfbPreBattleCharsInit()
	twdbMitigateTwfbFortbattleToolCharIcons()
}

/* twdbRestoreTwirFbCharIcons */
function twdbRestoreTwirFbCharIcons() {
	twdbRestoreClothcacheFbCharIcons()
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features.update === "function") {
			TWIR.Features.update()
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		if (typeof FortBattleWindow !== "undefined" && FortBattleWindow.twdb_fbcharicons_vanillaFn) {
			FortBattleWindow.renderChars = FortBattleWindow.twdb_fbcharicons_vanillaFn
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbTwirFbTopicSavedWrapper */
let twdbTwirFbTopicSavedWrapper = null

/* twdbTwirFbTopicSavedTwdsBackup */
let twdbTwirFbTopicSavedTwdsBackup = null

/* twdbMitigateTwirFbTopicUnwrap */
function twdbMitigateTwirFbTopicUnwrap() {
	if (!Settings.get("fortbattle_chat_topic", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("fb_topic")
	if (typeof FortBattleWindow === "undefined") {
		return
	}
	try {
		const inner = FortBattleWindow.twir_renderPreBattle
		const cur = FortBattleWindow.renderPreBattle
		const coordinatorKey =
			typeof TWDB_FB_RENDER_PREBATTLE_COORDINATOR_KEY !== "undefined"
				? TWDB_FB_RENDER_PREBATTLE_COORDINATOR_KEY
				: "__twdbFortBattleRenderPreBattleCoordinator"
		const isCoordinator =
			typeof twdbFortBattleRenderPreBattleCoordinator === "function" && cur === twdbFortBattleRenderPreBattleCoordinator
		const isCoordinatorMarked = cur && typeof cur === "function" && cur[coordinatorKey]
		if (!isCoordinator && !isCoordinatorMarked && typeof inner === "function" && typeof cur === "function" && cur !== inner) {
			const shouldUnwrap =
				cur === twdbTwirFbTopicSavedWrapper ||
				(!twdbTwirFbTopicSavedWrapper &&
					String(cur).indexOf("twir_renderPreBattle") !== -1 &&
					(typeof twdbFortbattleChatTopicRenderPreBattleWrapper !== "function" ||
						cur !== twdbFortbattleChatTopicRenderPreBattleWrapper))
			if (shouldUnwrap) {
				if (!twdbTwirFbTopicSavedWrapper) {
					twdbTwirFbTopicSavedWrapper = cur
				}
				FortBattleWindow.renderPreBattle = inner
				if (typeof twdbFortBattleRefreshRenderPreBattleChain === "function") {
					twdbFortBattleRefreshRenderPreBattleChain()
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		const twdsBackup = FortBattleWindow.TWDS_backup_renderPreBattle
		const twirInner = FortBattleWindow.twir_renderPreBattle
		if (
			typeof twdsBackup === "function" &&
			typeof twirInner === "function" &&
			twdsBackup !== twirInner &&
			String(twdsBackup).indexOf("twir_renderPreBattle") !== -1
		) {
			// Soft-lock makes `twir_renderPreBattle ||= renderPreBattle` store our coordinator.
			// Never write that into Clothcache's backup — blank fort window on next peel/call.
			const innerIsCoordinator =
				(typeof twdbFortBattleIsManagedRenderPreBattle === "function" &&
					twdbFortBattleIsManagedRenderPreBattle(twirInner)) ||
				(typeof twdbFortBattleRenderPreBattleCoordinator === "function" &&
					twirInner === twdbFortBattleRenderPreBattleCoordinator) ||
				!!(twirInner && twirInner.__twdbFortBattleRenderPreBattleCoordinator)
			const innerSafe =
				typeof twdbFortBattleCanUseAsBase === "function"
					? twdbFortBattleCanUseAsBase(twirInner)
					: !innerIsCoordinator
			if (!innerIsCoordinator && innerSafe) {
				if (!twdbTwirFbTopicSavedTwdsBackup) {
					twdbTwirFbTopicSavedTwdsBackup = twdsBackup
				}
				FortBattleWindow.TWDS_backup_renderPreBattle = twirInner
			} else if (
				typeof twdbFortBattleRenderPreBattleVanilla === "function" &&
				(typeof twdbFortBattleCanUseAsBase !== "function" ||
					twdbFortBattleCanUseAsBase(twdbFortBattleRenderPreBattleVanilla))
			) {
				if (!twdbTwirFbTopicSavedTwdsBackup) {
					twdbTwirFbTopicSavedTwdsBackup = twdsBackup
				}
				FortBattleWindow.TWDS_backup_renderPreBattle = twdbFortBattleRenderPreBattleVanilla
			}
		}
	} catch (_e) {
		/* ignore */
	}
	if (typeof twdbFortBattleRepairPoisonedPreBattleSlots === "function") {
		try {
			twdbFortBattleRepairPoisonedPreBattleSlots()
		} catch (_repair) {
			/* ignore */
		}
	}
}

/* twdbRestoreTwirFbTopicWrap */
function twdbRestoreTwirFbTopicWrap() {
	try {
		if (twdbTwirFbTopicSavedTwdsBackup && typeof FortBattleWindow !== "undefined") {
			FortBattleWindow.TWDS_backup_renderPreBattle = twdbTwirFbTopicSavedTwdsBackup
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirFbTopicSavedTwdsBackup = null
	try {
		if (
			twdbTwirFbTopicSavedWrapper &&
			typeof FortBattleWindow !== "undefined" &&
			typeof FortBattleWindow.twir_renderPreBattle === "function" &&
			FortBattleWindow.renderPreBattle === FortBattleWindow.twir_renderPreBattle
		) {
			FortBattleWindow.renderPreBattle = twdbTwirFbTopicSavedWrapper
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirFbTopicSavedWrapper = null
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features.update === "function") {
			TWIR.Features.update()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbReadTwirFeatureBool */
function twdbReadTwirFeatureBool(key, defaultValue) {
	try {
		const raw = localStorage.getItem("twir_features")
		if (raw && raw.indexOf("{") === 0) {
			const features = JSON.parse(raw)
			if (typeof features[key] === "boolean") {
				return features[key]
			}
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features[key] === "boolean") {
			return TWIR.Features[key]
		}
	} catch (_e) {
		/* ignore */
	}
	return defaultValue
}

/* TWDB_TWIR_FEATURE_GATES */
const TWDB_TWIR_FEATURE_GATES = [
	{ key: "pop_item_id", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_display_event", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_owned_counts", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_job_table", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_crafting_recipe", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_recipe_table", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_partial_bonus", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_short_currency", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_market_price", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_ups_price", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_min_market_price", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_avg_dmg", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_bonus_calc", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_trader", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{ key: "pop_char_level", settings: [["item_tooltip_v3", true]], warn: "tooltip" },
	{
		key: "pop_job_tooltip",
		settings: [
			["item_tooltip_v3", true],
			["map_job_owned_count", true],
		],
		warn: "map_job_or_tooltip",
	},
	{ key: "fb_ali_name", settings: [["townwindow_alliance", true]], warn: "generic" },
	{ key: "prof_craft_points", settings: [["profile_craft_points", false]], warn: "generic" },
	{ key: "fb_char_icons", settings: [["fortbattle_player_icons", true]], warn: "generic" },
	{ key: "fb_topic", settings: [["fortbattle_chat_topic", true]], warn: "generic" },
	{ key: "fb_online_status", settings: [["fortbattle_popup", true]], warn: "generic" },
	{ key: "fb_ranks", settings: [["fortbattle_popup", true]], warn: "generic" },
	{ key: "fb_count", settings: [["active_fortbattle_count", true]], warn: "generic" },
	{ key: "fb_travel_button", settings: [["fortbattle_waytime", true]], warn: "generic" },
	{ key: "quest_color", settings: [["colored_quest", false]], warn: "generic" },
	{
		key: "employer_speed_set",
		twirKey: "emp_speed_set",
		settings: [["employer_speed_set", true]],
		warn: "generic",
	},
	{ key: "smart_speed_set", settings: [["smart_speed_set", true]], warn: "generic" },
]

/* twdbTwirFeatureUserPrefs */
const twdbTwirFeatureUserPrefs = Object.create(null)

/* twdbTwirFeaturesGetWrapped */
let twdbTwirFeaturesGetWrapped = false

/* twdbTwirFeaturesUpdateWrapped */
let twdbTwirFeaturesUpdateWrapped = false

/* twdbTwirOpenFeaturesWrapped */
let twdbTwirOpenFeaturesWrapped = false

/* twdbTwirFeatureGuardsRetryTimer */
let twdbTwirFeatureGuardsRetryTimer = null

/* twdbTwirGateTwirKey */
function twdbTwirGateTwirKey(gate) {
	return (gate && gate.twirKey) || (gate && gate.key) || ""
}

/* twdbTwirFindGate */
function twdbTwirFindGate(key) {
	for (let i = 0; i < TWDB_TWIR_FEATURE_GATES.length; i++) {
		const gate = TWDB_TWIR_FEATURE_GATES[i]
		if (gate.key === key || gate.twirKey === key) {
			return gate
		}
	}
	return null
}

/* twdbTwirFeatureKeyBlocked */
function twdbTwirFeatureKeyBlocked(key) {
	const gate = twdbTwirFindGate(key)
	if (!gate) {
		return false
	}
	for (let i = 0; i < gate.settings.length; i++) {
		if (twdbCompatSettingOn(gate.settings[i][0], gate.settings[i][1])) {
			return true
		}
	}
	return false
}

/* twdbTwirPopKeyBlocked */
function twdbTwirPopKeyBlocked(key) {
	return twdbTwirFeatureKeyBlocked(key)
}

/* twdbTwirAnyFeatureGated */
function twdbTwirAnyFeatureGated() {
	for (let i = 0; i < TWDB_TWIR_FEATURE_GATES.length; i++) {
		if (twdbTwirFeatureKeyBlocked(TWDB_TWIR_FEATURE_GATES[i].key)) {
			return true
		}
	}
	return false
}

/* twdbTwirAnyPopBlocked */
function twdbTwirAnyPopBlocked() {
	return twdbTwirAnyFeatureGated()
}

/* twdbWarnTwirFeatureBlocked */
function twdbWarnTwirFeatureBlocked(key) {
	const gate = twdbTwirFindGate(key)
	const warn = gate && gate.warn
	let msg
	if (warn === "map_job_or_tooltip" && twdbCompatSettingOn("map_job_owned_count", true)) {
		msg = Language._("misc.twir_pop_blocked_map_job")
	} else if (warn === "tooltip" || warn === "map_job_or_tooltip") {
		msg = Language._("misc.twir_pop_blocked_tooltip")
	} else {
		msg = Language._("misc.twir_feature_blocked")
	}
	twdbCompatWarnDebounced(msg)
}

/* twdbWarnTwirPopBlocked */
function twdbWarnTwirPopBlocked(key) {
	twdbWarnTwirFeatureBlocked(key)
}

/* twdbTwirCaptureFeaturePrefsFromStorage */
function twdbTwirCaptureFeaturePrefsFromStorage() {
	for (let i = 0; i < TWDB_TWIR_FEATURE_GATES.length; i++) {
		const gate = TWDB_TWIR_FEATURE_GATES[i]
		const prefKey = gate.key
		const twirKey = twdbTwirGateTwirKey(gate)
		if (typeof twdbTwirFeatureUserPrefs[prefKey] === "boolean") {
			continue
		}
		twdbTwirFeatureUserPrefs[prefKey] =
			typeof twdbReadTwirFeatureBool === "function"
				? twdbReadTwirFeatureBool(twirKey, true)
				: true
	}
}

/* twdbTwirCapturePopPrefsFromStorage */
function twdbTwirCapturePopPrefsFromStorage() {
	twdbTwirCaptureFeaturePrefsFromStorage()
}

/* twdbTwirForceBlockedFeatureFlagsOff */
function twdbTwirForceBlockedFeatureFlagsOff() {
	if (!window.TWIR || !TWIR.Features) {
		return
	}
	for (let i = 0; i < TWDB_TWIR_FEATURE_GATES.length; i++) {
		const gate = TWDB_TWIR_FEATURE_GATES[i]
		if (twdbTwirFeatureKeyBlocked(gate.key)) {
			TWIR.Features[twdbTwirGateTwirKey(gate)] = false
		}
	}
}

/* twdbTwirForceBlockedPopFlagsOff */
function twdbTwirForceBlockedPopFlagsOff() {
	twdbTwirForceBlockedFeatureFlagsOff()
}

/* twdbEnsureTwirFeaturesApiWrap */
function twdbEnsureTwirFeaturesApiWrap() {
	if (!window.TWIR || !TWIR.Features) {
		return false
	}
	try {
		if (!twdbTwirFeaturesGetWrapped && typeof TWIR.Features.get === "function") {
			const origGet = TWIR.Features.get
			TWIR.Features.get = function (ea) {
				if (twdbTwirFeatureKeyBlocked(ea)) {
					return false
				}
				return origGet.apply(this, arguments)
			}
			TWIR.Features.get.__twdbTwirFeatureGate = true
			twdbTwirFeaturesGetWrapped = true
		}
		if (!twdbTwirFeaturesUpdateWrapped && typeof TWIR.Features.update === "function") {
			const origUpdate = TWIR.Features.update
			TWIR.Features.update = function () {
				const result = origUpdate.apply(this, arguments)
				try {
					twdbTwirForceBlockedFeatureFlagsOff()
				} catch (_e) {
					/* ignore */
				}
				return result
			}
			TWIR.Features.update.__twdbTwirFeatureGate = true
			twdbTwirFeaturesUpdateWrapped = true
		}
	} catch (_e) {
		return false
	}
	return twdbTwirFeaturesGetWrapped && twdbTwirFeaturesUpdateWrapped
}

/* twdbSanitizeTwirFeaturesJsonWrite */
function twdbSanitizeTwirFeaturesJsonWrite(value) {
	try {
		const incoming = JSON.parse(value)
		if (!incoming || typeof incoming !== "object") {
			return value
		}
		const parsed = Object.assign({}, incoming)
		let prev = {}
		try {
			const raw = localStorage.getItem("twir_features")
			if (raw && raw.indexOf("{") === 0) {
				prev = JSON.parse(raw) || {}
			}
		} catch (_e) {
			/* ignore */
		}
		let attemptedKey = null
		for (let i = 0; i < TWDB_TWIR_FEATURE_GATES.length; i++) {
			const gate = TWDB_TWIR_FEATURE_GATES[i]
			const prefKey = gate.key
			const twirKey = twdbTwirGateTwirKey(gate)
			if (!twdbTwirFeatureKeyBlocked(prefKey)) {
				if (typeof parsed[twirKey] === "boolean") {
					twdbTwirFeatureUserPrefs[prefKey] = parsed[twirKey]
				}
				continue
			}
			if (incoming[twirKey] === true) {
				attemptedKey = prefKey
				twdbTwirFeatureUserPrefs[prefKey] = true
			} else if (typeof twdbTwirFeatureUserPrefs[prefKey] !== "boolean") {
				if (typeof prev[twirKey] === "boolean") {
					twdbTwirFeatureUserPrefs[prefKey] = prev[twirKey]
				} else if (typeof parsed[twirKey] === "boolean") {
					twdbTwirFeatureUserPrefs[prefKey] = parsed[twirKey]
				}
			}
			if (typeof twdbTwirFeatureUserPrefs[prefKey] === "boolean") {
				parsed[twirKey] = twdbTwirFeatureUserPrefs[prefKey]
			} else if (typeof prev[twirKey] === "boolean") {
				parsed[twirKey] = prev[twirKey]
			}
		}
		if (attemptedKey) {
			twdbWarnTwirFeatureBlocked(attemptedKey)
		}
		window.setTimeout(function () {
			twdbTwirForceBlockedFeatureFlagsOff()
		}, 0)
		return JSON.stringify(parsed)
	} catch (_e) {
		return value
	}
}

/* TWDB_COMPAT_SCRIPTS */
const TWDB_COMPAT_SCRIPTS = {
	clothcache: {
		label: "Clothcache",
		url: "https://ohse.de/uwe/tw-duellstat/",
	},
	twir: {
		label: "TW Inventory Reloaded",
		url: "https://tomrobert.github.io/TWIR",
	},
	essentials: {
		label: "TW Essentials",
		url: "https://the-west-scripts.github.io/The-West-Essentials/",
	},
	toolkit: {
		label: "TW Toolkit",
		url: "https://thathankatw.github.io/TW-Toolkit/",
	},
	twcalc: {
		label: "The-West Calc",
		url: "https://tw-calc.net",
	},
	twfbt: {
		label: "TW Fort Battle Tool",
		url: "https://greasyfork.org/scripts/571171",
	},
	wtk: {
		label: "westernblumis Toolkit",
		url: "https://greasyfork.org/scripts/29596",
	},
	westforts: {
		label: "WestForts",
		url: "https://greasyfork.org/scripts/528387",
	},
	fba: {
		label: "Fort Battle Assistant & Helper",
		url: "https://greasyfork.org/scripts/598464",
	},
	twfl: {
		label: "The West Friends List",
		url: "https://the-west-scripts.github.io/Friends-List/",
	},
}

/* twdbIsCompatScriptPresent */
function twdbIsCompatScriptPresent(scriptKey) {
	try {
		switch (scriptKey) {
			case "clothcache":
				return typeof twdbIsClothcachePresent === "function" && twdbIsClothcachePresent()
			case "twir":
				return !!(window.TWIR && typeof window.TWIR === "object")
			case "essentials":
				return !!(window.TWX && typeof window.TWX === "object")
			case "toolkit":
				return !!(window.TWBattleToolkit && typeof window.TWBattleToolkit === "object")
			case "twcalc":
				return !!(window.TW_Calc && typeof window.TW_Calc === "object")
			case "twfbt":
				return !!(window.TWFBT && typeof window.TWFBT === "object")
			case "wtk":
				return !!(window.WTK && typeof window.WTK === "object")
			case "westforts": {
				if (twdbWestfortsUserscriptSeen) {
					return true
				}
				const btn = document.getElementById("westforts_link_div")
				if (btn && btn.getAttribute("data-twdb_westforts") !== "1" && !btn.__twdb_westforts) {
					twdbWestfortsUserscriptSeen = true
					return true
				}
				const js = document.getElementById("westforts_js")
				if (js && js.getAttribute("data-twdb_westforts") !== "1" && !js.__twdb_westforts) {
					twdbWestfortsUserscriptSeen = true
					return true
				}
				return false
			}
			case "fba": {
				/*
				 * FBA stamps __twir* hooks. We also stamp FortBattleWindow.__twirPreHook
				 * (and body.__twirPeople) ourselves as bail flags — never treat those as FBA.
				 */
				if (typeof CemeteryWindow !== "undefined" && CemeteryWindow.__twirHooked) {
					return true
				}
				if (typeof FortBattleWindow !== "undefined") {
					if (
						FortBattleWindow.__twirLiveStats ||
						FortBattleWindow.__twirThreat ||
						FortBattleWindow.__twirInstantHook
					) {
						return true
					}
				}
				if (
					typeof MousePopup !== "undefined" &&
					MousePopup.prototype &&
					MousePopup.prototype.__twirHooked
				) {
					return true
				}
				if (typeof FortBattle !== "undefined" && FortBattle.__twirWhisper) {
					return true
				}
				if (typeof Ajax !== "undefined" && Ajax.__twirXp) {
					return true
				}
				return false
			}
			case "twfl": {
				/* Diggo11 The West Friends List — TheWestApi.register("fList", …). */
				if (typeof TheWestApi === "undefined" || typeof TheWestApi.checkRegistered !== "function") {
					return false
				}
				try {
					TheWestApi.checkRegistered("fList")
					return false
				} catch (_e) {
					return true
				}
			}
			default:
				return false
		}
	} catch (_e) {
		return false
	}
}

/* twdbBuildSettingConflictIndex */
function twdbBuildSettingConflictIndex() {
	for (const key of Object.keys(TWDB_SETTING_CONFLICT_SCRIPTS)) {
		delete TWDB_SETTING_CONFLICT_SCRIPTS[key]
	}
	for (let i = 0; i < TWDB_TWIR_FEATURE_GATES.length; i++) {
		const gate = TWDB_TWIR_FEATURE_GATES[i]
		for (let j = 0; j < gate.settings.length; j++) {
			twdbAddSettingConflict(gate.settings[j][0], "twir")
		}
	}
	for (let i = 0; i < TWDB_CLOTHCACHE_SETTING_GATES.length; i++) {
		const gate = TWDB_CLOTHCACHE_SETTING_GATES[i]
		twdbAddSettingConflict(gate.settingId, "clothcache")
		if (gate.alsoOn) {
			for (let j = 0; j < gate.alsoOn.length; j++) {
				twdbAddSettingConflict(gate.alsoOn[j][0], "clothcache")
			}
		}
	}
	for (let i = 0; i < TWDB_ESSENTIALS_TWLT_GATES.length; i++) {
		const gate = TWDB_ESSENTIALS_TWLT_GATES[i]
		twdbAddSettingConflict(gate.settingId, "essentials")
		if (gate.alsoOn) {
			for (let j = 0; j < gate.alsoOn.length; j++) {
				twdbAddSettingConflict(gate.alsoOn[j][0], "essentials")
			}
		}
	}
	for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
		twdbAddSettingConflict(TWDB_TOOLKIT_PREF_GATES[i].settingId, "toolkit")
	}
	for (let i = 0; i < TWDB_WTK_FEATURE_GATES.length; i++) {
		twdbAddSettingConflict(TWDB_WTK_FEATURE_GATES[i].settingId, "wtk")
	}
	// Peel / coexistence without sticky UI gates
	for (let i = 0; i < TWDB_SLASH_CLOTHCACHE_CONFLICT_IDS.length; i++) {
		twdbAddSettingConflict(TWDB_SLASH_CLOTHCACHE_CONFLICT_IDS[i], "clothcache")
	}
	const clothcachePeelOnly = [
		"mini_chat",
		"fortbattle_player_colors",
		"minimap_shortcuts",
		"minimap_nearest_job_center",
		"event_currency_click_send_all",
		"notifications_max_count",
		"clothcache_itemusageinfo",
		"clothcache_recruiting_window",
		"enhance_telegrams",
		"fortbattle_prebattle_center",
		"achievement_collections_tab",
		"alliance_world_map",
		"shop_search",
	]
	for (let i = 0; i < clothcachePeelOnly.length; i++) {
		twdbAddSettingConflict(clothcachePeelOnly[i], "clothcache")
	}
	twdbAddSettingConflict("collector", "twir")
	twdbAddSettingConflict("market_bidder", "twir")
	twdbAddSettingConflict("fortbattle_cemetery_criticals", "twir")
	twdbAddSettingConflict("alliance_join_date", "twir")
	twdbAddSettingConflict("build_clothes", "twir")
	twdbAddSettingConflict("sorted_player_titles", "twir")
	twdbAddSettingConflict("quest_reward_options_grid", "twir")
	// fortbattle_popup also peels Clothcache cell popup (separate from fortbattle_popup_move gate)
	twdbAddSettingConflict("fortbattle_popup", "clothcache")
	twdbAddSettingConflict("fortbattle_player_icons", "twfbt")
	twdbAddSettingConflict("quest_util_kb_link", "twcalc")
	twdbAddSettingConflict("quest_util_shop", "twcalc")
	twdbAddSettingConflict("bank_transfer_fees", "twcalc")
	twdbAddSettingConflict("import_westforts", "westforts")
	twdbAddSettingConflict("map_players_alliance_hover", "fba")
	twdbAddSettingConflict("friends_list", "twfl")
}

/* twdbEnsureTwirFeaturesStorageWrap */
function twdbEnsureTwirFeaturesStorageWrap() {
	twdbEnsureExternalStorageGateWrap()
}

/* twdbHookTwirFeaturesUiCheckboxes */
function twdbHookTwirFeaturesUiCheckboxes(sideMenu) {
	if (!sideMenu || !sideMenu.checkboxes) {
		return
	}
	for (let i = 0; i < TWDB_TWIR_FEATURE_GATES.length; i++) {
		const gate = TWDB_TWIR_FEATURE_GATES[i]
		const prefKey = gate.key
		const twirKey = twdbTwirGateTwirKey(gate)
		const box = sideMenu.checkboxes[twirKey]
		if (!box || !box.divMain) {
			continue
		}
		if (twdbTwirFeatureKeyBlocked(prefKey) && typeof box.setSelected === "function") {
			box.setSelected(false)
		}
		const $main = $(box.divMain)
		$main.off("click.twdbTwirFeatureGate").on("click.twdbTwirFeatureGate", function () {
			if (!twdbTwirFeatureKeyBlocked(prefKey)) {
				return
			}
			window.setTimeout(function () {
				try {
					if (typeof box.isSelected === "function" && box.isSelected()) {
						box.setSelected(false)
						twdbWarnTwirFeatureBlocked(prefKey)
					}
				} catch (_e) {
					/* ignore */
				}
			}, 0)
		})
	}
}

/* twdbEnsureTwirOpenFeaturesWrap */
function twdbEnsureTwirOpenFeaturesWrap() {
	if (!window.TWIR || !TWIR.SideMenu || typeof TWIR.SideMenu.openFeatures !== "function") {
		return false
	}
	if (twdbTwirOpenFeaturesWrapped || TWIR.SideMenu.openFeatures.__twdbTwirFeatureGate) {
		twdbTwirOpenFeaturesWrapped = true
		return true
	}
	try {
		const origOpen = TWIR.SideMenu.openFeatures
		TWIR.SideMenu.openFeatures = function () {
			const result = origOpen.apply(this, arguments)
			try {
				twdbHookTwirFeaturesUiCheckboxes(this)
			} catch (_e) {
				/* ignore */
			}
			return result
		}
		TWIR.SideMenu.openFeatures.__twdbTwirFeatureGate = true
		twdbTwirOpenFeaturesWrapped = true
	} catch (_e) {
		return false
	}
	return true
}

/* twdbEnsureTwirFeatureGuards */
function twdbEnsureTwirFeatureGuards() {
	const apiReady = twdbEnsureTwirFeaturesApiWrap()
	twdbEnsureExternalStorageGateWrap()
	const uiReady = twdbEnsureTwirOpenFeaturesWrap()
	if (apiReady && uiReady) {
		if (twdbTwirFeatureGuardsRetryTimer !== null) {
			clearInterval(twdbTwirFeatureGuardsRetryTimer)
			twdbTwirFeatureGuardsRetryTimer = null
		}
		return true
	}
	if (twdbTwirFeatureGuardsRetryTimer !== null) {
		return false
	}
	let attempts = 0
	twdbTwirFeatureGuardsRetryTimer = setInterval(function () {
		attempts++
		if (twdbEnsureTwirFeatureGuards() || attempts >= 40) {
			clearInterval(twdbTwirFeatureGuardsRetryTimer)
			twdbTwirFeatureGuardsRetryTimer = null
		}
	}, 250)
	return false
}

/* twdbEnsureTwirPopGuards */
function twdbEnsureTwirPopGuards() {
	return twdbEnsureTwirFeatureGuards()
}

/* twdbMitigateTwirGatedFeature */
function twdbMitigateTwirGatedFeature(key) {
	twdbEnsureTwirFeatureGuards()
	twdbTwirCaptureFeaturePrefsFromStorage()
	const gate = twdbTwirFindGate(key)
	if (gate && twdbTwirFeatureKeyBlocked(gate.key) && window.TWIR && TWIR.Features) {
		TWIR.Features[twdbTwirGateTwirKey(gate)] = false
	}
	twdbTwirForceBlockedFeatureFlagsOff()
}

/* twdbMitigateTwirPopJobTooltip */
function twdbMitigateTwirPopJobTooltip() {
	if (!Settings.get("map_job_owned_count", true) && !twdbItemTooltipEnhancementActive()) {
		return
	}
	twdbMitigateTwirGatedFeature("pop_job_tooltip")
}

/* twdbRestoreTwirPopJobTooltip */
function twdbRestoreTwirPopJobTooltip() {
	twdbEnsureTwirFeatureGuards()
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features.update === "function") {
			TWIR.Features.update()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbSyncTwirPopJobTooltip */
function twdbSyncTwirPopJobTooltip(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirPopJobTooltip()
	} else {
		twdbRestoreTwirPopJobTooltip()
	}
}

/* twdbMitigateTwirItemTooltipFlags */
function twdbMitigateTwirItemTooltipFlags() {
	if (!twdbItemTooltipEnhancementActive()) {
		return
	}
	twdbEnsureTwirFeatureGuards()
	twdbTwirCaptureFeaturePrefsFromStorage()
	twdbTwirForceBlockedFeatureFlagsOff()
}

/* twdbRestoreTwirItemTooltipFlags */
function twdbRestoreTwirItemTooltipFlags() {
	twdbEnsureTwirFeatureGuards()
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features.update === "function") {
			TWIR.Features.update()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbSyncTwirItemTooltipFlags */
function twdbSyncTwirItemTooltipFlags(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirItemTooltipFlags()
	} else {
		twdbRestoreTwirItemTooltipFlags()
	}
}

/* twdbMitigateActiveFortbattleCountExternals */
function twdbMitigateActiveFortbattleCountExternals() {
	if (!Settings.get("active_fortbattle_count", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("fb_count")
	if (typeof twdbIsClothcachePresent === "function" && twdbIsClothcachePresent()) {
		try {
			const twds = window.TWDS
			if (twds && twds.settings && typeof twds.settings === "object") {
				twds.settings.fbmisc_fbcount = false
			}
			if (twds && twds.fbmisc) {
				if (twds.fbmisc.shownumberinterval) {
					window.clearInterval(twds.fbmisc.shownumberinterval)
					twds.fbmisc.shownumberinterval = 0
				}
				if (typeof twds.fbmisc.shownumberstarter === "function") {
					twds.fbmisc.shownumberstarter()
				}
			}
			$(".TWDS_fbcount").remove()
		} catch (_e) {
			/* ignore */
		}
	}
	try {
		$("#ui_bottombar .ui_bottombar_wrapper .button .dock-image > div").filter(function () {
			const bg = this.style && this.style.background
			return bg && bg.indexOf("level_bg.png") !== -1
		}).remove()
	} catch (_e2) {
		/* ignore */
	}
	if (twdbActiveFortbattleCountMitigationRetryTimer !== null) {
		return
	}
	let n = 0
	twdbActiveFortbattleCountMitigationRetryTimer = setInterval(function () {
		n++
		twdbMitigateTwirGatedFeature("fb_count")
		try {
			$(".TWDS_fbcount").remove()
		} catch (_e3) {
			/* ignore */
		}
		if (n >= 24) {
			clearInterval(twdbActiveFortbattleCountMitigationRetryTimer)
			twdbActiveFortbattleCountMitigationRetryTimer = null
		}
	}, 500)
}

/* twdbMitigateFortbattleWaytimeExternals */
function twdbMitigateFortbattleWaytimeExternals() {
	if (!Settings.get("fortbattle_waytime", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("fb_travel_button")
	if (typeof twdbIsClothcachePresent === "function" && twdbIsClothcachePresent()) {
		try {
			const twds = window.TWDS
			if (twds && twds.settings && typeof twds.settings === "object") {
				twds.settings.fbmisc_walk = false
			}
			if (
				typeof FortOverviewWindow !== "undefined" &&
				typeof FortOverviewWindow.TWDS_backup_showTab === "function"
			) {
				const cur = FortOverviewWindow.showTab
				const clothFn = twds && twds.fbmisc && twds.fbmisc.fortoverviewshowtab
				if (cur === clothFn || (cur && cur.__twdb_fortbattle_waytime_showtab)) {
					FortOverviewWindow.showTab = FortOverviewWindow.TWDS_backup_showTab
				}
			}
			if (typeof snippetsFortbattleWaytime === "function") {
				snippetsFortbattleWaytime()
			}
		} catch (_e) {
			/* ignore */
		}
	}
	if (typeof snippetsFortbattleWaytime === "function") {
		try {
			snippetsFortbattleWaytime()
		} catch (_e2) {
			/* ignore */
		}
	}
}

/* twdbRegisterExternalMitigation(collector_sell) */
twdbRegisterExternalMitigation("collector_sell", twdbMitigateClothcacheUpshopSellMaxMinus1)

/* twdbMitigateColoredQuestExternals */
function twdbMitigateColoredQuestExternals() {
	if (!Settings.get("colored_quest", false)) {
		return
	}
	twdbMitigateTwirGatedFeature("quest_color")
	if (typeof twdbIsClothcachePresent === "function" && twdbIsClothcachePresent()) {
		try {
			const twds = window.TWDS
			if (twds && twds.settings && typeof twds.settings === "object") {
				twds.settings.quest_color_finishable = false
			}
		} catch (_e) {
			/* ignore */
		}
	}
}

/* twdbMitigateEmployerSpeedSetExternals */
function twdbMitigateEmployerSpeedSetExternals() {
	if (!Settings.get("employer_speed_set", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("employer_speed_set")
	if (typeof twdbPeelTwirSpeedSetWrappers === "function") {
		try {
			twdbPeelTwirSpeedSetWrappers()
		} catch (_e) {
			/* ignore */
		}
	}
	if (typeof twdbApplyEmployerSpeedSet === "function") {
		try {
			twdbApplyEmployerSpeedSet(true)
		} catch (_e2) {
			/* ignore */
		}
	} else if (typeof snippetsEmployerSpeedSet === "function") {
		try {
			snippetsEmployerSpeedSet()
		} catch (_e3) {
			/* ignore */
		}
	}
}

/* twdbMitigateSmartSpeedSetExternals */
function twdbMitigateSmartSpeedSetExternals() {
	if (!Settings.get("smart_speed_set", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("smart_speed_set")
}

/* twdbTwirEnhancedCemeteryInitBackup */
let twdbTwirEnhancedCemeteryInitBackup = null

/* twdbTwirEnhancedCemeteryRetryTimer */
let twdbTwirEnhancedCemeteryRetryTimer = null

/** TWIR EnhancedCemeteryWindow stamps mass-message footer into showStatUpdateTable. */
function twdbTwirEnhancedCemeterySrcLooksPatched(src) {
	return (
		typeof src === "string" &&
		(src.indexOf("TWIR.MassMessages") >= 0 ||
			src.indexOf("mail_icon.png") >= 0 ||
			src.indexOf("friendslist/mail_icon") >= 0)
	)
}

/* twdbPeelTwirEnhancedCemetery */
function twdbPeelTwirEnhancedCemetery() {
	if (typeof CemeteryWindow === "undefined") {
		return false
	}
	try {
		const backup =
			typeof CemeteryWindow.twir_showStatUpdateTable === "function"
				? CemeteryWindow.twir_showStatUpdateTable
				: null
		if (!backup) {
			return false
		}
		const cur = CemeteryWindow.showStatUpdateTable
		const curSrc = typeof cur === "function" ? String(cur) : ""
		if (cur === backup && !twdbTwirEnhancedCemeterySrcLooksPatched(curSrc)) {
			return false
		}
		CemeteryWindow.showStatUpdateTable = backup
		if (typeof twdbCemeteryCritHitsApplied !== "undefined") {
			twdbCemeteryCritHitsApplied = false
		}
		if (
			typeof Settings !== "undefined" &&
			Settings.get("fortbattle_cemetery_criticals", false) &&
			typeof setupCemeteryCritHits === "function"
		) {
			setupCemeteryCritHits()
		}
		return true
	} catch (_e) {
		return false
	}
}

/* twdbMitigateTwirEnhancedCemetery */
function twdbMitigateTwirEnhancedCemetery() {
	if (!Settings.get("fortbattle_cemetery_criticals", false)) {
		return
	}
	const attempt = function () {
		try {
			if (!window.TWIR || !TWIR.EnhancedCemeteryWindow) {
				return false
			}
			const initFn = TWIR.EnhancedCemeteryWindow.init
			if (typeof initFn !== "function") {
				return false
			}
			if (!twdbTwirEnhancedCemeteryInitBackup && !initFn.__twdbNooped) {
				twdbTwirEnhancedCemeteryInitBackup = initFn
			}
			if (!TWIR.EnhancedCemeteryWindow.init.__twdbNooped) {
				TWIR.EnhancedCemeteryWindow.init = function () {}
				TWIR.EnhancedCemeteryWindow.init.__twdbNooped = true
			}
			twdbPeelTwirEnhancedCemetery()
			return true
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwirEnhancedCemeteryRetryTimer !== null) {
			clearInterval(twdbTwirEnhancedCemeteryRetryTimer)
			twdbTwirEnhancedCemeteryRetryTimer = null
		}
		return
	}
	if (twdbTwirEnhancedCemeteryRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwirEnhancedCemeteryRetryTimer = setInterval(function () {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwirEnhancedCemeteryRetryTimer)
			twdbTwirEnhancedCemeteryRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwirEnhancedCemetery */
function twdbRestoreTwirEnhancedCemetery() {
	if (twdbTwirEnhancedCemeteryRetryTimer !== null) {
		clearInterval(twdbTwirEnhancedCemeteryRetryTimer)
		twdbTwirEnhancedCemeteryRetryTimer = null
	}
	try {
		if (
			window.TWIR &&
			TWIR.EnhancedCemeteryWindow &&
			typeof twdbTwirEnhancedCemeteryInitBackup === "function"
		) {
			TWIR.EnhancedCemeteryWindow.init = twdbTwirEnhancedCemeteryInitBackup
			delete TWIR.EnhancedCemeteryWindow.init.__twdbNooped
			if (
				Array.isArray(TWIR.loaded) &&
				TWIR.loaded.indexOf("EnhancedCemeteryWindow") >= 0
			) {
				try {
					twdbTwirEnhancedCemeteryInitBackup.call(TWIR.EnhancedCemeteryWindow)
				} catch (_e2) {
					/* ignore */
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirEnhancedCemeteryInitBackup = null
}

/* twdbSyncTwirEnhancedCemetery */
function twdbSyncTwirEnhancedCemetery(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirEnhancedCemetery()
	} else {
		twdbRestoreTwirEnhancedCemetery()
	}
}

/* twdbTwirEnhanceAllianceWindowInitBackup */
let twdbTwirEnhanceAllianceWindowInitBackup = null

/* twdbTwirEnhanceAllianceWindowRetryTimer */
let twdbTwirEnhanceAllianceWindowRetryTimer = null

/** TWIR EnhanceAllianceWindow stamps join-date column / mass-msg / clickable map. */
function twdbTwirEnhanceAllianceSrcLooksPatched(src) {
	return (
		typeof src === "string" &&
		(src.indexOf("twir_town_joined") >= 0 ||
			src.indexOf("AllianceWindow.twir_createAlliPoints4Alliancemap") >= 0 ||
			src.indexOf("AllianceWindow.twir_createPosPoint4Alliancemap") >= 0 ||
			(src.indexOf("TWIR.MassMessages") >= 0 && src.indexOf("bnd_town") >= 0))
	)
}

/* twdbPeelTwirEnhanceAllianceWindow */
function twdbPeelTwirEnhanceAllianceWindow() {
	if (typeof AllianceWindow === "undefined") {
		return false
	}
	try {
		let peeled = false
		const pairs = [
			["Overviewinit", "twir_Overviewinit"],
			["OverviewUpdateTable", "twir_OverviewUpdateTable"],
			["OverviewinitCont", "twir_OverviewinitCont"],
			["MapInit", "twir_MapInit"],
		]
		for (let i = 0; i < pairs.length; i++) {
			const curName = pairs[i][0]
			const bakName = pairs[i][1]
			const backup =
				typeof AllianceWindow[bakName] === "function" ? AllianceWindow[bakName] : null
			if (!backup) {
				continue
			}
			const cur = AllianceWindow[curName]
			const curSrc = typeof cur === "function" ? String(cur) : ""
			if (cur === backup && !twdbTwirEnhanceAllianceSrcLooksPatched(curSrc)) {
				continue
			}
			AllianceWindow[curName] = backup
			peeled = true
		}
		if (typeof twdbAllianceJoinDateHooksInstalled !== "undefined") {
			twdbAllianceJoinDateHooksInstalled = false
		}
		try {
			delete AllianceWindow._twdb_alliance_join_date_Overviewinit
			delete AllianceWindow._twdb_alliance_join_date_OverviewUpdateTable
			delete AllianceWindow._twdb_alliance_join_date_OverviewinitCont
		} catch (_eDel) {
			AllianceWindow._twdb_alliance_join_date_Overviewinit = null
			AllianceWindow._twdb_alliance_join_date_OverviewUpdateTable = null
			AllianceWindow._twdb_alliance_join_date_OverviewinitCont = null
		}
		if (
			typeof Settings !== "undefined" &&
			Settings.get("alliance_join_date", true) &&
			typeof snippetsAllianceJoinDate === "function"
		) {
			snippetsAllianceJoinDate()
		}
		return peeled
	} catch (_e) {
		return false
	}
}

/* twdbMitigateTwirEnhanceAllianceWindow */
function twdbMitigateTwirEnhanceAllianceWindow() {
	if (!Settings.get("alliance_join_date", true)) {
		return
	}
	const attempt = function () {
		try {
			if (!window.TWIR || !TWIR.EnhanceAllianceWindow) {
				return false
			}
			const initFn = TWIR.EnhanceAllianceWindow.init
			if (typeof initFn !== "function") {
				return false
			}
			if (!twdbTwirEnhanceAllianceWindowInitBackup && !initFn.__twdbNooped) {
				twdbTwirEnhanceAllianceWindowInitBackup = initFn
			}
			if (!TWIR.EnhanceAllianceWindow.init.__twdbNooped) {
				TWIR.EnhanceAllianceWindow.init = function () {}
				TWIR.EnhanceAllianceWindow.init.__twdbNooped = true
			}
			twdbPeelTwirEnhanceAllianceWindow()
			return true
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwirEnhanceAllianceWindowRetryTimer !== null) {
			clearInterval(twdbTwirEnhanceAllianceWindowRetryTimer)
			twdbTwirEnhanceAllianceWindowRetryTimer = null
		}
		return
	}
	if (twdbTwirEnhanceAllianceWindowRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwirEnhanceAllianceWindowRetryTimer = setInterval(function () {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwirEnhanceAllianceWindowRetryTimer)
			twdbTwirEnhanceAllianceWindowRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwirEnhanceAllianceWindow */
function twdbRestoreTwirEnhanceAllianceWindow() {
	if (twdbTwirEnhanceAllianceWindowRetryTimer !== null) {
		clearInterval(twdbTwirEnhanceAllianceWindowRetryTimer)
		twdbTwirEnhanceAllianceWindowRetryTimer = null
	}
	try {
		if (
			window.TWIR &&
			TWIR.EnhanceAllianceWindow &&
			typeof twdbTwirEnhanceAllianceWindowInitBackup === "function"
		) {
			TWIR.EnhanceAllianceWindow.init = twdbTwirEnhanceAllianceWindowInitBackup
			delete TWIR.EnhanceAllianceWindow.init.__twdbNooped
			if (
				Array.isArray(TWIR.loaded) &&
				TWIR.loaded.indexOf("EnhanceAllianceWindow") >= 0
			) {
				try {
					twdbTwirEnhanceAllianceWindowInitBackup.call(TWIR.EnhanceAllianceWindow)
				} catch (_e2) {
					/* ignore */
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirEnhanceAllianceWindowInitBackup = null
}

/* twdbSyncTwirEnhanceAllianceWindow */
function twdbSyncTwirEnhanceAllianceWindow(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirEnhanceAllianceWindow()
	} else {
		twdbRestoreTwirEnhanceAllianceWindow()
	}
}

/* twdbTwirBestClothes4BuildInitBackup */
let twdbTwirBestClothes4BuildInitBackup = null

/* twdbTwirBestClothes4BuildRetryTimer */
let twdbTwirBestClothes4BuildRetryTimer = null

/** TWIR BestClothes4Build rewrites BuildWindow.init via toString/eval and stamps twir_bestWear. */
function twdbTwirBestClothesSrcLooksPatched(src) {
	if (!src || typeof src !== "string") {
		return false
	}
	return (
		src.indexOf("twir_bestWear") !== -1 ||
		src.indexOf("twir_bestwear") !== -1 ||
		src.indexOf("BuildWindow.twir_bestWear") !== -1
	)
}

/* twdbPeelTwirBestClothes4Build */
function twdbPeelTwirBestClothes4Build() {
	try {
		if (typeof BuildWindow === "undefined") {
			return false
		}
		let peeled = false
		const cur = BuildWindow.init
		let curSrc = ""
		try {
			curSrc = typeof cur === "function" ? Function.prototype.toString.call(cur) : ""
		} catch (_eSrc) {
			curSrc = ""
		}
		const backup =
			typeof BuildWindow.twir_init === "function" ? BuildWindow.twir_init : null
		if (backup && typeof cur === "function" && cur !== backup && twdbTwirBestClothesSrcLooksPatched(curSrc)) {
			BuildWindow.init = backup
			peeled = true
		}
		// Always noop — a still-patched BuildWindow.init may still call this.
		if (
			typeof BuildWindow.twir_bestWear !== "function" ||
			!BuildWindow.twir_bestWear.__twdbNooped
		) {
			BuildWindow.twir_bestWear = function () {}
			BuildWindow.twir_bestWear.__twdbNooped = true
			peeled = true
		}
		if (typeof $ !== "undefined") {
			const $nodes = $("div.twir_bestwear")
			if ($nodes.length) {
				$nodes.remove()
				peeled = true
			}
		}
		return peeled
	} catch (_e) {
		return false
	}
}

/* twdbMitigateTwirBestClothes4Build */
function twdbMitigateTwirBestClothes4Build() {
	if (!Settings.get("build_clothes", true)) {
		return
	}
	const attempt = function () {
		try {
			if (!window.TWIR || !TWIR.BestClothes4Build) {
				return false
			}
			const initFn = TWIR.BestClothes4Build.init
			if (typeof initFn !== "function") {
				return false
			}
			if (!twdbTwirBestClothes4BuildInitBackup && !initFn.__twdbNooped) {
				twdbTwirBestClothes4BuildInitBackup = initFn
			}
			if (!TWIR.BestClothes4Build.init.__twdbNooped) {
				TWIR.BestClothes4Build.init = function () {}
				TWIR.BestClothes4Build.init.__twdbNooped = true
			}
			twdbPeelTwirBestClothes4Build()
			return true
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwirBestClothes4BuildRetryTimer !== null) {
			clearInterval(twdbTwirBestClothes4BuildRetryTimer)
			twdbTwirBestClothes4BuildRetryTimer = null
		}
		return
	}
	if (twdbTwirBestClothes4BuildRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwirBestClothes4BuildRetryTimer = setInterval(function () {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwirBestClothes4BuildRetryTimer)
			twdbTwirBestClothes4BuildRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwirBestClothes4Build */
function twdbRestoreTwirBestClothes4Build() {
	if (twdbTwirBestClothes4BuildRetryTimer !== null) {
		clearInterval(twdbTwirBestClothes4BuildRetryTimer)
		twdbTwirBestClothes4BuildRetryTimer = null
	}
	try {
		if (
			window.TWIR &&
			TWIR.BestClothes4Build &&
			typeof twdbTwirBestClothes4BuildInitBackup === "function"
		) {
			TWIR.BestClothes4Build.init = twdbTwirBestClothes4BuildInitBackup
			delete TWIR.BestClothes4Build.init.__twdbNooped
			if (
				Array.isArray(TWIR.loaded) &&
				TWIR.loaded.indexOf("BestClothes4Build") >= 0
			) {
				try {
					twdbTwirBestClothes4BuildInitBackup.call(TWIR.BestClothes4Build)
				} catch (_e2) {
					/* ignore */
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirBestClothes4BuildInitBackup = null
}

/* twdbSyncTwirBestClothes4Build */
function twdbSyncTwirBestClothes4Build(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirBestClothes4Build()
	} else {
		twdbRestoreTwirBestClothes4Build()
	}
}

/* twdbTwirSortedPlayerTitlesInitBackup */
let twdbTwirSortedPlayerTitlesInitBackup = null

/* twdbTwirSortedPlayerTitlesRetryTimer */
let twdbTwirSortedPlayerTitlesRetryTimer = null

/** TWIR SortedPlayerTitles wraps `_initTitleBox` and sorts guiSelect.items. */
function twdbTwirSortedPlayerTitlesSrcLooksPatched(src) {
	if (!src || typeof src !== "string") {
		return false
	}
	return (
		src.indexOf("guiSelect.items.sort") !== -1 ||
		(src.indexOf("localeCompare") !== -1 && src.indexOf("guiSelect") !== -1)
	)
}

/* twdbPeelTwirSortedPlayerTitles */
function twdbPeelTwirSortedPlayerTitles() {
	try {
		if (
			typeof CharacterWindow === "undefined" ||
			!CharacterWindow.Overview ||
			typeof CharacterWindow.Overview._initTitleBox !== "function"
		) {
			return false
		}
		const backup =
			typeof CharacterWindow.Overview.twir_initTitleBox === "function"
				? CharacterWindow.Overview.twir_initTitleBox
				: null
		if (!backup) {
			return false
		}
		const cur = CharacterWindow.Overview._initTitleBox
		if (cur === backup) {
			return false
		}
		const fnSrc = function (fn) {
			try {
				return typeof fn === "function" ? Function.prototype.toString.call(fn) : ""
			} catch (_eSrc) {
				return ""
			}
		}
		const looksTwir = function (fn) {
			if (!fn || fn.__twdbSortedPlayerTitles) {
				return false
			}
			const src = fnSrc(fn)
			return (
				twdbTwirSortedPlayerTitlesSrcLooksPatched(src) ||
				src.indexOf("twir_initTitleBox") !== -1
			)
		}
		// Ours outermost, TWIR possibly under us → retarget our prev to TWIR's backup.
		if (cur && cur.__twdbSortedPlayerTitles) {
			const inner = CharacterWindow.Overview._twdb_sorted_player_titles_initTitleBox
			if (inner && inner !== backup && looksTwir(inner)) {
				CharacterWindow.Overview._twdb_sorted_player_titles_initTitleBox = backup
				return true
			}
			return false
		}
		if (!looksTwir(cur)) {
			return false
		}
		// TWIR outermost → restore backup; reinstall ours if backup is not already us.
		CharacterWindow.Overview._initTitleBox = backup
		if (backup.__twdbSortedPlayerTitles) {
			CharacterWindow.Overview.__twdb_sorted_player_titles = true
			return true
		}
		CharacterWindow.Overview.__twdb_sorted_player_titles = false
		try {
			delete CharacterWindow.Overview._twdb_sorted_player_titles_initTitleBox
		} catch (_eDel) {
			CharacterWindow.Overview._twdb_sorted_player_titles_initTitleBox = null
		}
		if (
			typeof Settings !== "undefined" &&
			Settings.get("sorted_player_titles", true) &&
			typeof snippetsSortedPlayerTitles === "function"
		) {
			snippetsSortedPlayerTitles()
		}
		return true
	} catch (_e) {
		return false
	}
}

/* twdbMitigateTwirSortedPlayerTitles */
function twdbMitigateTwirSortedPlayerTitles() {
	if (!Settings.get("sorted_player_titles", true)) {
		return
	}
	const attempt = function () {
		try {
			if (!window.TWIR || !TWIR.SortedPlayerTitles) {
				return false
			}
			const initFn = TWIR.SortedPlayerTitles.init
			if (typeof initFn !== "function") {
				return false
			}
			if (!twdbTwirSortedPlayerTitlesInitBackup && !initFn.__twdbNooped) {
				twdbTwirSortedPlayerTitlesInitBackup = initFn
			}
			if (!TWIR.SortedPlayerTitles.init.__twdbNooped) {
				TWIR.SortedPlayerTitles.init = function () {}
				TWIR.SortedPlayerTitles.init.__twdbNooped = true
			}
			twdbPeelTwirSortedPlayerTitles()
			return true
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwirSortedPlayerTitlesRetryTimer !== null) {
			clearInterval(twdbTwirSortedPlayerTitlesRetryTimer)
			twdbTwirSortedPlayerTitlesRetryTimer = null
		}
		return
	}
	if (twdbTwirSortedPlayerTitlesRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwirSortedPlayerTitlesRetryTimer = setInterval(function () {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwirSortedPlayerTitlesRetryTimer)
			twdbTwirSortedPlayerTitlesRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwirSortedPlayerTitles */
function twdbRestoreTwirSortedPlayerTitles() {
	if (twdbTwirSortedPlayerTitlesRetryTimer !== null) {
		clearInterval(twdbTwirSortedPlayerTitlesRetryTimer)
		twdbTwirSortedPlayerTitlesRetryTimer = null
	}
	try {
		if (
			window.TWIR &&
			TWIR.SortedPlayerTitles &&
			typeof twdbTwirSortedPlayerTitlesInitBackup === "function"
		) {
			TWIR.SortedPlayerTitles.init = twdbTwirSortedPlayerTitlesInitBackup
			delete TWIR.SortedPlayerTitles.init.__twdbNooped
			if (
				Array.isArray(TWIR.loaded) &&
				TWIR.loaded.indexOf("SortedPlayerTitles") >= 0
			) {
				try {
					twdbTwirSortedPlayerTitlesInitBackup.call(TWIR.SortedPlayerTitles)
				} catch (_e2) {
					/* ignore */
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirSortedPlayerTitlesInitBackup = null
}

/* twdbSyncTwirSortedPlayerTitles */
function twdbSyncTwirSortedPlayerTitles(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirSortedPlayerTitles()
	} else {
		twdbRestoreTwirSortedPlayerTitles()
	}
}

/* twdbTwirFixQuestRewardsInitBackup */
let twdbTwirFixQuestRewardsInitBackup = null

/* twdbTwirFixQuestRewardsRetryTimer */
let twdbTwirFixQuestRewardsRetryTimer = null

/* twdbTwirAddCssFixQuestRewardsBackup */
let twdbTwirAddCssFixQuestRewardsBackup = null

/** TWIR FixQuestRewards is CSS-only into shared `#twir_css` (no Features toggle). */
function twdbIsTwirFixQuestRewardsCss(css) {
	if (!css || typeof css !== "string") {
		return false
	}
	const n = css.replace(/\s+/g, " ")
	return (
		n.indexOf(".rewardbox_content") !== -1 &&
		n.indexOf(".rewardOption") !== -1 &&
		n.indexOf("float: none") !== -1 &&
		n.indexOf("questRequirementHelp") !== -1
	)
}

/* twdbStripTwirFixQuestRewardsCss */
function twdbStripTwirFixQuestRewardsCss() {
	try {
		const el = document.getElementById("twir_css")
		if (!el) {
			return false
		}
		const full = el.textContent || ""
		if (!twdbIsTwirFixQuestRewardsCss(full)) {
			return false
		}
		const re =
			/\.rewardbox_content\s*\{\s*display:\s*table\s*!important\s*;?\s*\}[\s\S]*?\.questRequirementHelp\s*>\s*a\s*\{\s*margin-left:\s*5px\s*!important\s*;?\s*\}/i
		if (!re.test(full)) {
			return false
		}
		el.textContent = full.replace(re, "")
		return true
	} catch (_e) {
		return false
	}
}

/* twdbEnsureTwirAddCssFixQuestRewardsGate */
function twdbEnsureTwirAddCssFixQuestRewardsGate() {
	try {
		if (!window.TWIR || !TWIR.Util || typeof TWIR.Util.addCss !== "function") {
			return false
		}
		if (TWIR.Util.addCss.__twdbFixQuestRewardsGate) {
			return true
		}
		const orig = TWIR.Util.addCss
		if (!twdbTwirAddCssFixQuestRewardsBackup) {
			twdbTwirAddCssFixQuestRewardsBackup = orig
		}
		TWIR.Util.addCss = function (css, suffix) {
			if (
				typeof Settings !== "undefined" &&
				Settings.get("quest_reward_options_grid", true) &&
				twdbIsTwirFixQuestRewardsCss(css)
			) {
				return
			}
			return orig.apply(this, arguments)
		}
		TWIR.Util.addCss.__twdbFixQuestRewardsGate = true
		return true
	} catch (_e) {
		return false
	}
}

/* twdbMitigateTwirFixQuestRewards */
function twdbMitigateTwirFixQuestRewards() {
	if (!Settings.get("quest_reward_options_grid", true)) {
		return
	}
	const attempt = function () {
		try {
			if (!window.TWIR || !TWIR.FixQuestRewards) {
				return false
			}
			twdbEnsureTwirAddCssFixQuestRewardsGate()
			const initFn = TWIR.FixQuestRewards.init
			if (typeof initFn !== "function") {
				return false
			}
			if (!twdbTwirFixQuestRewardsInitBackup && !initFn.__twdbNooped) {
				twdbTwirFixQuestRewardsInitBackup = initFn
			}
			if (!TWIR.FixQuestRewards.init.__twdbNooped) {
				TWIR.FixQuestRewards.init = function () {}
				TWIR.FixQuestRewards.init.__twdbNooped = true
			}
			twdbStripTwirFixQuestRewardsCss()
			return true
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwirFixQuestRewardsRetryTimer !== null) {
			clearInterval(twdbTwirFixQuestRewardsRetryTimer)
			twdbTwirFixQuestRewardsRetryTimer = null
		}
		return
	}
	if (twdbTwirFixQuestRewardsRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwirFixQuestRewardsRetryTimer = setInterval(function () {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwirFixQuestRewardsRetryTimer)
			twdbTwirFixQuestRewardsRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwirFixQuestRewards */
function twdbRestoreTwirFixQuestRewards() {
	if (twdbTwirFixQuestRewardsRetryTimer !== null) {
		clearInterval(twdbTwirFixQuestRewardsRetryTimer)
		twdbTwirFixQuestRewardsRetryTimer = null
	}
	try {
		if (
			window.TWIR &&
			TWIR.Util &&
			typeof twdbTwirAddCssFixQuestRewardsBackup === "function" &&
			TWIR.Util.addCss &&
			TWIR.Util.addCss.__twdbFixQuestRewardsGate
		) {
			TWIR.Util.addCss = twdbTwirAddCssFixQuestRewardsBackup
		}
	} catch (_eCss) {
		/* ignore */
	}
	twdbTwirAddCssFixQuestRewardsBackup = null
	try {
		if (
			window.TWIR &&
			TWIR.FixQuestRewards &&
			typeof twdbTwirFixQuestRewardsInitBackup === "function"
		) {
			TWIR.FixQuestRewards.init = twdbTwirFixQuestRewardsInitBackup
			delete TWIR.FixQuestRewards.init.__twdbNooped
			if (
				Array.isArray(TWIR.loaded) &&
				TWIR.loaded.indexOf("FixQuestRewards") >= 0
			) {
				try {
					twdbTwirFixQuestRewardsInitBackup.call(TWIR.FixQuestRewards)
				} catch (_e2) {
					/* ignore */
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwirFixQuestRewardsInitBackup = null
}

/* twdbSyncTwirFixQuestRewards */
function twdbSyncTwirFixQuestRewards(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirFixQuestRewards()
	} else {
		twdbRestoreTwirFixQuestRewards()
	}
}

/* ---- slice:essentials ---- */
/**
 * Compat pack slice: essentials
 * Authorable (C+A). Assembled into packs/features.js — do not edit features.js.
 */

/* twdbEssentialsMitigationGetFeatureWrapped */
let twdbEssentialsMitigationGetFeatureWrapped = false

/* twdbEssentialsMitigationUpdateFeatWrapped */
let twdbEssentialsMitigationUpdateFeatWrapped = false

/* twdbReadTwltBool */
function twdbReadTwltBool(key, defaultValue) {
	try {
		const raw = localStorage.getItem("TWLT")
		if (raw && raw.indexOf("{") === 0) {
			const data = JSON.parse(raw)
			if (typeof data[key] === "boolean") {
				return data[key]
			}
		}
	} catch (_e) {
		/* ignore */
	}
	try {
		const twx = window.TWX
		if (twx && twx.Data && typeof twx.Data[key] === "boolean") {
			return twx.Data[key]
		}
		if (twx && twx.Features && typeof twx.Features[key] === "boolean") {
			return twx.Features[key]
		}
	} catch (_e) {
		/* ignore */
	}
	return defaultValue
}

/* twdbEnsureEssentialsMitigationGetFeatureWrap */
function twdbEnsureEssentialsMitigationGetFeatureWrap() {
	const twx = window.TWX
	if (!twx || !twx.Skript || typeof twx.Skript.getFeature !== "function") {
		return
	}
	if (twdbEssentialsMitigationGetFeatureWrapped) {
		return
	}
	const origGetFeature = twx.Skript.getFeature
	twx.Skript.getFeature = function (name) {
		if (typeof twdbEssentialsTwltKeyBlocked === "function" && twdbEssentialsTwltKeyBlocked(name)) {
			return false
		}
		return origGetFeature.apply(this, arguments)
	}
	twdbEssentialsMitigationGetFeatureWrapped = true
}

/* twdbEssentialsApplyUpdateFeatMitigation */
function twdbEssentialsApplyUpdateFeatMitigation(twx) {
	if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
		return
	}
	twdbForceEssentialsGatedDataOff()
	if (twdbItemTooltipEnhancementActive()) {
		const loaded = twx.loaded
		if (Array.isArray(loaded) && loaded.includes("ShortPopups")) {
			loaded.splice(loaded.indexOf("ShortPopups"), 1)
		}
		if (typeof twdbUnwrapExternalItemPopupLayers === "function") {
			twdbUnwrapExternalItemPopupLayers()
		}
	}
	if (Settings.get("map_job_owned_count", true)) {
		const loaded = twx.loaded
		if (Array.isArray(loaded) && loaded.includes("JobProducts")) {
			loaded.splice(loaded.indexOf("JobProducts"), 1)
		}
		if (typeof twdbReassertMapJobPopupOwnedCountHook === "function") {
			twdbReassertMapJobPopupOwnedCountHook()
		}
	}
	if (typeof twdbEssentialsApplyPortedFeaturesMitigation === "function") {
		twdbEssentialsApplyPortedFeaturesMitigation(twx)
	}
	if (Settings.get("improved_market", false)) {
		const loaded = twx.loaded
		if (Array.isArray(loaded) && loaded.includes("MarketRights")) {
			loaded.splice(loaded.indexOf("MarketRights"), 1)
		}
		if (typeof twdbNeutralizeEssentialsMarketRights === "function") {
			twdbNeutralizeEssentialsMarketRights()
		}
	}
	if (Settings.get("auto_deposit", false)) {
		const loaded = twx.loaded
		if (Array.isArray(loaded) && loaded.includes("MarketMessage")) {
			loaded.splice(loaded.indexOf("MarketMessage"), 1)
		}
		if (typeof twdbNeutralizeEssentialsMarketMessage === "function") {
			twdbNeutralizeEssentialsMarketMessage()
		}
	}
}

/* twdbEnsureEssentialsMitigationUpdateFeatWrap */
function twdbEnsureEssentialsMitigationUpdateFeatWrap() {
	const twx = window.TWX
	if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
		return
	}
	if (twdbEssentialsMitigationUpdateFeatWrapped) {
		return
	}
	const origUpdateFeat = twx.Skript.updateFeat
	twx.Skript.updateFeat = function () {
		const result = origUpdateFeat.apply(this, arguments)
		try {
			twdbEssentialsApplyUpdateFeatMitigation(twx)
		} catch (_e) {
			/* ignore */
		}
		return result
	}
	twdbEssentialsMitigationUpdateFeatWrapped = true
}

/* twdbEssentialsReinitFeature */
function twdbEssentialsReinitFeature() {
	const twx = window.TWX
	if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
		return
	}
	try {
		twx.Skript.updateFeat()
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEssentialsEquipManagerPlusRetryTimer */
let twdbEssentialsEquipManagerPlusRetryTimer = null

/* twdbEssentialsEquipManagerPlusPrefCaptured */
let twdbEssentialsEquipManagerPlusPrefCaptured = false

/* twdbEssentialsEquipManagerPlusUserPref */
let twdbEssentialsEquipManagerPlusUserPref = true

/* twdbPeelEssentialsTwxHook */
function twdbPeelEssentialsTwxHook(obj, methodName, ourBackupKey, oursMarkers) {
	if (!obj || typeof obj[`${methodName}_twx`] !== "function") {
		return false
	}
	const twxKey = `${methodName}_twx`
	try {
		const currentSrc =
			typeof obj[methodName] === "function" ? Function.prototype.toString.call(obj[methodName]) : ""
		let oursOnTop = false
		if (ourBackupKey && typeof obj[ourBackupKey] === "function" && Array.isArray(oursMarkers)) {
			for (let i = 0; i < oursMarkers.length; i++) {
				if (oursMarkers[i] && currentSrc.indexOf(oursMarkers[i]) >= 0) {
					oursOnTop = true
					break
				}
			}
		}
		if (oursOnTop) {
			obj[ourBackupKey] = obj[twxKey]
		} else {
			obj[methodName] = obj[twxKey]
		}
		delete obj[twxKey]
		return true
	} catch (_e) {
		return false
	}
}

/* twdbEnsureEssentialsFeatureInitGuard */
function twdbEnsureEssentialsFeatureInitGuard(featureKey, isBlockedFn) {
	const twx = window.TWX
	const feat = twx?.[featureKey]
	if (!feat || typeof feat.init !== "function") {
		return false
	}
	if (feat.init.__twdbEssentialsGuard) {
		return true
	}
	const origInit = feat.init.__twdbOrigInit || feat.init
	const guarded = function () {
		if (typeof isBlockedFn === "function" && isBlockedFn()) {
			return
		}
		return origInit.apply(this, arguments)
	}
	guarded.__twdbEssentialsGuard = true
	guarded.__twdbOrigInit = origInit
	feat.init = guarded
	return true
}

/* twdbNeutralizeEssentialsEquipManagerPlusHooks */
function twdbNeutralizeEssentialsEquipManagerPlusHooks() {
	if (typeof EquipManager === "undefined") {
		return
	}
	try {
		const ours = !!EquipManager.__twdbEquipManagerPlus
		const showSrc =
			typeof EquipManager.showPopup === "function"
				? Function.prototype.toString.call(EquipManager.showPopup)
				: ""
		const listSrc =
			typeof EquipManager.buildEquipList === "function"
				? Function.prototype.toString.call(EquipManager.buildEquipList)
				: ""
		const essentialsShowOnTop = showSrc.indexOf("equip_used") >= 0
		const essentialsListOnTop =
			listSrc.indexOf("buildEquipList_twx") >= 0 && listSrc.indexOf("__twdbEquipManager") < 0

		if (ours) {
			if (essentialsShowOnTop && typeof EquipManager.__twdbEquipManagerShowPopup === "function") {
				EquipManager.showPopup =
					typeof twdbEquipManagerShowPopupGuarded === "function"
						? twdbEquipManagerShowPopupGuarded
						: function () {
								EquipManager.__twdbEquipManagerShowPopup.apply(this, arguments)
								if (typeof twdbScheduleEquipManagerEnhance === "function") {
									twdbScheduleEquipManagerEnhance()
								}
							}
			} else if (essentialsShowOnTop && typeof EquipManager.showPopup_twx === "function") {
				EquipManager.showPopup = EquipManager.showPopup_twx
			}
			if (essentialsListOnTop && typeof EquipManager.__twdbEquipManagerBuildEquipList === "function") {
				EquipManager.buildEquipList = EquipManager.__twdbEquipManagerBuildEquipList
			} else if (essentialsListOnTop && typeof EquipManager.buildEquipList_twx === "function") {
				EquipManager.buildEquipList = EquipManager.buildEquipList_twx
			}
			if (typeof EquipManager.showPopup_twx === "function") {
				const twxShowSrc = Function.prototype.toString.call(EquipManager.showPopup_twx)
				if (twxShowSrc.indexOf("equip_used") >= 0 || EquipManager.showPopup_twx === EquipManager.showPopup) {
					delete EquipManager.showPopup_twx
				}
			}
			if (typeof EquipManager.buildEquipList_twx === "function") {
				const twxListSrc = Function.prototype.toString.call(EquipManager.buildEquipList_twx)
				if (
					(twxListSrc.indexOf("renameEquip") >= 0 && twxListSrc.indexOf("__twdb") < 0) ||
					EquipManager.buildEquipList_twx === EquipManager.buildEquipList
				) {
					delete EquipManager.buildEquipList_twx
				}
			}
			return
		}

		if (typeof EquipManager.showPopup_twx === "function") {
			EquipManager.showPopup = EquipManager.showPopup_twx
			delete EquipManager.showPopup_twx
		}
		if (typeof EquipManager.buildEquipList_twx === "function") {
			EquipManager.buildEquipList = EquipManager.buildEquipList_twx
			delete EquipManager.buildEquipList_twx
		}
		delete EquipManager.renameEquip
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateEssentialsEquipManagerPlus */
function twdbMitigateEssentialsEquipManagerPlus() {
	if (!Settings.get("equip_manager_plus", true)) {
		return
	}
	const attempt = () => {
		const twx = window.TWX
		if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
			return false
		}
		try {
			twdbEnsureEssentialsMitigationGetFeatureWrap()
			twdbEnsureEssentialsMitigationUpdateFeatWrap()
			twdbEnsureEssentialsFeatureGuards()
			if (typeof twx.Data !== "object" || twx.Data === null) {
				twx.Data = {}
			}
			if (!twdbEssentialsEquipManagerPlusPrefCaptured) {
				twdbEssentialsEquipManagerPlusUserPref = twdbReadTwltBool("EquipManagerPlus", true)
				twdbEssentialsEquipManagerPlusPrefCaptured = true
			}
			twx.Data.EquipManagerPlus = false
			twdbEnsureEssentialsFeatureInitGuard("EquipManagerPlus", () => Settings.get("equip_manager_plus", true))
			twdbNeutralizeEssentialsEquipManagerPlusHooks()
			const loaded = twx.loaded
			if (Array.isArray(loaded) && loaded.includes("EquipManagerPlus")) {
				const i = loaded.indexOf("EquipManagerPlus")
				if (i !== -1) {
					loaded.splice(i, 1)
				}
			}
			twdbForceEssentialsGatedCheckboxesOff()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbEssentialsEquipManagerPlusRetryTimer !== null) {
			clearInterval(twdbEssentialsEquipManagerPlusRetryTimer)
			twdbEssentialsEquipManagerPlusRetryTimer = null
		}
		return
	}
	if (twdbEssentialsEquipManagerPlusRetryTimer !== null) {
		return
	}
	let n = 0
	twdbEssentialsEquipManagerPlusRetryTimer = setInterval(() => {
		n++
		if (attempt() || n >= 40) {
			clearInterval(twdbEssentialsEquipManagerPlusRetryTimer)
			twdbEssentialsEquipManagerPlusRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreEssentialsEquipManagerPlus */
function twdbRestoreEssentialsEquipManagerPlus() {
	try {
		const twx = window.TWX
		if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
			twdbEssentialsEquipManagerPlusPrefCaptured = false
			return
		}
		if (twdbEssentialsEquipManagerPlusPrefCaptured) {
			twx.Data.EquipManagerPlus = twdbEssentialsEquipManagerPlusUserPref
			if (twdbEssentialsEquipManagerPlusUserPref) {
				twdbEssentialsReinitFeature()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbEssentialsEquipManagerPlusPrefCaptured = false
}

/* twdbSyncEssentialsEquipManagerPlus */
function twdbSyncEssentialsEquipManagerPlus(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateEssentialsEquipManagerPlus()
	} else {
		twdbRestoreEssentialsEquipManagerPlus()
	}
}

/* twdbRegisterExternalMitigation(equip_manager_plus) */
twdbRegisterExternalMitigation("equip_manager_plus", twdbMitigateEssentialsEquipManagerPlus)

/* twdbEssentialsJobProductsRetryTimer */
let twdbEssentialsJobProductsRetryTimer = null

/* twdbEssentialsJobProductsPrefCaptured */
let twdbEssentialsJobProductsPrefCaptured = false

/* twdbEssentialsJobProductsUserPref */
let twdbEssentialsJobProductsUserPref = true

/* twdbMitigateEssentialsJobProducts */
function twdbMitigateEssentialsJobProducts() {
	if (!Settings.get("map_job_owned_count", true)) {
		return
	}
	const attempt = () => {
		const twx = window.TWX
		if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
			return false
		}
		try {
			twdbEnsureEssentialsMitigationGetFeatureWrap()
			twdbEnsureEssentialsMitigationUpdateFeatWrap()
			twdbEnsureEssentialsFeatureGuards()
			if (typeof twx.Data !== "object" || twx.Data === null) {
				twx.Data = {}
			}
			if (!twdbEssentialsJobProductsPrefCaptured) {
				twdbEssentialsJobProductsUserPref = twdbReadTwltBool("JobProducts", true)
				twdbEssentialsJobProductsPrefCaptured = true
			}
			twx.Data.JobProducts = false
			twdbEnsureEssentialsFeatureInitGuard("JobProducts", () => Settings.get("map_job_owned_count", true))
			const loaded = twx.loaded
			const handler = window.GameMap?.PopupHandler
			if (Array.isArray(loaded) && loaded.includes("JobProducts")) {
				const index = loaded.indexOf("JobProducts")
				if (index !== -1) {
					loaded.splice(index, 1)
				}
			}
			if (handler && typeof twdbReassertMapJobPopupOwnedCountHook === "function") {
				twdbReassertMapJobPopupOwnedCountHook()
			}
			twdbForceEssentialsGatedCheckboxesOff()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbEssentialsJobProductsRetryTimer !== null) {
			clearInterval(twdbEssentialsJobProductsRetryTimer)
			twdbEssentialsJobProductsRetryTimer = null
		}
		return
	}
	if (twdbEssentialsJobProductsRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbEssentialsJobProductsRetryTimer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbEssentialsJobProductsRetryTimer)
			twdbEssentialsJobProductsRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreEssentialsJobProducts */
function twdbRestoreEssentialsJobProducts() {
	try {
		const twx = window.TWX
		if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
			twdbEssentialsJobProductsPrefCaptured = false
			return
		}
		if (twdbEssentialsJobProductsPrefCaptured) {
			twx.Data.JobProducts = twdbEssentialsJobProductsUserPref
			if (twdbEssentialsJobProductsUserPref) {
				twdbEssentialsReinitFeature()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbEssentialsJobProductsPrefCaptured = false
}

/* twdbSyncEssentialsJobProducts */
function twdbSyncEssentialsJobProducts(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateEssentialsJobProducts()
	} else {
		twdbRestoreEssentialsJobProducts()
	}
}

/* twdbEssentialsMarketRightsRetryTimer */
let twdbEssentialsMarketRightsRetryTimer = null

/* twdbEssentialsMarketRightsPrefCaptured */
let twdbEssentialsMarketRightsPrefCaptured = false

/* twdbEssentialsMarketRightsUserPref */
let twdbEssentialsMarketRightsUserPref = true

/* twdbNeutralizeEssentialsMarketRights */
function twdbNeutralizeEssentialsMarketRights() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	const sell = root.MarketWindow?.Sell
	const buy = root.MarketWindow?.Buy
	twdbPeelEssentialsTwxHook(sell, "updateTable", "updateTable_backup", [
		"twdbApplyImprovedMarketRights",
		"getRights",
		"twdb_improved_market_rights",
	])
	twdbPeelEssentialsTwxHook(buy, "updateTable", "updateTable_backup", [
		"twdbApplyImprovedMarketRights",
		"reworkMarketReport",
		"twdb_improved_market_rights",
	])
}

/* twdbMitigateEssentialsMarketRights */
function twdbMitigateEssentialsMarketRights() {
	if (!Settings.get("improved_market", false)) {
		return
	}
	const attempt = () => {
		const twx = window.TWX
		if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
			return false
		}
		try {
			twdbEnsureEssentialsFeatureGuards()
			twdbEnsureEssentialsMitigationGetFeatureWrap()
			twdbEnsureEssentialsMitigationUpdateFeatWrap()
			if (typeof twx.Data !== "object" || twx.Data === null) {
				twx.Data = {}
			}
			if (!twdbEssentialsMarketRightsPrefCaptured) {
				twdbEssentialsMarketRightsUserPref = twdbReadTwltBool("MarketRights", true)
				twdbEssentialsMarketRightsPrefCaptured = true
			}
			twx.Data.MarketRights = false
			twdbEnsureEssentialsFeatureInitGuard("MarketRights", () => Settings.get("improved_market", false))
			const loaded = twx.loaded
			if (Array.isArray(loaded) && loaded.includes("MarketRights")) {
				loaded.splice(loaded.indexOf("MarketRights"), 1)
			}
			twdbNeutralizeEssentialsMarketRights()
			twdbForceEssentialsGatedCheckboxesOff()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbEssentialsMarketRightsRetryTimer !== null) {
			clearInterval(twdbEssentialsMarketRightsRetryTimer)
			twdbEssentialsMarketRightsRetryTimer = null
		}
		return
	}
	if (twdbEssentialsMarketRightsRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbEssentialsMarketRightsRetryTimer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbEssentialsMarketRightsRetryTimer)
			twdbEssentialsMarketRightsRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreEssentialsMarketRights */
function twdbRestoreEssentialsMarketRights() {
	try {
		const twx = window.TWX
		if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
			twdbEssentialsMarketRightsPrefCaptured = false
			return
		}
		if (twdbEssentialsMarketRightsPrefCaptured) {
			twx.Data.MarketRights = twdbEssentialsMarketRightsUserPref
			if (twdbEssentialsMarketRightsUserPref) {
				twdbEssentialsReinitFeature()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbEssentialsMarketRightsPrefCaptured = false
}

/* twdbSyncEssentialsMarketRights */
function twdbSyncEssentialsMarketRights(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateEssentialsMarketRights()
	} else {
		twdbRestoreEssentialsMarketRights()
	}
}

/* twdbRegisterExternalMitigation(improved_market) */
twdbRegisterExternalMitigation("improved_market", twdbMitigateEssentialsMarketRights)

/* twdbEssentialsMarketMessageRetryTimer */
let twdbEssentialsMarketMessageRetryTimer = null

/* twdbEssentialsMarketMessagePrefCaptured */
let twdbEssentialsMarketMessagePrefCaptured = false

/* twdbEssentialsMarketMessageUserPref */
let twdbEssentialsMarketMessageUserPref = true

/* twdbEssentialsMarketMessageListenWrapped */
let twdbEssentialsMarketMessageListenWrapped = false

/* twdbIsEssentialsMarketMessagePositionCallback */
function twdbIsEssentialsMarketMessagePositionCallback(callback) {
	if (typeof callback !== "function") {
		return false
	}
	try {
		const src = Function.prototype.toString.call(callback)
		return (
			src.indexOf("market_town_id") >= 0 &&
			(src.indexOf("fetch_offers") >= 0 || src.indexOf("get_aucts") >= 0 || src.indexOf("fetch_town") >= 0)
		)
	} catch (_e) {
		return false
	}
}

/* twdbEnsureEssentialsMarketMessageListenWrap */
function twdbEnsureEssentialsMarketMessageListenWrap() {
	if (twdbEssentialsMarketMessageListenWrapped) {
		return true
	}
	if (typeof EventHandler === "undefined" || typeof EventHandler.listen !== "function") {
		return false
	}
	if (EventHandler.listen.__twdbMarketMessageGate) {
		twdbEssentialsMarketMessageListenWrapped = true
		return true
	}
	try {
		const origListen = EventHandler.listen
		EventHandler.listen = function (signal, callback, context, opts) {
			const isPos =
				signal === "position_change" ||
				(Array.isArray(signal) && signal.indexOf("position_change") >= 0)
			if (isPos && twdbIsEssentialsMarketMessagePositionCallback(callback)) {
				const gated = function () {
					if (Settings.get("auto_deposit", false)) {
						return
					}
					return callback.apply(this, arguments)
				}
				gated.__twdbEssentialsMarketMessageOrig = callback
				return origListen.call(this, signal, gated, context, opts)
			}
			return origListen.apply(this, arguments)
		}
		EventHandler.listen.__twdbMarketMessageGate = true
		EventHandler.listen.__twdbOrigListen = origListen
		twdbEssentialsMarketMessageListenWrapped = true
	} catch (_e) {
		return false
	}
	return true
}

/* twdbNeutralizeEssentialsMarketMessage */
function twdbNeutralizeEssentialsMarketMessage() {
	twdbEnsureEssentialsMarketMessageListenWrap()
	try {
		const twx = window.TWX
		if (twx && typeof twx.Data === "object" && twx.Data !== null) {
			twx.Data.MarketMessage = false
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateEssentialsMarketMessage */
function twdbMitigateEssentialsMarketMessage() {
	if (!Settings.get("auto_deposit", false)) {
		return
	}
	const attempt = () => {
		const twx = window.TWX
		if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
			twdbEnsureEssentialsMarketMessageListenWrap()
			return !!(typeof EventHandler !== "undefined" && EventHandler.listen?.__twdbMarketMessageGate)
		}
		try {
			twdbEnsureEssentialsFeatureGuards()
			twdbEnsureEssentialsMitigationGetFeatureWrap()
			twdbEnsureEssentialsMitigationUpdateFeatWrap()
			twdbEnsureEssentialsMarketMessageListenWrap()
			if (typeof twx.Data !== "object" || twx.Data === null) {
				twx.Data = {}
			}
			if (!twdbEssentialsMarketMessagePrefCaptured) {
				twdbEssentialsMarketMessageUserPref = twdbReadTwltBool("MarketMessage", true)
				twdbEssentialsMarketMessagePrefCaptured = true
			}
			twx.Data.MarketMessage = false
			twdbEnsureEssentialsFeatureInitGuard("MarketMessage", () => Settings.get("auto_deposit", false))
			const loaded = twx.loaded
			if (Array.isArray(loaded) && loaded.includes("MarketMessage")) {
				loaded.splice(loaded.indexOf("MarketMessage"), 1)
			}
			twdbNeutralizeEssentialsMarketMessage()
			twdbForceEssentialsGatedCheckboxesOff()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbEssentialsMarketMessageRetryTimer !== null) {
			clearInterval(twdbEssentialsMarketMessageRetryTimer)
			twdbEssentialsMarketMessageRetryTimer = null
		}
		return
	}
	if (twdbEssentialsMarketMessageRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbEssentialsMarketMessageRetryTimer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbEssentialsMarketMessageRetryTimer)
			twdbEssentialsMarketMessageRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreEssentialsMarketMessage */
function twdbRestoreEssentialsMarketMessage() {
	try {
		const twx = window.TWX
		if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
			twdbEssentialsMarketMessagePrefCaptured = false
			return
		}
		if (twdbEssentialsMarketMessagePrefCaptured) {
			twx.Data.MarketMessage = twdbEssentialsMarketMessageUserPref
			if (twdbEssentialsMarketMessageUserPref) {
				twdbEssentialsReinitFeature()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbEssentialsMarketMessagePrefCaptured = false
}

/* twdbSyncEssentialsMarketMessage */
function twdbSyncEssentialsMarketMessage(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateEssentialsMarketMessage()
	} else {
		twdbRestoreEssentialsMarketMessage()
	}
}

/* twdbEssentialsGateUserPrefs */
const twdbEssentialsGateUserPrefs = Object.create(null)

/* TWDB_ESSENTIALS_TWLT_GATES */
const TWDB_ESSENTIALS_TWLT_GATES = [
	{ twltKey: "ShortPopups", settingId: "item_tooltip_v3", defaultOn: true },
	{ twltKey: "JobProducts", settingId: "map_job_owned_count", defaultOn: true },
	{ twltKey: "EquipManagerPlus", settingId: "equip_manager_plus", defaultOn: true },
	{ twltKey: "AchievHide", settingId: "hide_completed_achievements", defaultOn: true },
	{ twltKey: "CityTravel", settingId: "city_travel_time", defaultOn: true },
	{ twltKey: "ChatProfessions", settingId: "chat_profession_icons", defaultOn: true },
	{ twltKey: "QuestBookSearch", settingId: "solved_quest_search", defaultOn: true },
	{ twltKey: "InstantQuest", settingId: "instant_quest", defaultOn: false },
	{ twltKey: "HideNotis", settingId: "work_notifications_clear", defaultOn: true },
	{ twltKey: "TraderSell", settingId: "trader_multi_sell", defaultOn: true },
	{ twltKey: "MarketRights", settingId: "improved_market", defaultOn: false },
	{ twltKey: "MarketMessage", settingId: "auto_deposit", defaultOn: false },
	{
		twltKey: "MoveJobs",
		settingId: "job_queue_bar_offset",
		defaultOn: true,
		alsoOn: [["userscripts_menubar", true]],
	},
]

/* twdbWarnEssentialsFeatureBlocked */
function twdbWarnEssentialsFeatureBlocked() {
	twdbCompatWarnDebounced(
		Language._("misc.essentials_feature_blocked")
	)
}

/* twdbEssentialsTwltGateBlocked */
function twdbEssentialsTwltGateBlocked(gate) {
	if (twdbCompatSettingOn(gate.settingId, gate.defaultOn)) {
		return true
	}
	if (Array.isArray(gate.alsoOn)) {
		for (let i = 0; i < gate.alsoOn.length; i++) {
			if (twdbCompatSettingOn(gate.alsoOn[i][0], gate.alsoOn[i][1])) {
				return true
			}
		}
	}
	return false
}

/* twdbEssentialsTwltKeyBlocked */
function twdbEssentialsTwltKeyBlocked(twltKey) {
	for (let i = 0; i < TWDB_ESSENTIALS_TWLT_GATES.length; i++) {
		const gate = TWDB_ESSENTIALS_TWLT_GATES[i]
		if (gate.twltKey === twltKey && twdbEssentialsTwltGateBlocked(gate)) {
			return true
		}
	}
	return false
}

/* twdbForceEssentialsGatedDataOff */
function twdbForceEssentialsGatedDataOff() {
	try {
		const twx = window.TWX
		if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
			return
		}
		for (let i = 0; i < TWDB_ESSENTIALS_TWLT_GATES.length; i++) {
			const gate = TWDB_ESSENTIALS_TWLT_GATES[i]
			if (twdbEssentialsTwltGateBlocked(gate)) {
				twx.Data[gate.twltKey] = false
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbSanitizeTwltJsonWrite */
function twdbSanitizeTwltJsonWrite(value) {
	try {
		const parsed = JSON.parse(value)
		if (!parsed || typeof parsed !== "object") {
			return value
		}
		let prev = {}
		try {
			const raw = localStorage.getItem("TWLT")
			if (raw && raw.indexOf("{") === 0) {
				prev = JSON.parse(raw) || {}
			}
		} catch (_e) {
			/* ignore */
		}
		let attempted = false
		for (let i = 0; i < TWDB_ESSENTIALS_TWLT_GATES.length; i++) {
			const gate = TWDB_ESSENTIALS_TWLT_GATES[i]
			const key = gate.twltKey
			if (!twdbEssentialsTwltGateBlocked(gate)) {
				if (typeof parsed[key] === "boolean") {
					twdbEssentialsGateUserPrefs[key] = parsed[key]
				}
				continue
			}
			if (parsed[key] === true) {
				attempted = true
				twdbEssentialsGateUserPrefs[key] = true
			} else if (typeof twdbEssentialsGateUserPrefs[key] !== "boolean") {
				if (typeof prev[key] === "boolean") {
					twdbEssentialsGateUserPrefs[key] = prev[key]
				} else if (typeof parsed[key] === "boolean") {
					twdbEssentialsGateUserPrefs[key] = parsed[key]
				}
			}
			if (typeof twdbEssentialsGateUserPrefs[key] === "boolean") {
				parsed[key] = twdbEssentialsGateUserPrefs[key]
			} else if (typeof prev[key] === "boolean") {
				parsed[key] = prev[key]
			}
		}
		if (attempted) {
			twdbWarnEssentialsFeatureBlocked()
		}
		window.setTimeout(function () {
			twdbForceEssentialsGatedDataOff()
			twdbForceEssentialsGatedCheckboxesOff()
			if (attempted && typeof twdbReassertEssentialsGateSideEffects === "function") {
				twdbReassertEssentialsGateSideEffects()
			}
		}, 0)
		return JSON.stringify(parsed)
	} catch (_e) {
		return value
	}
}

/* twdbAnyEssentialsTwltGateActive */
function twdbAnyEssentialsTwltGateActive() {
	for (let i = 0; i < TWDB_ESSENTIALS_TWLT_GATES.length; i++) {
		if (twdbEssentialsTwltGateBlocked(TWDB_ESSENTIALS_TWLT_GATES[i])) {
			return true
		}
	}
	return false
}

/* twdbForceEssentialsGatedCheckboxesOff */
function twdbForceEssentialsGatedCheckboxesOff() {
	try {
		const boxes = window.TWX?.GUI?.checkbox
		if (!boxes || typeof boxes !== "object") {
			return
		}
		for (const key in boxes) {
			if (!Object.prototype.hasOwnProperty.call(boxes, key)) {
				continue
			}
			if (!twdbEssentialsTwltKeyBlocked(key)) {
				continue
			}
			const box = boxes[key]
			if (!box || typeof box.setSelected !== "function") {
				continue
			}
			if (typeof box.isSelected === "function" && box.isSelected()) {
				box.setSelected(false, true)
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbHookEssentialsFeaturesUiCheckboxes */
function twdbHookEssentialsFeaturesUiCheckboxes() {
	try {
		const boxes = window.TWX?.GUI?.checkbox
		if (!boxes || typeof boxes !== "object") {
			return
		}
		for (const key in boxes) {
			if (!Object.prototype.hasOwnProperty.call(boxes, key)) {
				continue
			}
			const box = boxes[key]
			if (!box || !box.divMain) {
				continue
			}
			if (twdbEssentialsTwltKeyBlocked(key) && typeof box.setSelected === "function") {
				box.setSelected(false, true)
			}
			const $main = $(box.divMain)
			$main.off("click.twdbEssentialsFeatureGate").on("click.twdbEssentialsFeatureGate", function () {
				if (!twdbEssentialsTwltKeyBlocked(key)) {
					return
				}
				window.setTimeout(function () {
					try {
						if (typeof box.isSelected === "function" && box.isSelected()) {
							box.setSelected(false)
							twdbWarnEssentialsFeatureBlocked()
						}
					} catch (_e) {
						/* ignore */
					}
				}, 0)
			})
		}
	} catch (_e2) {
		/* ignore */
	}
}

/* twdbEssentialsOpenFeaturesWrapped */
let twdbEssentialsOpenFeaturesWrapped = false

/* twdbEssentialsFeatureGuardsRetryTimer */
let twdbEssentialsFeatureGuardsRetryTimer = null

/* twdbEnsureEssentialsOpenFeaturesWrap */
function twdbEnsureEssentialsOpenFeaturesWrap() {
	const twx = window.TWX
	if (!twx || !twx.GUI || typeof twx.GUI.openFeatures !== "function") {
		return false
	}
	if (twdbEssentialsOpenFeaturesWrapped || twx.GUI.openFeatures.__twdbEssentialsFeatureGate) {
		twdbEssentialsOpenFeaturesWrapped = true
		return true
	}
	try {
		const origOpen = twx.GUI.openFeatures
		twx.GUI.openFeatures = function () {
			const result = origOpen.apply(this, arguments)
			try {
				twdbHookEssentialsFeaturesUiCheckboxes()
			} catch (_e) {
				/* ignore */
			}
			return result
		}
		twx.GUI.openFeatures.__twdbEssentialsFeatureGate = true
		twdbEssentialsOpenFeaturesWrapped = true
	} catch (_e2) {
		return false
	}
	return true
}

/* twdbReassertEssentialsGateSideEffects */
function twdbReassertEssentialsGateSideEffects() {
	for (let i = 0; i < TWDB_ESSENTIALS_TWLT_GATES.length; i++) {
		const gate = TWDB_ESSENTIALS_TWLT_GATES[i]
		if (!twdbEssentialsTwltGateBlocked(gate)) {
			continue
		}
		try {
			twdbApplyExternalMitigation(gate.settingId)
		} catch (_e) {
			/* ignore */
		}
		if (Array.isArray(gate.alsoOn)) {
			for (let j = 0; j < gate.alsoOn.length; j++) {
				try {
					twdbApplyExternalMitigation(gate.alsoOn[j][0])
				} catch (_e2) {
					/* ignore */
				}
			}
		}
	}
}

/* twdbEnsureEssentialsFeatureGuards */
function twdbEnsureEssentialsFeatureGuards() {
	twdbEnsureExternalStorageGateWrap()
	if (typeof twdbEnsureEssentialsMitigationGetFeatureWrap === "function") {
		twdbEnsureEssentialsMitigationGetFeatureWrap()
	}
	if (typeof twdbEnsureEssentialsMitigationUpdateFeatWrap === "function") {
		twdbEnsureEssentialsMitigationUpdateFeatWrap()
	}
	if (typeof twdbEnsureEssentialsMarketMessageListenWrap === "function") {
		twdbEnsureEssentialsMarketMessageListenWrap()
	}
	twdbForceEssentialsGatedDataOff()
	twdbForceEssentialsGatedCheckboxesOff()
	const uiReady = twdbEnsureEssentialsOpenFeaturesWrap()
	// Prefer EventHandler flag — pack-local `let` is invisible to gates after eval.
	const listenReady = !!(
		(typeof EventHandler !== "undefined" &&
			EventHandler.listen &&
			EventHandler.listen.__twdbMarketMessageGate) ||
		(typeof twdbEssentialsMarketMessageListenWrapped === "boolean" &&
			twdbEssentialsMarketMessageListenWrapped)
	)
	if (uiReady && listenReady) {
		if (twdbEssentialsFeatureGuardsRetryTimer !== null) {
			clearInterval(twdbEssentialsFeatureGuardsRetryTimer)
			twdbEssentialsFeatureGuardsRetryTimer = null
		}
		return true
	}
	if (twdbEssentialsFeatureGuardsRetryTimer !== null) {
		return false
	}
	let attempts = 0
	twdbEssentialsFeatureGuardsRetryTimer = setInterval(function () {
		attempts++
		if (twdbEnsureEssentialsFeatureGuards() || attempts >= 40) {
			clearInterval(twdbEssentialsFeatureGuardsRetryTimer)
			twdbEssentialsFeatureGuardsRetryTimer = null
		}
	}, 250)
	return false
}

/* twdbSyncMapJobPopupExternals */
function twdbSyncMapJobPopupExternals(oursEnabled) {
	if (typeof twdbSyncEssentialsJobProducts === "function") {
		twdbSyncEssentialsJobProducts(oursEnabled)
	}
	twdbSyncTwirPopJobTooltip(oursEnabled)
	if (oursEnabled) {
		twdbMitigateMapJobPopupExternals()
	} else if (typeof twdbReassertMapJobPopupOwnedCountHook === "function") {
		try {
			twdbReassertMapJobPopupOwnedCountHook()
		} catch (_e) {
			/* ignore */
		}
	}
}

/* twdbMitigateMapJobPopupExternals */
function twdbMitigateMapJobPopupExternals() {
	if (typeof twdbMitigateEssentialsJobProducts === "function") {
		twdbMitigateEssentialsJobProducts()
	}
	twdbMitigateTwirPopJobTooltip()
}

/* twdbEssentialsShortPopupsRetryTimer */
let twdbEssentialsShortPopupsRetryTimer = null

/* twdbEssentialsShortPopupsPrefCaptured */
let twdbEssentialsShortPopupsPrefCaptured = false

/* twdbEssentialsShortPopupsUserPref */
let twdbEssentialsShortPopupsUserPref = true

/* twdbMitigateEssentialsShortPopups */
function twdbMitigateEssentialsShortPopups() {
	if (!twdbItemTooltipEnhancementActive()) {
		return
	}
	const attempt = () => {
		const twx = window.TWX
		if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
			return false
		}
		try {
			if (typeof twdbEnsureEssentialsMitigationGetFeatureWrap === "function") {
				twdbEnsureEssentialsMitigationGetFeatureWrap()
			}
			if (typeof twdbEnsureEssentialsMitigationUpdateFeatWrap === "function") {
				twdbEnsureEssentialsMitigationUpdateFeatWrap()
			}
			twdbEnsureEssentialsFeatureGuards()
			if (typeof twx.Data !== "object" || twx.Data === null) {
				twx.Data = {}
			}
			if (!twdbEssentialsShortPopupsPrefCaptured) {
				twdbEssentialsShortPopupsUserPref =
					typeof twdbReadTwltBool === "function"
						? twdbReadTwltBool("ShortPopups", true)
						: true
				twdbEssentialsShortPopupsPrefCaptured = true
			}
			if (typeof twdbEnsureEssentialsFeatureInitGuard === "function") {
				twdbEnsureEssentialsFeatureInitGuard("ShortPopups", () => twdbItemTooltipEnhancementActive())
			}
			if (typeof twdbEssentialsApplyUpdateFeatMitigation === "function") {
				twdbEssentialsApplyUpdateFeatMitigation(twx)
			}
			twdbForceEssentialsGatedCheckboxesOff()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbEssentialsShortPopupsRetryTimer !== null) {
			clearInterval(twdbEssentialsShortPopupsRetryTimer)
			twdbEssentialsShortPopupsRetryTimer = null
		}
		return
	}
	if (twdbEssentialsShortPopupsRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbEssentialsShortPopupsRetryTimer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbEssentialsShortPopupsRetryTimer)
			twdbEssentialsShortPopupsRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreEssentialsShortPopups */
function twdbRestoreEssentialsShortPopups() {
	try {
		const twx = window.TWX
		if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
			twdbEssentialsShortPopupsPrefCaptured = false
			return
		}
		if (twdbEssentialsShortPopupsPrefCaptured) {
			twx.Data.ShortPopups = twdbEssentialsShortPopupsUserPref
			if (twdbEssentialsShortPopupsUserPref && typeof twdbEssentialsReinitFeature === "function") {
				twdbEssentialsReinitFeature()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbEssentialsShortPopupsPrefCaptured = false
}

/* twdbSyncEssentialsShortPopups */
function twdbSyncEssentialsShortPopups(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateEssentialsShortPopups()
	} else {
		twdbRestoreEssentialsShortPopups()
	}
}

/* twdbEssentialsCalcTwdbRetryTimer */
let twdbEssentialsCalcTwdbRetryTimer = null

/* twdbMitigateEssentialsCalcTwdb */
function twdbMitigateEssentialsCalcTwdb() {
	if (!twdbItemTooltipEnhancementActive()) {
		return
	}
	const attempt = () => {
		const twx = window.TWX
		if (!twx || !twx.CalcTwdb || typeof twx.CalcTwdb.show !== "function") {
			return false
		}
		try {
			if (!twx.CalcTwdb.show.__twdbItemTooltipRevampDisabled) {
				const origShow = twx.CalcTwdb.show
				twx.CalcTwdb.show = function (e) {
					if (twdbItemTooltipEnhancementActive()) {
						return
					}
					return origShow.apply(this, arguments)
				}
				twx.CalcTwdb.show.__twdbItemTooltipRevampDisabled = true
				twx.CalcTwdb.show.__twdbOriginal = origShow
			}
			if (
				Settings.get("item_tooltip_v3", true) &&
				typeof twdbV3HookInventoryClickHandlerForModifierClick === "function"
			) {
				twdbV3HookInventoryClickHandlerForModifierClick()
			}
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbEssentialsCalcTwdbRetryTimer !== null) {
			clearInterval(twdbEssentialsCalcTwdbRetryTimer)
			twdbEssentialsCalcTwdbRetryTimer = null
		}
		return
	}
	if (twdbEssentialsCalcTwdbRetryTimer !== null) {
		return
	}
	let n = 0
	twdbEssentialsCalcTwdbRetryTimer = setInterval(() => {
		n++
		if (attempt() || n >= 40) {
			clearInterval(twdbEssentialsCalcTwdbRetryTimer)
			twdbEssentialsCalcTwdbRetryTimer = null
		}
	}, 250)
}

/* TWDB_ESSENTIALS_PORTED_FEATURES */
const TWDB_ESSENTIALS_PORTED_FEATURES = [
	["hide_completed_achievements", "AchievHide", true],
	["city_travel_time", "CityTravel", true],
	["chat_profession_icons", "ChatProfessions", true],
	["solved_quest_search", "QuestBookSearch", true],
	["instant_quest", "InstantQuest", false],
	["work_notifications_clear", "HideNotis", true],
	["trader_multi_sell", "TraderSell", true],
]

/* twdbEssentialsPortedSettingOn */
function twdbEssentialsPortedSettingOn(row) {
	return !!Settings.get(row[0], row[2] !== false)
}

/* twdbEssentialsPortedFeatureBlocked */
function twdbEssentialsPortedFeatureBlocked(essentialsKey) {
	for (let i = 0; i < TWDB_ESSENTIALS_PORTED_FEATURES.length; i++) {
		const row = TWDB_ESSENTIALS_PORTED_FEATURES[i]
		if (row[1] === essentialsKey && twdbEssentialsPortedSettingOn(row)) {
			return true
		}
	}
	if (essentialsKey === "MoveJobs") {
		return Settings.get("job_queue_bar_offset", true) || Settings.get("userscripts_menubar", true)
	}
	return false
}

/* twdbEssentialsAnyPortedFeatureActive */
function twdbEssentialsAnyPortedFeatureActive() {
	if (Settings.get("job_queue_bar_offset", true) || Settings.get("userscripts_menubar", true)) {
		return true
	}
	for (let i = 0; i < TWDB_ESSENTIALS_PORTED_FEATURES.length; i++) {
		if (twdbEssentialsPortedSettingOn(TWDB_ESSENTIALS_PORTED_FEATURES[i])) {
			return true
		}
	}
	return false
}

/* twdbEssentialsApplyPortedFeaturesMitigation */
function twdbEssentialsApplyPortedFeaturesMitigation(twx) {
	if (!twx || typeof twx.Data !== "object" || twx.Data === null) {
		return
	}
	const loaded = twx.loaded
	for (let i = 0; i < TWDB_ESSENTIALS_PORTED_FEATURES.length; i++) {
		const row = TWDB_ESSENTIALS_PORTED_FEATURES[i]
		const essentialsKey = row[1]
		if (!twdbEssentialsPortedSettingOn(row)) {
			continue
		}
		twx.Data[essentialsKey] = false
		if (Array.isArray(loaded) && loaded.includes(essentialsKey)) {
			loaded.splice(loaded.indexOf(essentialsKey), 1)
		}
	}
	if (Settings.get("job_queue_bar_offset", true) || Settings.get("userscripts_menubar", true)) {
		twx.Data.MoveJobs = false
		if (Array.isArray(loaded) && loaded.includes("MoveJobs")) {
			loaded.splice(loaded.indexOf("MoveJobs"), 1)
		}
	}
}

/* twdbEssentialsPortedFeaturesRetryTimer */
let twdbEssentialsPortedFeaturesRetryTimer = null

/* twdbNeutralizeEssentialsQuestBookSearch */
function twdbNeutralizeEssentialsQuestBookSearch() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	const qwv = root.QuestWindowView
	twdbPeelEssentialsTwxHook(qwv, "renderGroupSolved", "renderGroupSolved__twdbSolvedSearch", [
		"renderGroupSolved__twdbSolvedSearch",
		"twdb_solved_quest_search",
	])
	try {
		$("#QuestBookSearch").remove()
		const orphanSearch = $("#questbook_search")
		if (orphanSearch.length) {
			orphanSearch.closest(".tw2gui_textfield").remove()
			$("#questbook_search").remove()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbNeutralizeEssentialsInstantQuest */
function twdbNeutralizeEssentialsInstantQuest() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	const qev = root.QuestEmployerView
	twdbPeelEssentialsTwxHook(qev, "showQuest", "showQuest_backup", [
		"showQuest_backup",
		"twdb_instant_quest",
		"accept_finish",
	])
	if (typeof addInstantQuests === "function" && Settings.get("instant_quest", false)) {
		try {
			if (qev && qev.showQuest && !qev.showQuest.__twdb_instant_quest) {
				delete qev.showQuest_backup
				addInstantQuests()
			}
		} catch (_e) {
			/* ignore */
		}
	}
}

/* twdbNeutralizeEssentialsCityTravel */
function twdbNeutralizeEssentialsCityTravel() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	const cities = root.west?.window?.Blackboard?.cities
	twdbPeelEssentialsTwxHook(cities, "show", "show__twdbCityTravelTime", [
		"show__twdbCityTravelTime",
		"twdb_city_travel_time",
	])
}

/* twdbNeutralizeEssentialsChatProfessions */
function twdbNeutralizeEssentialsChatProfessions() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	const formatter = root.Chat?.Formatter
	twdbPeelEssentialsTwxHook(formatter, "formatContactClient", "formatContactClient__twdbProfessionIcons", [
		"formatContactClient__twdbProfessionIcons",
		"twdbApplyChatProfessionIconTitle",
	])
}

/* twdbNeutralizeEssentialsAchievHide */
function twdbNeutralizeEssentialsAchievHide() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	const aw = root.AchievementWindow
	twdbPeelEssentialsTwxHook(aw, "showTab", "showTab__twdbHideCompleted", [
		"showTab__twdbHideCompleted",
		"twdbHideCompleted",
	])
}

/* twdbNeutralizeEssentialsMoveJobs */
function twdbNeutralizeEssentialsMoveJobs() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	try {
		$("div#ui_bottomright").css("right", "")
		$("div.ui_menucontainer").css("margin-bottom", "")
	} catch (_e) {
		/* ignore */
	}
	twdbPeelEssentialsTwxHook(root.EscapeWindow, "open", "open__twdbUserscriptsMenubar", [
		"open__twdbUserscriptsMenubar",
		"twdb_escape_scripts_btn",
		"twdb_userscripts_menubar",
	])
}

/* twdbNeutralizeEssentialsTraderSell */
function twdbNeutralizeEssentialsTraderSell() {
	const root = typeof twdbGameRoot === "function" ? twdbGameRoot() : window
	const shop = root.west?.window?.shop
	const inventory = root.Inventory
	const market = root.MarketWindow
	const inventoryItemProto = root.tw2widget?.InventoryItem?.prototype
	twdbPeelEssentialsTwxHook(shop, "openSellInventory", "openSellInventory__twdbTraderMultiSell", [
		"openSellInventory__twdbTraderMultiSell",
		"twdb_trader",
	])
	twdbPeelEssentialsTwxHook(shop, "handleInventoryClick", null, null)
	twdbPeelEssentialsTwxHook(inventory, "setClickHandler", "setClickHandler__twdbTraderMultiSell", [
		"setClickHandler__twdbTraderMultiSell",
		"twdb_trader",
	])
	twdbPeelEssentialsTwxHook(inventory, "undock", "undock__twdbTraderMultiSell", [
		"undock__twdbTraderMultiSell",
		"twdb_trader",
	])
	twdbPeelEssentialsTwxHook(inventory, "open", "open__twdbTraderMultiSell", [
		"open__twdbTraderMultiSell",
		"twdb_trader",
	])
	twdbPeelEssentialsTwxHook(inventoryItemProto, "initDisplay", "initDisplay__twdbTraderMultiSell", [
		"initDisplay__twdbTraderMultiSell",
		"twdb_trader_not_sellable",
	])
	twdbPeelEssentialsTwxHook(market, "onInventoryClick", null, null)
	try {
		$(".TWX_sellable_button, .TWX_auctionable_button, .TWX_sellOptions").remove()
		$(".sellIt, .auctIt").removeClass("sellIt auctIt")
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEnsureEssentialsPortedInitGuards */
function twdbEnsureEssentialsPortedInitGuards() {
	if (Settings.get("hide_completed_achievements", true)) {
		twdbEnsureEssentialsFeatureInitGuard("AchievHide", () => Settings.get("hide_completed_achievements", true))
	}
	if (Settings.get("city_travel_time", true)) {
		twdbEnsureEssentialsFeatureInitGuard("CityTravel", () => Settings.get("city_travel_time", true))
	}
	if (Settings.get("chat_profession_icons", true)) {
		twdbEnsureEssentialsFeatureInitGuard("ChatProfessions", () => Settings.get("chat_profession_icons", true))
	}
	if (Settings.get("solved_quest_search", true)) {
		twdbEnsureEssentialsFeatureInitGuard("QuestBookSearch", () => Settings.get("solved_quest_search", true))
	}
	if (Settings.get("instant_quest", false)) {
		twdbEnsureEssentialsFeatureInitGuard("InstantQuest", () => Settings.get("instant_quest", false))
	}
	if (Settings.get("work_notifications_clear", true)) {
		twdbEnsureEssentialsFeatureInitGuard("HideNotis", () => Settings.get("work_notifications_clear", true))
	}
	if (Settings.get("trader_multi_sell", true)) {
		twdbEnsureEssentialsFeatureInitGuard("TraderSell", () => Settings.get("trader_multi_sell", true))
	}
	if (Settings.get("job_queue_bar_offset", true) || Settings.get("userscripts_menubar", true)) {
		twdbEnsureEssentialsFeatureInitGuard(
			"MoveJobs",
			() => Settings.get("job_queue_bar_offset", true) || Settings.get("userscripts_menubar", true)
		)
	}
}

/* twdbNeutralizeEssentialsPortedRuntimeHooks */
function twdbNeutralizeEssentialsPortedRuntimeHooks() {
	if (!twdbEssentialsAnyPortedFeatureActive()) {
		return
	}
	try {
		twdbEnsureEssentialsPortedInitGuards()
		if (Settings.get("hide_completed_achievements", true)) {
			twdbNeutralizeEssentialsAchievHide()
		}
		if (Settings.get("chat_profession_icons", true)) {
			twdbNeutralizeEssentialsChatProfessions()
		}
		if (Settings.get("city_travel_time", true)) {
			twdbNeutralizeEssentialsCityTravel()
		}
		if (Settings.get("solved_quest_search", true)) {
			twdbNeutralizeEssentialsQuestBookSearch()
		}
		if (Settings.get("instant_quest", false)) {
			twdbNeutralizeEssentialsInstantQuest()
		}
		if (Settings.get("trader_multi_sell", true)) {
			twdbNeutralizeEssentialsTraderSell()
		}
		if (Settings.get("work_notifications_clear", true)) {
			twdbRemoveWorkNotificationsClearConflicts()
		}
		if (Settings.get("job_queue_bar_offset", true) || Settings.get("userscripts_menubar", true)) {
			twdbNeutralizeEssentialsMoveJobs()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateEssentialsPortedFeaturesBundle */
function twdbMitigateEssentialsPortedFeaturesBundle() {
	if (!twdbEssentialsAnyPortedFeatureActive()) {
		return
	}
	const attempt = () => {
		const twx = window.TWX
		if (!twx || !twx.Skript || typeof twx.Skript.updateFeat !== "function") {
			return false
		}
		try {
			twdbEnsureEssentialsMitigationGetFeatureWrap()
			twdbEnsureEssentialsMitigationUpdateFeatWrap()
			twdbEnsureEssentialsFeatureGuards()
			if (typeof twx.Data !== "object" || twx.Data === null) {
				twx.Data = {}
			}
			twdbEnsureEssentialsPortedInitGuards()
			twdbEssentialsApplyPortedFeaturesMitigation(twx)
			twdbEssentialsApplyUpdateFeatMitigation(twx)
			twdbNeutralizeEssentialsPortedRuntimeHooks()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbEssentialsPortedFeaturesRetryTimer !== null) {
			clearInterval(twdbEssentialsPortedFeaturesRetryTimer)
			twdbEssentialsPortedFeaturesRetryTimer = null
		}
		return
	}
	if (twdbEssentialsPortedFeaturesRetryTimer !== null) {
		return
	}
	twdbEssentialsPortedFeaturesRetryTimer = setInterval(() => {
		if (attempt()) {
			clearInterval(twdbEssentialsPortedFeaturesRetryTimer)
			twdbEssentialsPortedFeaturesRetryTimer = null
		}
	}, 250)
}

/* for (let twdbEssentialsPortedIdx = 0; twdbEssentialsPortedId */
for (let twdbEssentialsPortedIdx = 0; twdbEssentialsPortedIdx < TWDB_ESSENTIALS_PORTED_FEATURES.length; twdbEssentialsPortedIdx++) {
	twdbRegisterExternalMitigation(
		TWDB_ESSENTIALS_PORTED_FEATURES[twdbEssentialsPortedIdx][0],
		twdbMitigateEssentialsPortedFeaturesBundle
	)
}

/* ---- slice:toolkit ---- */
/**
 * Compat pack slice: toolkit
 * Authorable (C+A). Assembled into packs/features.js — do not edit features.js.
 */

/* twdbTwToolkitFbPopupRetryTimer */
let twdbTwToolkitFbPopupRetryTimer = null

/* twdbTwToolkitFbPopupPrefCaptured */
let twdbTwToolkitFbPopupPrefCaptured = false

/* twdbTwToolkitFbPopupUserPref */
let twdbTwToolkitFbPopupUserPref = true

/* twdbTwToolkitGatePrefs */
const twdbTwToolkitGatePrefs = Object.create(null)

/* twdbToolkitPrefGateActive */
function twdbToolkitPrefGateActive(gate) {
	return twdbCompatSettingOn(gate.settingId, gate.defaultOn)
}

/* twdbAnyToolkitPrefGateActive */
function twdbAnyToolkitPrefGateActive() {
	for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
		if (twdbToolkitPrefGateActive(TWDB_TOOLKIT_PREF_GATES[i])) {
			return true
		}
	}
	return false
}

/* twdbToolkitGetGatePref */
function twdbToolkitGetGatePref(prefKey) {
	if (Object.prototype.hasOwnProperty.call(twdbTwToolkitGatePrefs, prefKey)) {
		return twdbTwToolkitGatePrefs[prefKey]
	}
	return null
}

/* twdbToolkitSetGatePref */
function twdbToolkitSetGatePref(prefKey, value) {
	twdbTwToolkitGatePrefs[prefKey] = value
}

/* twdbTwToolkitPrefGateRuntime */
const twdbTwToolkitPrefGateRuntime = Object.create(null)

/* twdbToolkitPrefGateRuntimeState */
function twdbToolkitPrefGateRuntimeState(prefKey) {
	if (!twdbTwToolkitPrefGateRuntime[prefKey]) {
		twdbTwToolkitPrefGateRuntime[prefKey] = {
			captured: false,
			userPref: true,
			timer: null,
		}
	}
	return twdbTwToolkitPrefGateRuntime[prefKey]
}

/* twdbToolkitCallUnguardedInit */
function twdbToolkitCallUnguardedInit(fn) {
	if (typeof fn !== "function") {
		return
	}
	const orig = fn.__twdbOrigInit
	if (typeof orig === "function") {
		orig()
		return
	}
	fn()
}

/* twdbToolkitTryRestoreFeatureInit */
function twdbToolkitTryRestoreFeatureInit(prefKey, tk) {
	try {
		if (prefKey === "critical_hits" && tk.critHits && typeof tk.critHits.init === "function") {
			twdbToolkitCallUnguardedInit(tk.critHits.init)
			return
		}
		if (prefKey === "owned_forts" && tk.owned_forts && typeof tk.owned_forts.init === "function") {
			tk.owned_forts.init()
			return
		}
		if (prefKey === "fb_info" && tk.FortBattleInfo) {
			twdbToolkitCallUnguardedInit(tk.FortBattleInfo.initFbInfo)
			if (typeof tk.FortBattleInfo.init === "function") {
				tk.FortBattleInfo.init()
			}
			return
		}
		if (prefKey === "fb_hits" && tk.FortBattleInfo) {
			twdbToolkitCallUnguardedInit(tk.FortBattleInfo.initFbHits)
			if (typeof tk.FortBattleInfo.init === "function") {
				tk.FortBattleInfo.init()
			}
		}
	} catch (_e) {
		/* Toolkit may need a full reload */
	}
}

/* twdbPeelTwToolkitFbInfoHooks */
function twdbPeelTwToolkitFbInfoHooks() {
	if (typeof FortBattle === "undefined" || typeof FortBattle.getCharDataSheet !== "function") {
		return
	}
	try {
		const origin = FortBattle.getCharDataSheetOrigin
		if (typeof origin !== "function") {
			return
		}
		const currentSrc = Function.prototype.toString.call(FortBattle.getCharDataSheet)
		const oursBackup = FortBattle.twdb_getCharDataSheet
		const oursOnTop =
			typeof oursBackup === "function" && currentSrc.indexOf("twdb_getCharDataSheet") >= 0
		if (oursOnTop) {
			const backupSrc = Function.prototype.toString.call(oursBackup)
			if (backupSrc.indexOf("getCharDataSheetOrigin") >= 0) {
				FortBattle.twdb_getCharDataSheet = origin
			}
			return
		}
		if (currentSrc.indexOf("getCharDataSheetOrigin") >= 0) {
			FortBattle.getCharDataSheet = origin
			return
		}
		if (typeof oursBackup === "function") {
			const backupSrc = Function.prototype.toString.call(oursBackup)
			if (backupSrc.indexOf("getCharDataSheetOrigin") >= 0) {
				FortBattle.twdb_getCharDataSheet = origin
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbPeelTwToolkitFbHitsHooks */
function twdbPeelTwToolkitFbHitsHooks() {
	if (typeof FortBattle === "undefined" || typeof FortBattle.addRoundStatusMessage !== "function") {
		return
	}
	try {
		const origin = FortBattle.addRoundStatusMessageOrigin
		if (typeof origin !== "function") {
			return
		}
		const currentSrc = Function.prototype.toString.call(FortBattle.addRoundStatusMessage)
		const oursBackup = FortBattle.twdb_addRoundStatusMessage
		const oursOnTop =
			typeof oursBackup === "function" && currentSrc.indexOf("twdb_addRoundStatusMessage") >= 0
		if (oursOnTop) {
			const backupSrc = Function.prototype.toString.call(oursBackup)
			if (backupSrc.indexOf("addRoundStatusMessageOrigin") >= 0) {
				FortBattle.twdb_addRoundStatusMessage = origin
			}
			return
		}
		if (currentSrc.indexOf("addRoundStatusMessageOrigin") >= 0) {
			FortBattle.addRoundStatusMessage = origin
			return
		}
		if (typeof oursBackup === "function") {
			const backupSrc = Function.prototype.toString.call(oursBackup)
			if (backupSrc.indexOf("addRoundStatusMessageOrigin") >= 0) {
				FortBattle.twdb_addRoundStatusMessage = origin
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbEnsureTwToolkitFeatureInitGuard */
function twdbEnsureTwToolkitFeatureInitGuard(featureObj, methodName, isBlockedFn) {
	if (!featureObj || typeof featureObj[methodName] !== "function") {
		return false
	}
	if (featureObj[methodName].__twdbToolkitInitGuard) {
		return true
	}
	const orig = featureObj[methodName].__twdbOrigInit || featureObj[methodName]
	const guarded = function () {
		if (typeof isBlockedFn === "function" && isBlockedFn()) {
			return
		}
		return orig.apply(this, arguments)
	}
	guarded.__twdbToolkitInitGuard = true
	guarded.__twdbOrigInit = orig
	featureObj[methodName] = guarded
	return true
}

/* twdbEnsureTwToolkitFbInfoInitGuard */
function twdbEnsureTwToolkitFbInfoInitGuard() {
	const tk = window.TWBattleToolkit
	if (!tk || !tk.FortBattleInfo) {
		return false
	}
	return twdbEnsureTwToolkitFeatureInitGuard(tk.FortBattleInfo, "initFbInfo", function () {
		return twdbToolkitPrefKeyBlocked("fb_info")
	})
}

/* twdbEnsureTwToolkitFbHitsInitGuard */
function twdbEnsureTwToolkitFbHitsInitGuard() {
	const tk = window.TWBattleToolkit
	if (!tk || !tk.FortBattleInfo) {
		return false
	}
	return twdbEnsureTwToolkitFeatureInitGuard(tk.FortBattleInfo, "initFbHits", function () {
		return twdbToolkitPrefKeyBlocked("fb_hits")
	})
}

/* twdbEnsureTwToolkitCritHitsInitGuard */
function twdbEnsureTwToolkitCritHitsInitGuard() {
	const tk = window.TWBattleToolkit
	if (!tk || !tk.critHits) {
		return false
	}
	return twdbEnsureTwToolkitFeatureInitGuard(tk.critHits, "init", function () {
		return twdbToolkitPrefKeyBlocked("critical_hits")
	})
}

/* twdbPeelTwToolkitCritHitsHooks */
function twdbPeelTwToolkitCritHitsHooks() {
	if (typeof twdbCaptureCemeteryStatVanilla === "function") {
		twdbCaptureCemeteryStatVanilla()
	}
	if (typeof twdbPeelCemeteryCritHitsPatches === "function") {
		twdbPeelCemeteryCritHitsPatches()
	}
}

/* twdbEnsureTwToolkitInitPrefGateWrap */
function twdbEnsureTwToolkitInitPrefGateWrap() {
	const tk = window.TWBattleToolkit
	if (!tk || typeof tk.init !== "function") {
		return false
	}
	if (tk.init.__twdbToolkitInitPrefGate) {
		return true
	}
	try {
		const origInit = tk.init
		tk.init = function () {
			const result = origInit.apply(this, arguments)
			try {
				if (tk.preferences && typeof tk.preferences === "object") {
					for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
						const gate = TWDB_TOOLKIT_PREF_GATES[i]
						if (twdbToolkitPrefGateActive(gate)) {
							tk.preferences[gate.prefKey] = false
						}
					}
				}
				twdbEnsureTwToolkitFbInfoInitGuard()
				twdbEnsureTwToolkitFbHitsInitGuard()
				twdbEnsureTwToolkitCritHitsInitGuard()
				if (twdbToolkitPrefKeyBlocked("fb_info")) {
					twdbPeelTwToolkitFbInfoHooks()
				}
				if (twdbToolkitPrefKeyBlocked("fb_hits")) {
					twdbPeelTwToolkitFbHitsHooks()
				}
				if (twdbToolkitPrefKeyBlocked("critical_hits")) {
					twdbPeelTwToolkitCritHitsHooks()
				}
			} catch (_e) {
				/* ignore */
			}
			return result
		}
		tk.init.__twdbToolkitInitPrefGate = true
	} catch (_e) {
		return false
	}
	return true
}

/* twdbApplyTwToolkitLiveHookMitigations */
function twdbApplyTwToolkitLiveHookMitigations(prefKey) {
	twdbEnsureTwToolkitInitPrefGateWrap()
	if (prefKey === "fb_info") {
		twdbEnsureTwToolkitFbInfoInitGuard()
		twdbPeelTwToolkitFbInfoHooks()
	} else if (prefKey === "fb_hits") {
		twdbEnsureTwToolkitFbHitsInitGuard()
		twdbPeelTwToolkitFbHitsHooks()
	} else if (prefKey === "critical_hits") {
		twdbEnsureTwToolkitCritHitsInitGuard()
		twdbPeelTwToolkitCritHitsHooks()
	}
}

/* twdbMitigateTwToolkitGatedPref */
function twdbMitigateTwToolkitGatedPref(prefKey) {
	let gate = null
	for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
		if (TWDB_TOOLKIT_PREF_GATES[i].prefKey === prefKey) {
			gate = TWDB_TOOLKIT_PREF_GATES[i]
			break
		}
	}
	if (!gate || !twdbToolkitPrefGateActive(gate)) {
		return
	}
	twdbEnsureExternalStorageGateWrap()
	twdbEnsureTwToolkitOpenWindowWrap()
	twdbEnsureTwToolkitInitPrefGateWrap()
	const state = twdbToolkitPrefGateRuntimeState(prefKey)
	const attempt = () => {
		const tk = window.TWBattleToolkit
		if (!tk || !tk.preferences || typeof tk.preferences !== "object") {
			return false
		}
		try {
			if (!state.captured) {
				try {
					const raw = localStorage.getItem("TWBattleToolkit_preferences")
					if (raw && raw.indexOf("{") === 0) {
						const storage = JSON.parse(raw)
						if (typeof storage[prefKey] === "boolean") {
							state.userPref = storage[prefKey]
						}
					} else if (typeof tk.preferences[prefKey] === "boolean") {
						state.userPref = tk.preferences[prefKey]
					}
				} catch (_e) {
					/* ignore */
				}
				state.captured = true
				if (typeof twdbToolkitGetGatePref(prefKey) !== "boolean") {
					twdbToolkitSetGatePref(prefKey, state.userPref)
				}
			}
			tk.preferences[prefKey] = false
			twdbEnsureTwToolkitOpenWindowWrap()
			twdbEnsureTwToolkitInitPrefGateWrap()
			twdbApplyTwToolkitLiveHookMitigations(prefKey)
			twdbTwToolkitForceGatedCheckboxesOff()
			twdbHookTwToolkitPrefsUi()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (state.timer !== null) {
			clearInterval(state.timer)
			state.timer = null
		}
		return
	}
	if (state.timer !== null) {
		return
	}
	let attempts = 0
	state.timer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(state.timer)
			state.timer = null
		}
	}, 250)
}

/* twdbRestoreTwToolkitGatedPref */
function twdbRestoreTwToolkitGatedPref(prefKey) {
	const state = twdbToolkitPrefGateRuntimeState(prefKey)
	try {
		const tk = window.TWBattleToolkit
		if (!tk || !tk.preferences || typeof tk.preferences !== "object") {
			state.captured = false
			return
		}
		if (state.captured) {
			tk.preferences[prefKey] = state.userPref
			if (state.userPref) {
				twdbToolkitTryRestoreFeatureInit(prefKey, tk)
			}
		}
	} catch (_e) {
		/* ignore */
	}
	state.captured = false
}

/* twdbSyncTwToolkitGatedPref */
function twdbSyncTwToolkitGatedPref(prefKey, oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwToolkitGatedPref(prefKey)
	} else {
		twdbRestoreTwToolkitGatedPref(prefKey)
	}
}

/* twdbMitigateTwToolkitCriticalHits */
function twdbMitigateTwToolkitCriticalHits() {
	twdbMitigateTwToolkitGatedPref("critical_hits")
	const run = function () {
		if (!twdbToolkitPrefKeyBlocked("critical_hits")) {
			return
		}
		if (typeof twdbCaptureCemeteryStatVanilla === "function") {
			twdbCaptureCemeteryStatVanilla()
		}
		twdbMitigateTwToolkitGatedPref("critical_hits")
		twdbEnsureTwToolkitCritHitsInitGuard()
		twdbPeelTwToolkitCritHitsHooks()
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
	window.setTimeout(run, 4000)
}

/* twdbMitigateTwToolkitFbHits */
function twdbMitigateTwToolkitFbHits() {
	twdbMitigateTwToolkitGatedPref("fb_hits")
	const run = function () {
		if (!twdbToolkitPrefKeyBlocked("fb_hits")) {
			return
		}
		twdbMitigateTwToolkitGatedPref("fb_hits")
		twdbPeelTwToolkitFbHitsHooks()
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
	window.setTimeout(run, 4000)
}

/* twdbMitigateTwToolkitFbInfo */
function twdbMitigateTwToolkitFbInfo() {
	twdbMitigateTwToolkitGatedPref("fb_info")
	const run = function () {
		if (!twdbToolkitPrefKeyBlocked("fb_info")) {
			return
		}
		twdbMitigateTwToolkitGatedPref("fb_info")
		twdbPeelTwToolkitFbInfoHooks()
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
	window.setTimeout(run, 4000)
}

/* twdbMitigateTwToolkitOwnedForts */
function twdbMitigateTwToolkitOwnedForts() {
	twdbMitigateTwToolkitGatedPref("owned_forts")
}

/* twdbRegisterExternalMitigation(fortbattle_cemetery_criticals) */
twdbRegisterExternalMitigation("fortbattle_cemetery_criticals", twdbMitigateTwToolkitCriticalHits)

/* twdbRegisterExternalMitigation(fortbattle_round_info) */
twdbRegisterExternalMitigation("fortbattle_round_info", twdbMitigateTwToolkitFbHits)

/* twdbRegisterExternalMitigation(fortbattle_total_dmg) */
twdbRegisterExternalMitigation("fortbattle_total_dmg", twdbMitigateTwToolkitFbInfo)

/* twdbRegisterExternalMitigation(owned_forts_tab) */
twdbRegisterExternalMitigation("owned_forts_tab", twdbMitigateTwToolkitOwnedForts)

/* twdbToolkitPrefKeyBlocked */
function twdbToolkitPrefKeyBlocked(prefKey) {
	for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
		const gate = TWDB_TOOLKIT_PREF_GATES[i]
		if (gate.prefKey === prefKey && twdbToolkitPrefGateActive(gate)) {
			return true
		}
	}
	return false
}

/* twdbTwToolkitForceGatedCheckboxesOff */
function twdbTwToolkitForceGatedCheckboxesOff() {
	try {
		const $root = $(".west-toolkit-preferences")
		if (!$root.length) {
			return
		}
		const tk = window.TWBattleToolkit
		for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
			const gate = TWDB_TOOLKIT_PREF_GATES[i]
			if (!twdbToolkitPrefGateActive(gate)) {
				continue
			}
			const key = gate.prefKey
			if (tk && tk.preferences) {
				tk.preferences[key] = false
			}
			const el =
				$root.find("#" + key)[0] ||
				$root.find("div.tw2gui_checkbox." + key)[0]
			if (!el || !el.guiElement) {
				continue
			}
			const box = el.guiElement
			if (typeof box.isSelected === "function" && box.isSelected() && typeof box.setSelected === "function") {
				box.setSelected(false, true)
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbHookTwToolkitPrefsUi */
function twdbHookTwToolkitPrefsUi() {
	try {
		const $root = $(".west-toolkit-preferences")
		if (!$root.length) {
			return
		}
		for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
			const gate = TWDB_TOOLKIT_PREF_GATES[i]
			const key = gate.prefKey
			const el =
				$root.find("#" + key)[0] ||
				$root.find("div.tw2gui_checkbox." + key)[0]
			if (!el) {
				continue
			}
			const $el = $(el)
			$el.off("click.twdbToolkitGate").on("click.twdbToolkitGate", function () {
				if (!twdbToolkitPrefKeyBlocked(key)) {
					return
				}
				window.setTimeout(function () {
					try {
						if (!twdbToolkitPrefKeyBlocked(key)) {
							return
						}
						const box = el.guiElement
						if (box && typeof box.isSelected === "function" && box.isSelected()) {
							if (typeof box.setSelected === "function") {
								box.setSelected(false, true)
							}
							const tk = window.TWBattleToolkit
							if (tk && tk.preferences) {
								tk.preferences[key] = false
							}
							twdbWarnToolkitFeatureBlocked()
						}
					} catch (_e) {
						/* ignore */
					}
				}, 0)
			})
			if (twdbToolkitPrefGateActive(gate)) {
				const box = el.guiElement
				if (box && typeof box.isSelected === "function" && box.isSelected() && typeof box.setSelected === "function") {
					box.setSelected(false, true)
				}
				const tk = window.TWBattleToolkit
				if (tk && tk.preferences) {
					tk.preferences[key] = false
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbTwToolkitOpenWindowWrapped */
let twdbTwToolkitOpenWindowWrapped = false

/* twdbEnsureTwToolkitOpenWindowWrap */
function twdbEnsureTwToolkitOpenWindowWrap() {
	const tk = window.TWBattleToolkit
	if (!tk || !tk.ui || typeof tk.ui.openWindow !== "function") {
		return false
	}
	if (twdbTwToolkitOpenWindowWrapped || tk.ui.openWindow.__twdbToolkitPrefGate) {
		twdbTwToolkitOpenWindowWrapped = true
		return true
	}
	try {
		const origOpen = tk.ui.openWindow
		tk.ui.openWindow = function () {
			const result = origOpen.apply(this, arguments)
			try {
				window.setTimeout(twdbHookTwToolkitPrefsUi, 0)
				window.setTimeout(twdbHookTwToolkitPrefsUi, 50)
			} catch (_e) {
				/* ignore */
			}
			return result
		}
		tk.ui.openWindow.__twdbToolkitPrefGate = true
		twdbTwToolkitOpenWindowWrapped = true
	} catch (_e) {
		return false
	}
	return true
}

/* twdbSanitizeTwToolkitPrefsJsonWrite */
function twdbSanitizeTwToolkitPrefsJsonWrite(value) {
	try {
		const incoming = JSON.parse(value)
		if (!incoming || typeof incoming !== "object") {
			return value
		}
		const parsed = Object.assign({}, incoming)
		if (!twdbAnyToolkitPrefGateActive()) {
			for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
				const key = TWDB_TOOLKIT_PREF_GATES[i].prefKey
				if (typeof parsed[key] === "boolean") {
					twdbToolkitSetGatePref(key, parsed[key])
				}
			}
			return value
		}
		let prev = {}
		try {
			const raw = localStorage.getItem("TWBattleToolkit_preferences")
			if (raw && raw.indexOf("{") === 0) {
				prev = JSON.parse(raw) || {}
			}
		} catch (_e) {
			/* ignore */
		}
		for (let i = 0; i < TWDB_TOOLKIT_PREF_GATES.length; i++) {
			const gate = TWDB_TOOLKIT_PREF_GATES[i]
			const key = gate.prefKey
			if (!twdbToolkitPrefGateActive(gate)) {
				if (typeof parsed[key] === "boolean") {
					twdbToolkitSetGatePref(key, parsed[key])
				}
				continue
			}
			if (incoming[key] === true) {
				twdbToolkitSetGatePref(key, true)
				twdbWarnToolkitFeatureBlocked()
			} else if (typeof twdbToolkitGetGatePref(key) !== "boolean") {
				if (typeof prev[key] === "boolean") {
					twdbToolkitSetGatePref(key, prev[key])
				} else if (typeof parsed[key] === "boolean") {
					twdbToolkitSetGatePref(key, parsed[key])
				}
			}
			const remembered = twdbToolkitGetGatePref(key)
			if (typeof remembered === "boolean") {
				parsed[key] = remembered
			} else if (typeof prev[key] === "boolean") {
				parsed[key] = prev[key]
			}
		}
		window.setTimeout(function () {
			try {
				const tk = window.TWBattleToolkit
				if (!tk || !tk.preferences) {
					return
				}
				for (let j = 0; j < TWDB_TOOLKIT_PREF_GATES.length; j++) {
					const g = TWDB_TOOLKIT_PREF_GATES[j]
					if (twdbToolkitPrefGateActive(g)) {
						tk.preferences[g.prefKey] = false
					}
				}
				twdbTwToolkitForceGatedCheckboxesOff()
			} catch (_e) {
				/* ignore */
			}
		}, 0)
		return JSON.stringify(parsed)
	} catch (_e) {
		return value
	}
}

/* twdbTwToolkitIdsPopupRetryTimer */
let twdbTwToolkitIdsPopupRetryTimer = null

/* twdbTwToolkitIdsPopupPrefCaptured */
let twdbTwToolkitIdsPopupPrefCaptured = false

/* twdbTwToolkitIdsPopupUserPref */
let twdbTwToolkitIdsPopupUserPref = true

/* twdbMitigateTwToolkitEnhancedItemPopup */
function twdbMitigateTwToolkitEnhancedItemPopup() {
	if (!twdbItemTooltipEnhancementActive()) {
		return
	}
	twdbEnsureExternalStorageGateWrap()
	twdbEnsureTwToolkitOpenWindowWrap()
	const attempt = () => {
		const tk = window.TWBattleToolkit
		if (!tk || !tk.preferences || typeof tk.preferences !== "object") {
			return false
		}
		try {
			if (!twdbTwToolkitIdsPopupPrefCaptured) {
				try {
					const raw = localStorage.getItem("TWBattleToolkit_preferences")
					if (raw && raw.indexOf("{") === 0) {
						const storage = JSON.parse(raw)
						if (typeof storage.ids_popup === "boolean") {
							twdbTwToolkitIdsPopupUserPref = storage.ids_popup
						}
					} else if (typeof tk.preferences.ids_popup === "boolean") {
						twdbTwToolkitIdsPopupUserPref = tk.preferences.ids_popup
					}
				} catch (_e) {
					/* ignore */
				}
				twdbTwToolkitIdsPopupPrefCaptured = true
			}
			tk.preferences.ids_popup = false
			twdbUnwrapExternalItemPopupLayers()
			twdbEnsureTwToolkitOpenWindowWrap()
			twdbTwToolkitForceGatedCheckboxesOff()
			twdbHookTwToolkitPrefsUi()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbTwToolkitIdsPopupRetryTimer !== null) {
			clearInterval(twdbTwToolkitIdsPopupRetryTimer)
			twdbTwToolkitIdsPopupRetryTimer = null
		}
		return
	}
	if (twdbTwToolkitIdsPopupRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwToolkitIdsPopupRetryTimer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwToolkitIdsPopupRetryTimer)
			twdbTwToolkitIdsPopupRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwToolkitEnhancedItemPopup */
function twdbRestoreTwToolkitEnhancedItemPopup() {
	try {
		const tk = window.TWBattleToolkit
		if (!tk || !tk.preferences || typeof tk.preferences !== "object") {
			twdbTwToolkitIdsPopupPrefCaptured = false
			return
		}
		if (twdbTwToolkitIdsPopupPrefCaptured) {
			tk.preferences.ids_popup = twdbTwToolkitIdsPopupUserPref
			if (twdbTwToolkitIdsPopupUserPref && tk.enhancedItemPopup && typeof tk.enhancedItemPopup.init === "function") {
				tk.enhancedItemPopup.init()
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwToolkitIdsPopupPrefCaptured = false
}

/* twdbSyncTwToolkitIdsPopup */
function twdbSyncTwToolkitIdsPopup(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwToolkitEnhancedItemPopup()
	} else {
		twdbRestoreTwToolkitEnhancedItemPopup()
	}
}

/* twdbMitigateItemTooltipV3Externals */
function twdbMitigateItemTooltipV3Externals() {
	twdbMitigateEssentialsShortPopups()
	twdbMitigateTwToolkitEnhancedItemPopup()
	twdbMitigateClothcacheItemPopup()
	twdbMitigateTwirItemTooltipFlags()
	twdbMitigateEssentialsCalcTwdb()
	twdbUnwrapExternalItemPopupLayers()
	if (typeof twdbV3ReassertHook === "function") {
		twdbV3ReassertHook()
	}
}

/* twdbSyncItemTooltipV3Externals */
function twdbSyncItemTooltipV3Externals(oursEnabled) {
	twdbSyncEssentialsShortPopups(oursEnabled)
	twdbSyncTwToolkitIdsPopup(oursEnabled)
	twdbSyncClothcacheItemPopup(oursEnabled)
	twdbSyncTwirItemTooltipFlags(oursEnabled)
	if (oursEnabled) {
		twdbMitigateItemTooltipV3Externals()
	} else if (typeof twdbV3ReassertHook === "function") {
		try {
			twdbV3ReassertHook()
		} catch (_e) {
			/* ignore */
		}
	}
}

/* ---- slice:twcalc ---- */
/**
 * Compat pack slice: twcalc
 * Authorable (C+A). Assembled into packs/features.js — do not edit features.js.
 */

/* TWDB_TWCALC_SETTINGS_STORAGE_KEY */
const TWDB_TWCALC_SETTINGS_STORAGE_KEY = "TWCalc_Settings"

/* TWDB_TWCALC_TRANSFER_FEE_CALC_KEY */
const TWDB_TWCALC_TRANSFER_FEE_CALC_KEY = "TransferFeeCalc"

/* twdbTwcalcTransferFeePrefCaptured */
let twdbTwcalcTransferFeePrefCaptured = false

/* twdbTwcalcTransferFeeUserPref */
let twdbTwcalcTransferFeeUserPref = null

/* twdbTwcalcTransferFeeRetryTimer */
let twdbTwcalcTransferFeeRetryTimer = null

/* twdbTwcalcTransferFeeInjectWrapped */
let twdbTwcalcTransferFeeInjectWrapped = false

/* twdbTwcalcReadTransferFeeStorage */
function twdbTwcalcReadTransferFeeStorage() {
	try {
		const raw = localStorage.getItem(TWDB_TWCALC_SETTINGS_STORAGE_KEY)
		if (raw == null) {
			return { obj: {}, value: true }
		}
		const obj = JSON.parse(raw)
		if (!obj || typeof obj !== "object") {
			return { obj: {}, value: true }
		}
		const value =
			typeof obj[TWDB_TWCALC_TRANSFER_FEE_CALC_KEY] === "boolean"
				? obj[TWDB_TWCALC_TRANSFER_FEE_CALC_KEY]
				: true
		return { obj, value }
	} catch (_e) {
		return null
	}
}

/* twdbTwcalcWriteTransferFeeStorage */
function twdbTwcalcWriteTransferFeeStorage(obj, value) {
	try {
		const next = obj && typeof obj === "object" ? obj : {}
		next[TWDB_TWCALC_TRANSFER_FEE_CALC_KEY] = value
		localStorage.setItem(TWDB_TWCALC_SETTINGS_STORAGE_KEY, JSON.stringify(next))
	} catch (_e) {
		/* ignore */
	}
}

/* twdbTwcalcStopBankFeesCalculator */
function twdbTwcalcStopBankFeesCalculator() {
	try {
		const twc = window.TW_Calc
		if (!twc || typeof twc !== "object") {
			return false
		}
		const init = twc._initializer
		if (!init || !init.gui || !init.gui.bankFeesCalculator) {
			return true
		}
		const calc = init.gui.bankFeesCalculator
		if (calc.interval != null) {
			try {
				clearInterval(calc.interval)
			} catch (_e) {
				/* ignore */
			}
			calc.interval = null
		}
		if (!twdbTwcalcTransferFeeInjectWrapped && typeof calc.inject === "function" && !calc.inject.__twdbTransferFeeGate) {
			const origInject = calc.inject
			calc.inject = function () {
				if (Settings.get("bank_transfer_fees", true)) {
					return
				}
				return origInject.apply(this, arguments)
			}
			calc.inject.__twdbTransferFeeGate = true
			calc.inject.__twdbOrig = origInject
			twdbTwcalcTransferFeeInjectWrapped = true
		}
		const $cb = window.$ ? window.$("#TWCalc_TransferFeeCalc") : null
		if ($cb && $cb.length && typeof $cb.prop === "function") {
			$cb.prop("checked", false)
		}
		return true
	} catch (_e2) {
		return false
	}
}

/* twdbMitigateTwcalcTransferFeeCalc */
function twdbMitigateTwcalcTransferFeeCalc() {
	if (!Settings.get("bank_transfer_fees", true)) {
		return
	}
	const attempt = () => {
		try {
			const stored = twdbTwcalcReadTransferFeeStorage()
			if (stored) {
				if (!twdbTwcalcTransferFeePrefCaptured) {
					twdbTwcalcTransferFeeUserPref = stored.value
					twdbTwcalcTransferFeePrefCaptured = true
				}
				if (stored.value !== false) {
					twdbTwcalcWriteTransferFeeStorage(stored.obj, false)
				}
			}
			if (typeof twdbIsCompatScriptPresent === "function" && !twdbIsCompatScriptPresent("twcalc")) {
				return !!stored
			}
			return twdbTwcalcStopBankFeesCalculator()
		} catch (_e) {
			return false
		}
	}
	if (attempt() && (twdbTwcalcTransferFeeInjectWrapped || !twdbIsCompatScriptPresent("twcalc"))) {
		if (twdbTwcalcTransferFeeRetryTimer !== null) {
			clearInterval(twdbTwcalcTransferFeeRetryTimer)
			twdbTwcalcTransferFeeRetryTimer = null
		}
		return
	}
	if (twdbTwcalcTransferFeeRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwcalcTransferFeeRetryTimer = setInterval(() => {
		attempts++
		if (
			(attempt() && (twdbTwcalcTransferFeeInjectWrapped || !twdbIsCompatScriptPresent("twcalc"))) ||
			attempts >= 40
		) {
			clearInterval(twdbTwcalcTransferFeeRetryTimer)
			twdbTwcalcTransferFeeRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwcalcTransferFeeCalc */
function twdbRestoreTwcalcTransferFeeCalc() {
	if (twdbTwcalcTransferFeeRetryTimer !== null) {
		clearInterval(twdbTwcalcTransferFeeRetryTimer)
		twdbTwcalcTransferFeeRetryTimer = null
	}
	try {
		if (twdbTwcalcTransferFeePrefCaptured && twdbTwcalcTransferFeeUserPref !== null) {
			const stored = twdbTwcalcReadTransferFeeStorage()
			twdbTwcalcWriteTransferFeeStorage(stored ? stored.obj : {}, twdbTwcalcTransferFeeUserPref)
		}
		const twc = window.TW_Calc
		const calc =
			twc && twc._initializer && twc._initializer.gui && twc._initializer.gui.bankFeesCalculator
		if (calc) {
			if (typeof calc.inject === "function" && calc.inject.__twdbOrig) {
				calc.inject = calc.inject.__twdbOrig
			}
			twdbTwcalcTransferFeeInjectWrapped = false
			if (
				twdbTwcalcTransferFeeUserPref &&
				typeof calc.init === "function" &&
				calc.interval == null
			) {
				calc.init()
			}
		}
		const $cb = window.$ ? window.$("#TWCalc_TransferFeeCalc") : null
		if ($cb && $cb.length && typeof $cb.prop === "function" && twdbTwcalcTransferFeeUserPref) {
			$cb.prop("checked", true)
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwcalcTransferFeePrefCaptured = false
	twdbTwcalcTransferFeeUserPref = null
}

/* twdbSyncTwcalcTransferFeeCalc */
function twdbSyncTwcalcTransferFeeCalc(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwcalcTransferFeeCalc()
	} else {
		twdbRestoreTwcalcTransferFeeCalc()
	}
}

/* twdbRegisterExternalMitigation(bank_transfer_fees) */
twdbRegisterExternalMitigation("bank_transfer_fees", twdbMitigateTwcalcTransferFeeCalc)

/* if (typeof TWDB !== "undefined" && TWDB.Compat && typeof TWD */
if (typeof TWDB !== "undefined" && TWDB.Compat && typeof TWDB.Compat.install === "function") {
	TWDB.Compat.install("twdbMitigate_bank_transfer_fees", twdbMitigateTwcalcTransferFeeCalc)
	TWDB.Compat.install("twdbRestore_bank_transfer_fees", twdbRestoreTwcalcTransferFeeCalc)
	TWDB.Compat.install("twdbSyncTwcalcTransferFeeCalc", twdbSyncTwcalcTransferFeeCalc)
}

/* twdbMitigateTwcalcTransferFeeCalc */
function twdbMitigateTwcalcTransferFeeCalc() {
	if (!Settings.get("bank_transfer_fees", true)) {
		return
	}
	const attempt = () => {
		try {
			const stored = twdbTwcalcReadTransferFeeStorage()
			if (stored) {
				if (!twdbTwcalcTransferFeePrefCaptured) {
					twdbTwcalcTransferFeeUserPref = stored.value
					twdbTwcalcTransferFeePrefCaptured = true
				}
				if (stored.value !== false) {
					twdbTwcalcWriteTransferFeeStorage(stored.obj, false)
				}
			}
			if (typeof twdbIsCompatScriptPresent === "function" && !twdbIsCompatScriptPresent("twcalc")) {
				return !!stored
			}
			return twdbTwcalcStopBankFeesCalculator()
		} catch (_e) {
			return false
		}
	}
	if (attempt() && (twdbTwcalcTransferFeeInjectWrapped || !twdbIsCompatScriptPresent("twcalc"))) {
		if (twdbTwcalcTransferFeeRetryTimer !== null) {
			clearInterval(twdbTwcalcTransferFeeRetryTimer)
			twdbTwcalcTransferFeeRetryTimer = null
		}
		return
	}
	if (twdbTwcalcTransferFeeRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwcalcTransferFeeRetryTimer = setInterval(() => {
		attempts++
		if (
			(attempt() && (twdbTwcalcTransferFeeInjectWrapped || !twdbIsCompatScriptPresent("twcalc"))) ||
			attempts >= 40
		) {
			clearInterval(twdbTwcalcTransferFeeRetryTimer)
			twdbTwcalcTransferFeeRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwcalcTransferFeeCalc */
function twdbRestoreTwcalcTransferFeeCalc() {
	if (twdbTwcalcTransferFeeRetryTimer !== null) {
		clearInterval(twdbTwcalcTransferFeeRetryTimer)
		twdbTwcalcTransferFeeRetryTimer = null
	}
	try {
		if (twdbTwcalcTransferFeePrefCaptured && twdbTwcalcTransferFeeUserPref !== null) {
			const stored = twdbTwcalcReadTransferFeeStorage()
			twdbTwcalcWriteTransferFeeStorage(stored ? stored.obj : {}, twdbTwcalcTransferFeeUserPref)
		}
		const twc = window.TW_Calc
		const calc =
			twc && twc._initializer && twc._initializer.gui && twc._initializer.gui.bankFeesCalculator
		if (calc) {
			if (typeof calc.inject === "function" && calc.inject.__twdbOrig) {
				calc.inject = calc.inject.__twdbOrig
			}
			twdbTwcalcTransferFeeInjectWrapped = false
			if (
				twdbTwcalcTransferFeeUserPref &&
				typeof calc.init === "function" &&
				calc.interval == null
			) {
				calc.init()
			}
		}
		const $cb = window.$ ? window.$("#TWCalc_TransferFeeCalc") : null
		if ($cb && $cb.length && typeof $cb.prop === "function" && twdbTwcalcTransferFeeUserPref) {
			$cb.prop("checked", true)
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwcalcTransferFeePrefCaptured = false
	twdbTwcalcTransferFeeUserPref = null
}

/* twdbSyncTwcalcTransferFeeCalc */
function twdbSyncTwcalcTransferFeeCalc(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwcalcTransferFeeCalc()
	} else {
		twdbRestoreTwcalcTransferFeeCalc()
	}
}

/* twdbRegisterExternalMitigation(bank_transfer_fees) */
twdbRegisterExternalMitigation("bank_transfer_fees", twdbMitigateTwcalcTransferFeeCalc)

/* if (typeof TWDB !== "undefined" && TWDB.Compat && typeof TWD */
if (typeof TWDB !== "undefined" && TWDB.Compat && typeof TWDB.Compat.install === "function") {
	TWDB.Compat.install("twdbMitigate_bank_transfer_fees", twdbMitigateTwcalcTransferFeeCalc)
	TWDB.Compat.install("twdbRestore_bank_transfer_fees", twdbRestoreTwcalcTransferFeeCalc)
	TWDB.Compat.install("twdbSyncTwcalcTransferFeeCalc", twdbSyncTwcalcTransferFeeCalc)
}

/* twdbTwcalcQuestUtilRetryTimer */
let twdbTwcalcQuestUtilRetryTimer = null

/* twdbTwcalcQuestGetMinimapLinkMitigationFn */
let twdbTwcalcQuestGetMinimapLinkMitigationFn = null

/* twdbTwcalcQuestGetMinimapLinkPostMitigationFn */
let twdbTwcalcQuestGetMinimapLinkPostMitigationFn = null

/* twdbTwcalcQuestKbLinkRetryTimer */
let twdbTwcalcQuestKbLinkRetryTimer = null

/* twdbMitigateTwcalcQuestKbLink */
function twdbMitigateTwcalcQuestKbLink() {
	if (!Settings.get("quest_util_kb_link", false)) {
		return
	}
	const attempt = () => {
		try {
			return twdbEnsureQuestUtilKbLinkPostRenderDedupe()
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwcalcQuestKbLinkRetryTimer !== null) {
			clearInterval(twdbTwcalcQuestKbLinkRetryTimer)
			twdbTwcalcQuestKbLinkRetryTimer = null
		}
		return
	}
	if (twdbTwcalcQuestKbLinkRetryTimer !== null) {
		return
	}
	let n = 0
	twdbTwcalcQuestKbLinkRetryTimer = setInterval(() => {
		n++
		if (attempt() || n >= 40) {
			clearInterval(twdbTwcalcQuestKbLinkRetryTimer)
			twdbTwcalcQuestKbLinkRetryTimer = null
		}
	}, 250)
}

/* twdbStripTwcalcShopIconFromMinimapHtml */
function twdbStripTwcalcShopIconFromMinimapHtml(html) {
	if (!html || !Settings.get("quest_util_shop", false)) {
		return html
	}
	return String(html).replace(
		/<span class="tw2gui-iconset tw2gui-icon-home"[^>]*onclick="TW_Calc\.openShopWindowByItemId\(\d+\)"[^>]*>\s*<\/span>/gi,
		""
	)
}

/* twdbIsTwcalcQuestGetMinimapLinkMitigationWrap */
function twdbIsTwcalcQuestGetMinimapLinkMitigationWrap(fn) {
	return (
		fn === twdbTwcalcQuestGetMinimapLinkMitigationFn ||
		fn === twdbTwcalcQuestGetMinimapLinkPostMitigationFn
	)
}

/* twdbEnsureTwcalcQuestGetMinimapLinkMitigationWrap */
function twdbEnsureTwcalcQuestGetMinimapLinkMitigationWrap() {
	if (typeof Quest === "undefined" || typeof Quest.getMinimapLink !== "function") {
		return false
	}
	if (!Settings.get("quest_util_shop", false)) {
		return true
	}
	const current = Quest.getMinimapLink
	if (current === twdbTwcalcQuestGetMinimapLinkPostMitigationFn) {
		return true
	}
	if (!twdbTwcalcQuestGetMinimapLinkMitigationFn) {
		twdbTwcalcQuestGetMinimapLinkMitigationFn = function (req) {
			let html = twdbTwcalcQuestGetMinimapLinkMitigationFn.__twdbInner.apply(this, arguments)
			html = twdbStripTwcalcShopIconFromMinimapHtml(html)
			return html
		}
		twdbTwcalcQuestGetMinimapLinkMitigationFn.__twdbTwcalcQuestGetMinimapLinkMitigation = true
		twdbTwcalcQuestGetMinimapLinkMitigationFn.__twdbInner = current
		Quest.getMinimapLink = twdbTwcalcQuestGetMinimapLinkMitigationFn
		return true
	}
	if (current === twdbTwcalcQuestGetMinimapLinkMitigationFn) {
		return true
	}
	if (!twdbTwcalcQuestGetMinimapLinkPostMitigationFn) {
		twdbTwcalcQuestGetMinimapLinkPostMitigationFn = function (req) {
			let html = twdbTwcalcQuestGetMinimapLinkPostMitigationFn.__twdbInner.apply(this, arguments)
			html = twdbStripTwcalcShopIconFromMinimapHtml(html)
			return html
		}
		twdbTwcalcQuestGetMinimapLinkPostMitigationFn.__twdbTwcalcQuestGetMinimapLinkPostMitigation = true
	}
	if (current === twdbTwcalcQuestGetMinimapLinkPostMitigationFn) {
		return true
	}
	if (twdbIsTwcalcQuestGetMinimapLinkMitigationWrap(current)) {
		return true
	}
	twdbTwcalcQuestGetMinimapLinkPostMitigationFn.__twdbInner = current
	Quest.getMinimapLink = twdbTwcalcQuestGetMinimapLinkPostMitigationFn
	return true
}

/* twdbMitigateTwcalcQuestShopMinimapLink */
function twdbMitigateTwcalcQuestShopMinimapLink() {
	if (!Settings.get("quest_util_shop", false)) {
		return
	}
	const attempt = () => {
		try {
			return twdbEnsureTwcalcQuestGetMinimapLinkMitigationWrap()
		} catch (_e) {
			return false
		}
	}
	if (attempt()) {
		if (twdbTwcalcQuestUtilRetryTimer !== null) {
			clearInterval(twdbTwcalcQuestUtilRetryTimer)
			twdbTwcalcQuestUtilRetryTimer = null
		}
		return
	}
	if (twdbTwcalcQuestUtilRetryTimer !== null) {
		return
	}
	let n = 0
	twdbTwcalcQuestUtilRetryTimer = setInterval(() => {
		n++
		if (attempt() || n >= 40) {
			clearInterval(twdbTwcalcQuestUtilRetryTimer)
			twdbTwcalcQuestUtilRetryTimer = null
		}
	}, 250)
}

/* twdbMitigateQuestUtilShopExternalsWithRetry */
function twdbMitigateQuestUtilShopExternalsWithRetry() {
	twdbMitigateTwcalcQuestShopMinimapLink()
	twdbMitigateClothcacheQuestUtilButtonsWithRetry()
}

/* ---- slice:cross ---- */
/**
 * Compat pack slice: cross
 * Authorable (C+A). Assembled into packs/features.js — do not edit features.js.
 */

/* twdbRegisterExternalMitigation(fortbattle_popup_move) */
twdbRegisterExternalMitigation("fortbattle_popup_move", twdbMitigateClothcacheFortbattlePopupMove)

/* twdbEnsureTownwindowAllianceHookAlive */
function twdbEnsureTownwindowAllianceHookAlive() {
	if (!Settings.get("townwindow_alliance", true)) {
		return
	}
	try {
		const initFn = typeof TownWindow !== "undefined" ? TownWindow.init : null
		if (typeof initFn === "function" && initFn.__twdbTownwindowAllianceWrapped) {
			return
		}
		if (typeof snippetsTownwindowAlliance === "function") {
			snippetsTownwindowAlliance()
		}
	} catch (_e) {
		/* ignore */
	}
}

/* twdbMitigateTownwindowAllianceExternals */
function twdbMitigateTownwindowAllianceExternals() {
	twdbMitigateClothcacheTownwindowAlliance()
	twdbMitigateTwirTownwindowAlliance()
	twdbEnsureTownwindowAllianceHookAlive()
	if (!twdbTwirTownwindowAllianceHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbTwirTownwindowAllianceHookRegistered = true
		try {
			window.TWDS.registerStartFunc(function () {
				twdbMitigateTwirTownwindowAlliance()
				twdbEnsureTownwindowAllianceHookAlive()
			})
		} catch (_e) {
			twdbTwirTownwindowAllianceHookRegistered = false
		}
	}
	const run = function () {
		twdbMitigateTwirTownwindowAlliance()
		twdbEnsureTownwindowAllianceHookAlive()
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbSyncTownwindowAllianceExternals */
function twdbSyncTownwindowAllianceExternals(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTownwindowAllianceExternals()
	} else {
		twdbRestoreClothcacheTownwindowAlliance()
		twdbRestoreTwirTownwindowAlliance()
	}
}

/* twdbRegisterExternalMitigation(townwindow_alliance) */
twdbRegisterExternalMitigation("townwindow_alliance", twdbMitigateTownwindowAllianceExternals)

/* twdbMitigateProfileCraftPointsExternals */
function twdbMitigateProfileCraftPointsExternals() {
	const run = function () {
		twdbMitigateClothcacheProfileCraftPoints()
		twdbMitigateTwirProfileCraftPoints()
	}
	run()
	if (
		!twdbProfileCraftPointsExternalHookRegistered &&
		window.TWDS &&
		typeof window.TWDS.registerStartFunc === "function"
	) {
		twdbProfileCraftPointsExternalHookRegistered = true
		try {
			window.TWDS.registerStartFunc(run)
		} catch (_e) {
			twdbProfileCraftPointsExternalHookRegistered = false
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbSyncProfileCraftPointsExternals */
function twdbSyncProfileCraftPointsExternals(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateProfileCraftPointsExternals()
	} else {
		twdbRestoreClothcacheProfileCraftPoints()
		twdbRestoreTwirProfileCraftPoints()
	}
}

/* twdbRegisterExternalMitigation(profile_craft_points) */
twdbRegisterExternalMitigation("profile_craft_points", twdbMitigateProfileCraftPointsExternals)

/* twdbMitigateTwfbFortbattleToolCharIcons */
function twdbMitigateTwfbFortbattleToolCharIcons() {
	if (!Settings.get("fortbattle_player_icons", true)) {
		return
	}
	if (typeof FortBattleWindow === "undefined") {
		return
	}
	try {
		const currentRenderChars = FortBattleWindow.renderChars
		const priorRenderChars = FortBattleWindow.renderChars_twfbt
		if (typeof currentRenderChars !== "function" || typeof priorRenderChars !== "function") {
			return
		}
		if (currentRenderChars === priorRenderChars) {
			return
		}
		// Do not unwrap ClothCalc’s patched `renderChars` (minify drops `twdbFormatFbCharIcon` from .toString()).
		if (currentRenderChars["__twdbFbCharIconsPatched"]) {
			return
		}
		FortBattleWindow.renderChars = priorRenderChars
	} catch (_e) {
		/* ignore */
	}
}

/* twdbWrapTwfbPreBattleCharsInit */
function twdbWrapTwfbPreBattleCharsInit() {
	if (!Settings.get("fortbattle_player_icons", true)) {
		return
	}
	try {
		const pb = window.TWFBT && window.TWFBT.PreBattleChars
		if (!pb || typeof pb.init !== "function" || pb.init.__twdbFbCharIconsWrapped) {
			return
		}
		const originalInit = pb.init
		pb.init = function twdbFbCharIconsTwfbPreBattleCharsInitWrapper() {
			if (Settings.get("fortbattle_player_icons", true)) {
				return
			}
			return originalInit.apply(this, arguments)
		}
		pb.init.__twdbFbCharIconsWrapped = true
	} catch (_e) {
		/* ignore */
	}
}

/* twdbSyncTwirFbCharIcons */
function twdbSyncTwirFbCharIcons(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateTwirFbCharIconsBundle()
	} else {
		twdbRestoreTwirFbCharIcons()
	}
}

/* twdbMitigateTwirFbCharIconsBundle */
function twdbMitigateTwirFbCharIconsBundle() {
	if (!Settings.get("fortbattle_player_icons", true)) {
		return
	}
	twdbMitigateTwirFbCharIcons()
	if (typeof twdbApplyFbCharIconsPatch === "function") {
		twdbApplyFbCharIconsPatch()
	}
	if (!twdbTwirFbCharIconsHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbTwirFbCharIconsHookRegistered = true
		try {
			window.TWDS.registerStartFunc(function () {
				twdbMitigateTwirFbCharIcons()
				if (typeof twdbApplyFbCharIconsPatch === "function") {
					twdbApplyFbCharIconsPatch()
				}
			})
		} catch (_e) {
			twdbTwirFbCharIconsHookRegistered = false
		}
	}
	const run = function () {
		twdbMitigateTwirFbCharIcons()
		if (typeof twdbApplyFbCharIconsPatch === "function") {
			twdbApplyFbCharIconsPatch()
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
	window.setTimeout(run, 4000)
	window.setTimeout(run, 8000)
}

/* twdbRegisterExternalMitigation(fortbattle_player_icons) */
twdbRegisterExternalMitigation("fortbattle_player_icons", twdbMitigateTwirFbCharIconsBundle)

/* twdbRestoreFortbattleChatTopicExternals */
function twdbRestoreFortbattleChatTopicExternals() {
	twdbRestoreClothcacheFbChattopic()
	twdbRestoreTwirFbTopicWrap()
}

/* twdbMitigateFortbattleChatTopicExternalsBundle */
function twdbMitigateFortbattleChatTopicExternalsBundle() {
	if (!Settings.get("fortbattle_chat_topic", true)) {
		return
	}
	twdbMitigateClothcacheFbChattopic()
	twdbMitigateTwirFbTopicUnwrap()
	if (typeof twdbFortBattleEnsureBackupSlotGuards === "function") {
		try {
			twdbFortBattleEnsureBackupSlotGuards()
		} catch (_g) {
			/* ignore */
		}
	}
	if (typeof twdbFortBattleRefreshRenderPreBattleChain === "function") {
		twdbFortBattleRefreshRenderPreBattleChain()
	}
	if (!twdbFortbattleChatTopicMitigationHookRegistered && window.TWDS && typeof window.TWDS.registerStartFunc === "function") {
		twdbFortbattleChatTopicMitigationHookRegistered = true
		try {
			window.TWDS.registerStartFunc(function () {
				twdbMitigateClothcacheFbChattopic()
				twdbMitigateTwirFbTopicUnwrap()
				if (typeof twdbFortBattleEnsureBackupSlotGuards === "function") {
					try {
						twdbFortBattleEnsureBackupSlotGuards()
					} catch (_g2) {
						/* ignore */
					}
				}
				if (typeof twdbFortBattleRefreshRenderPreBattleChain === "function") {
					twdbFortBattleRefreshRenderPreBattleChain()
				}
			})
		} catch (_e) {
			twdbFortbattleChatTopicMitigationHookRegistered = false
		}
	}
	const run = function () {
		twdbMitigateClothcacheFbChattopic()
		twdbMitigateTwirFbTopicUnwrap()
		if (typeof twdbFortBattleEnsureBackupSlotGuards === "function") {
			try {
				twdbFortBattleEnsureBackupSlotGuards()
			} catch (_g3) {
				/* ignore */
			}
		}
		if (typeof twdbFortBattleRefreshRenderPreBattleChain === "function") {
			twdbFortBattleRefreshRenderPreBattleChain()
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
}

/* twdbRegisterExternalMitigation(fortbattle_chat_topic) */
twdbRegisterExternalMitigation("fortbattle_chat_topic", twdbMitigateFortbattleChatTopicExternalsBundle)

/* twdbMitigateTwToolkitFbPopup */
function twdbMitigateTwToolkitFbPopup() {
	if (!Settings.get("fortbattle_popup", true)) {
		return
	}
	twdbEnsureExternalStorageGateWrap()
	twdbEnsureTwToolkitOpenWindowWrap()
	const attempt = () => {
		const tk = window.TWBattleToolkit
		if (!tk || !tk.preferences || typeof tk.preferences !== "object") {
			return false
		}
		try {
			if (!twdbTwToolkitFbPopupPrefCaptured) {
				try {
					const raw = localStorage.getItem("TWBattleToolkit_preferences")
					if (raw && raw.indexOf("{") === 0) {
						const storage = JSON.parse(raw)
						if (typeof storage.fb_popup === "boolean") {
							twdbTwToolkitFbPopupUserPref = storage.fb_popup
						}
					} else if (typeof tk.preferences.fb_popup === "boolean") {
						twdbTwToolkitFbPopupUserPref = tk.preferences.fb_popup
					}
				} catch (_e) {
					/* ignore */
				}
				twdbTwToolkitFbPopupPrefCaptured = true
				if (typeof twdbToolkitGetGatePref("fb_popup") !== "boolean") {
					twdbToolkitSetGatePref("fb_popup", twdbTwToolkitFbPopupUserPref)
				}
			}
			tk.preferences.fb_popup = false
			twdbEnsureTwToolkitOpenWindowWrap()
			twdbTwToolkitForceGatedCheckboxesOff()
			twdbHookTwToolkitPrefsUi()
		} catch (_e) {
			/* ignore */
		}
		return true
	}
	if (attempt()) {
		if (twdbTwToolkitFbPopupRetryTimer !== null) {
			clearInterval(twdbTwToolkitFbPopupRetryTimer)
			twdbTwToolkitFbPopupRetryTimer = null
		}
		return
	}
	if (twdbTwToolkitFbPopupRetryTimer !== null) {
		return
	}
	let attempts = 0
	twdbTwToolkitFbPopupRetryTimer = setInterval(() => {
		attempts++
		if (attempt() || attempts >= 40) {
			clearInterval(twdbTwToolkitFbPopupRetryTimer)
			twdbTwToolkitFbPopupRetryTimer = null
		}
	}, 250)
}

/* twdbRestoreTwToolkitFbPopup */
function twdbRestoreTwToolkitFbPopup() {
	try {
		const tk = window.TWBattleToolkit
		if (!tk || !tk.preferences || typeof tk.preferences !== "object") {
			twdbTwToolkitFbPopupPrefCaptured = false
			return
		}
		if (twdbTwToolkitFbPopupPrefCaptured) {
			tk.preferences.fb_popup = twdbTwToolkitFbPopupUserPref
			if (
				twdbTwToolkitFbPopupUserPref &&
				tk.fbPopup &&
				typeof tk.fbPopup.init === "function"
			) {
				try {
					tk.fbPopup.init()
				} catch (_e) {
					/* Toolkit may need a full reload */
				}
			}
		}
	} catch (_e) {
		/* ignore */
	}
	twdbTwToolkitFbPopupPrefCaptured = false
}

/* twdbMitigateFortbattlePopupExternalsBundle */
function twdbMitigateFortbattlePopupExternalsBundle() {
	if (!Settings.get("fortbattle_popup", true)) {
		return
	}
	twdbMitigateTwirGatedFeature("fb_online_status")
	twdbMitigateTwirGatedFeature("fb_ranks")
	twdbMitigateTwToolkitFbPopup()
	// Clothcache always corner-pins showCellPopupHtml5 (ignores fbmisc_movepopup) — gate it
	twdbMitigateClothcacheFortbattlePopupMove()
	if (typeof twdbInstallFortbattlePopupPatches === "function") {
		twdbInstallFortbattlePopupPatches()
	}
	if (
		!twdbFortbattlePopupMitigationHookRegistered &&
		window.TWDS &&
		typeof window.TWDS.registerStartFunc === "function"
	) {
		twdbFortbattlePopupMitigationHookRegistered = true
		try {
			window.TWDS.registerStartFunc(function () {
				twdbMitigateTwirGatedFeature("fb_online_status")
				twdbMitigateTwirGatedFeature("fb_ranks")
				twdbMitigateTwToolkitFbPopup()
				twdbMitigateClothcacheFortbattlePopupMove()
				if (typeof twdbInstallFortbattlePopupPatches === "function") {
					twdbInstallFortbattlePopupPatches()
				}
			})
		} catch (_e) {
			twdbFortbattlePopupMitigationHookRegistered = false
		}
	}
	const run = function () {
		twdbMitigateTwirGatedFeature("fb_online_status")
		twdbMitigateTwirGatedFeature("fb_ranks")
		twdbMitigateTwToolkitFbPopup()
		twdbMitigateClothcacheFortbattlePopupMove()
		if (typeof twdbInstallFortbattlePopupPatches === "function") {
			twdbInstallFortbattlePopupPatches()
		}
	}
	window.setTimeout(run, 0)
	window.setTimeout(run, 100)
	window.setTimeout(run, 500)
	window.setTimeout(run, 1500)
	window.setTimeout(run, 2500)
	window.setTimeout(run, 4000)
}

/* twdbRestoreFortbattlePopupExternals */
function twdbRestoreFortbattlePopupExternals() {
	try {
		if (window.TWIR && TWIR.Features && typeof TWIR.Features.update === "function") {
			TWIR.Features.update()
		}
	} catch (_e) {
		/* ignore */
	}
	twdbRestoreTwToolkitFbPopup()
	if (typeof twdbUninstallFortbattlePopupPatches === "function") {
		twdbUninstallFortbattlePopupPatches()
	}
}

/* twdbSyncFortbattlePopupExternals */
function twdbSyncFortbattlePopupExternals(oursEnabled) {
	if (oursEnabled) {
		twdbMitigateFortbattlePopupExternalsBundle()
	} else {
		twdbRestoreFortbattlePopupExternals()
	}
}

/* twdbRegisterExternalMitigation(fortbattle_popup) */
twdbRegisterExternalMitigation("fortbattle_popup", twdbMitigateFortbattlePopupExternalsBundle)

/* twdbMitigateCemeteryCriticalsExternals */
function twdbMitigateCemeteryCriticalsExternals() {
	if (typeof twdbMitigateTwToolkitCriticalHits === "function") {
		twdbMitigateTwToolkitCriticalHits()
	}
	if (typeof twdbMitigateTwirEnhancedCemetery === "function") {
		twdbMitigateTwirEnhancedCemetery()
	}
}

/* twdbSyncCemeteryCriticalsExternals */
function twdbSyncCemeteryCriticalsExternals(oursEnabled) {
	if (typeof twdbSyncTwToolkitGatedPref === "function") {
		twdbSyncTwToolkitGatedPref("critical_hits", oursEnabled)
	}
	if (typeof twdbSyncTwirEnhancedCemetery === "function") {
		twdbSyncTwirEnhancedCemetery(oursEnabled)
	}
}

/* overwrites toolkit-only registration — also peels TWIR EnhancedCemeteryWindow */
twdbRegisterExternalMitigation("fortbattle_cemetery_criticals", twdbMitigateCemeteryCriticalsExternals)

/* twdbMitigateAllianceJoinDateExternals */
function twdbMitigateAllianceJoinDateExternals() {
	if (typeof twdbMitigateTwirEnhanceAllianceWindow === "function") {
		twdbMitigateTwirEnhanceAllianceWindow()
	}
}

/* twdbSyncAllianceJoinDateExternals */
function twdbSyncAllianceJoinDateExternals(oursEnabled) {
	if (typeof twdbSyncTwirEnhanceAllianceWindow === "function") {
		twdbSyncTwirEnhanceAllianceWindow(oursEnabled)
	}
}

/* twdbRegisterExternalMitigation(alliance_join_date) */
twdbRegisterExternalMitigation("alliance_join_date", twdbMitigateAllianceJoinDateExternals)

/* twdbMitigateBuildClothesExternals */
function twdbMitigateBuildClothesExternals() {
	if (typeof twdbMitigateTwirBestClothes4Build === "function") {
		twdbMitigateTwirBestClothes4Build()
	}
}

/* twdbSyncBuildClothesExternals */
function twdbSyncBuildClothesExternals(oursEnabled) {
	if (typeof twdbSyncTwirBestClothes4Build === "function") {
		twdbSyncTwirBestClothes4Build(oursEnabled)
	}
}

/* twdbRegisterExternalMitigation(build_clothes) */
twdbRegisterExternalMitigation("build_clothes", twdbMitigateBuildClothesExternals)

/* twdbMitigateSortedPlayerTitlesExternals */
function twdbMitigateSortedPlayerTitlesExternals() {
	if (typeof twdbMitigateTwirSortedPlayerTitles === "function") {
		twdbMitigateTwirSortedPlayerTitles()
	}
}

/* twdbSyncSortedPlayerTitlesExternals */
function twdbSyncSortedPlayerTitlesExternals(oursEnabled) {
	if (typeof twdbSyncTwirSortedPlayerTitles === "function") {
		twdbSyncTwirSortedPlayerTitles(oursEnabled)
	}
}

/* twdbRegisterExternalMitigation(sorted_player_titles) */
twdbRegisterExternalMitigation("sorted_player_titles", twdbMitigateSortedPlayerTitlesExternals)

/* twdbMitigateQuestRewardOptionsGridExternals */
function twdbMitigateQuestRewardOptionsGridExternals() {
	if (typeof twdbMitigateTwirFixQuestRewards === "function") {
		twdbMitigateTwirFixQuestRewards()
	}
}

/* twdbSyncQuestRewardOptionsGridExternals */
function twdbSyncQuestRewardOptionsGridExternals(oursEnabled) {
	if (typeof twdbSyncTwirFixQuestRewards === "function") {
		twdbSyncTwirFixQuestRewards(oursEnabled)
	}
}

/* twdbRegisterExternalMitigation(quest_reward_options_grid) */
twdbRegisterExternalMitigation(
	"quest_reward_options_grid",
	twdbMitigateQuestRewardOptionsGridExternals
)

/* twdbMitigateAutoDepositExternals */
function twdbMitigateAutoDepositExternals() {
	twdbMitigateEssentialsMarketMessage()
	twdbMitigateClothcacheBankingAutoHometown()
}

/* twdbSyncAutoDepositExternals */
function twdbSyncAutoDepositExternals(oursEnabled) {
	twdbSyncEssentialsMarketMessage(oursEnabled)
	if (oursEnabled) {
		twdbMitigateClothcacheBankingAutoHometown()
	} else {
		twdbRestoreClothcacheBankingAutoHometown()
	}
}

/* twdbBuildSettingConflictIndex() — after all gate consts (shared/clothcache/twir/essentials/…) */
twdbBuildSettingConflictIndex()

;(function () {
	try {
		const __fn = eval("twdbMitigateClothcacheMiniChatTabs")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateClothcacheMiniChatTabs", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateClothcacheMinimapBundle")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateClothcacheMinimapBundle", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbStripClothcacheMinimapInputHandlers")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbStripClothcacheMinimapInputHandlers", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbStripClothcacheDelegatedMinimapHandlers")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbStripClothcacheDelegatedMinimapHandlers", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateClothcacheFortbattleBetterControlButtons")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateClothcacheFortbattleBetterControlButtons", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateClothcacheFortbattleBetterControlButtonsBundle")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateClothcacheFortbattleBetterControlButtonsBundle", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateClothcacheFortbattlePopupMove")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateClothcacheFortbattlePopupMove", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateClothcacheNotificationsMaxCount")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateClothcacheNotificationsMaxCount", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateClothcachePrebattleCenter")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateClothcachePrebattleCenter", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbPeelClothcachePrebattleScroll")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbPeelClothcachePrebattleScroll", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbPeelClothcacheTelegramHeadRulesFromStyleHack")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbPeelClothcacheTelegramHeadRulesFromStyleHack", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbEnsureClothcacheRecruitLoaderSafety")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbEnsureClothcacheRecruitLoaderSafety", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbScheduleClothcacheSlashCoexistence")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbScheduleClothcacheSlashCoexistence", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbStripClothcacheOnlyChatOperations")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbStripClothcacheOnlyChatOperations", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheAvoidNuggets")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheAvoidNuggets", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheDailyTasksWarning")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheDailyTasksWarning", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheEventCurrencyClickSendAll")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheEventCurrencyClickSendAll", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheFortbattleBetterControlButtons")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheFortbattleBetterControlButtons", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheFortbattleChatHealth")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheFortbattleChatHealth", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheFortbattlePopupMove")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheFortbattlePopupMove", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheFriendrequestCounter")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheFriendrequestCounter", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheFriendslistWindow")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheFriendslistWindow", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheItemusageinfo")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheItemusageinfo", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheJobShowCollectibles")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheJobShowCollectibles", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheJobwindowShowLuck")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheJobwindowShowLuck", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheMarketSellstat")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheMarketSellstat", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheMiscProfileTextClick")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheMiscProfileTextClick", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheQuestTrackerWarning")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheQuestTrackerWarning", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheRecruitingWindow")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheRecruitingWindow", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheSheriffMinbounty")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheSheriffMinbounty", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheTaskqueueFavicon")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheTaskqueueFavicon", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheTaskqueueLogs")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheTaskqueueLogs", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheUnreadTelegramsHighlightSetting")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheUnreadTelegramsHighlightSetting", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheVipendtimeShow")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheVipendtimeShow", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheWofOktoberfestSpeedup")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheWofOktoberfestSpeedup", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncClothcacheWofRewardsCount")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncClothcacheWofRewardsCount", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncTelegramBbCodesClothcacheHeadPeel")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncTelegramBbCodesClothcacheHeadPeel", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbTelegramHeadLayoutClothcachePeelOn")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbTelegramHeadLayoutClothcachePeelOn", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncFortbattlePrebattleCenter")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncFortbattlePrebattleCenter", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateEssentialsEquipManagerPlus")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateEssentialsEquipManagerPlus", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbNeutralizeEssentialsPortedRuntimeHooks")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbNeutralizeEssentialsPortedRuntimeHooks", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbRemoveWorkNotificationsClearConflicts")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbRemoveWorkNotificationsClearConflicts", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncEssentialsEquipManagerPlus")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncEssentialsEquipManagerPlus", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateTwirShopCollectionBadges")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateTwirShopCollectionBadges", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateTwirFbCharIcons")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateTwirFbCharIcons", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateTwirFbCharIconsBundle")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateTwirFbCharIconsBundle", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbMitigateFortbattleChatTopicExternalsBundle")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbMitigateFortbattleChatTopicExternalsBundle", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbRestoreFortbattleChatTopicExternals")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbRestoreFortbattleChatTopicExternals", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncTwirFbCharIcons")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncTwirFbCharIcons", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncFortbattleChatTopic")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncFortbattleChatTopic", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncTwirEnhanceRecruitlistDedupe")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncTwirEnhanceRecruitlistDedupe", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbRestoreTwirEnhanceRecruitlistDedupe")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbRestoreTwirEnhanceRecruitlistDedupe", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncTownwindowAllianceExternals")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncTownwindowAllianceExternals", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncProfileCraftPointsExternals")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncProfileCraftPointsExternals", __fn)
		}
	} catch (_e) {}
	try {
		const __fn = eval("twdbSyncFortbattlePopupExternals")
		if (typeof __fn === "function") {
			TWDB.Compat.install("twdbSyncFortbattlePopupExternals", __fn)
		}
	} catch (_e) {}
	TWDB.Compat.markPackLoaded("features")
})()
