// src/index.jsx
import * as SDK5 from "@hermes/plugin-sdk";
import { jsx as jsx3 } from "react/jsx-runtime";

// src/HaloWindow.jsx
import * as SDK3 from "@hermes/plugin-sdk";
import { createElement, memo, useCallback as useCallback2, useEffect as useEffect3, useLayoutEffect, useMemo as useMemo2, useRef as useRef3, useState as useState3 } from "react";

// src/format.js
var TOOL_META = {
  terminal: ["Terminal", "terminal"],
  computer_use: ["Desktop", "monitor"],
  screen: ["Screen", "monitor"],
  bash: ["Terminal", "terminal"],
  shell: ["Terminal", "terminal"],
  read_file: ["Read", "file"],
  write_file: ["Write", "pencil"],
  patch: ["Edit", "pencil"],
  apply_patch: ["Edit", "pencil"],
  web_search: ["Search", "search"],
  web_extract: ["Read page", "globe"],
  browser_exec: ["Browser", "globe"],
  browser_navigate: ["Browser", "globe"],
  firecrawl_scrape: ["Scrape", "globe"],
  firecrawl_search: ["Search", "search"],
  todo_list: ["Plan", "checklist"],
  todo: ["Plan", "checklist"],
  clarify: ["Question", "sparkles"],
  delegate_task: ["Delegate", "sparkles"],
  vision_analyze: ["Look", "image"],
  image_generate: ["Image", "image"],
  skill_view: ["Skill", "sparkles"],
  skill_manage: ["Skill", "sparkles"],
  memory: ["Memory", "pencil"],
  session_search: ["Recall", "search"]
};
function toolMeta(name) {
  const key = String(name || "").toLowerCase();
  const hit = TOOL_META[key];
  if (hit) {
    return { icon: hit[1], label: hit[0] };
  }
  const clean = key.replace(/^mcp__?/, "").replace(/[_-]+/g, " ").trim();
  return {
    icon: key.includes("search") ? "search" : key.includes("file") ? "file" : key.includes("browser") ? "globe" : "terminal",
    label: clean ? clean.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 22) : "Tool"
  };
}
function toolDetail({ args, context, name, summary, text }) {
  const value = args && typeof args === "object" ? args : {};
  const candidates = [
    summary,
    context,
    value.command,
    value.query,
    value.pattern,
    value.path,
    value.file_path,
    value.url,
    value.prompt,
    value.question,
    value.text,
    text
  ];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return tidy(candidate);
    }
  }
  return "";
}
function tidy(value, max = 160) {
  const oneLine = String(value).replace(/\s+/g, " ").trim();
  return oneLine.length > max ? `${oneLine.slice(0, max - 1)}\u2026` : oneLine;
}
function elapsed(since, now = Date.now()) {
  const seconds = Math.max(0, Math.floor((now - since) / 1e3));
  if (seconds < 60) {
    return `0:${String(seconds).padStart(2, "0")}`;
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
  }
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
function ago(ts, now = Date.now()) {
  if (!ts) {
    return "";
  }
  const stamp = ts > 1e12 ? ts : ts * 1e3;
  const seconds = Math.max(0, Math.floor((now - stamp) / 1e3));
  if (seconds < 45) return "just now";
  if (seconds < 90) return "1m ago";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
function modelLabel(model) {
  const raw = String(model || "").trim();
  if (!raw) {
    return "";
  }
  const tail = raw.split("/").filter(Boolean).at(-1) || raw;
  return tail.replace(/[:@].*$/, "").slice(0, 26);
}
function profileLabel(profile) {
  const raw = String(profile || "").trim();
  if (!raw || raw.toLowerCase() === "default") {
    return "Hermes";
  }
  return raw.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
function normalizeText(value) {
  return String(value || "").toLowerCase().replace(/\s+/g, " ").trim().slice(0, 280);
}

// src/icons.jsx
import { jsx, jsxs } from "react/jsx-runtime";
var PATHS = {
  plus: "M8 3.25v9.5M3.25 8h9.5",
  close: "M4 4l8 8M12 4l-8 8",
  "chevron-down": "M4 6.5l4 4 4-4",
  "chevron-up": "M4 9.5l4-4 4 4",
  "chevron-left": "M9.5 4l-4 4 4 4",
  "chevron-right": "M6.5 4l4 4-4 4",
  maximize: "M6 2.75H2.75V6M10 2.75h3.25V6M6 13.25H2.75V10M10 13.25h3.25V10",
  minimize: "M2.75 6H6V2.75M13.25 6H10V2.75M2.75 10H6v3.25M13.25 10H10v3.25",
  "arrow-up": "M8 13V3M3.75 7.25L8 3l4.25 4.25",
  stop: "M4.25 4.25h7.5v7.5h-7.5z",
  external: "M9.5 3h3.5v3.5M13 3L7.5 8.5M11.5 9.75v2.5a1 1 0 01-1 1h-7a1 1 0 01-1-1v-7a1 1 0 011-1h2.5",
  terminal: "M3 4.25l3.5 3.5L3 11.25M8.5 11.75h4.5",
  file: "M9 2.75H4.5a1 1 0 00-1 1v8.5a1 1 0 001 1h7a1 1 0 001-1V6.25L9 2.75zM9 2.75v3.5h3.5",
  folder: "M2.5 4.5a1 1 0 011-1h3l1.5 1.5h5a1 1 0 011 1v6.5a1 1 0 01-1 1h-9a1 1 0 01-1-1z",
  pencil: "M11.4 2.9l1.7 1.7-7.6 7.6-2.2.5.5-2.2 7.6-7.6zM10 4.3l1.7 1.7",
  globe: "M8 14A6 6 0 108 2a6 6 0 000 12zM2.4 6h11.2M2.4 10h11.2M8 2c1.8 1.7 2.7 3.8 2.7 6S9.8 12.3 8 14C6.2 12.3 5.3 10.2 5.3 8S6.2 3.7 8 2z",
  search: "M7.1 12.2a5.1 5.1 0 100-10.2 5.1 5.1 0 000 10.2zM10.9 10.9l2.6 2.6",
  checklist: "M2.75 4.25l1.5 1.5 2.5-2.5M2.75 10.75l1.5 1.5 2.5-2.5M9.5 5h3.75M9.5 11.5h3.75",
  check: "M3 8.5l3.25 3.25L13 5",
  sparkles: "M8 2.5l1.1 3.1 3.1 1.1-3.1 1.1L8 11l-1.1-3.2L3.8 6.7l3.1-1.1L8 2.5zM12.5 10.25l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45L10.5 12.25l1.45-.55.55-1.45z",
  clock: "M8 14A6 6 0 108 2a6 6 0 000 12zM8 4.75V8l2.25 1.5",
  alert: "M8 5.5v3.25M8 11.4v.1M7.1 2.9L1.9 12a1 1 0 00.9 1.5h10.4a1 1 0 00.9-1.5L8.9 2.9a1 1 0 00-1.8 0z",
  pause: "M5.5 3.5v9M10.5 3.5v9",
  dots: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  pin: "M9.75 2.5l3.75 3.75-1.5 1.5-.25 2.5-2.5-2.5-4.5 4.5-.75-.75 4.5-4.5-2.5-2.5 2.5-.25 1.25-1.75z",
  image: "M2.75 4.25a1 1 0 011-1h8.5a1 1 0 011 1v7.5a1 1 0 01-1 1h-8.5a1 1 0 01-1-1v-7.5zM2.75 10l3-3 2.25 2.25 2-2 3.25 3.25M6 6.3h.01",
  message: "M2.75 4.4c0-.9.7-1.65 1.6-1.65h7.3c.9 0 1.6.74 1.6 1.65v4.8c0 .9-.7 1.65-1.6 1.65H7.4L3.9 13.4v-2.55h-.55c-.33 0-.6-.27-.6-.6V4.4z",
  monitor: "M2.5 3.25h11v7.5h-11zM6 13.25h4M8 10.75v2.5",
  pip: "M2.5 3.75h11v8.5h-11zM8.75 8.5h3.75v2.75H8.75z",
  video: "M2.5 4.25a1 1 0 011-1h6.5a1 1 0 011 1v7.5a1 1 0 01-1 1h-6.5a1 1 0 01-1-1zM11 6.5l2.5-1.5v6L11 9.5",
  refresh: "M13 8a5 5 0 11-1.45-3.5M13 2.6v3.1H9.9",
  copy: "M5.75 5.75h6.5a1 1 0 011 1v6.5a1 1 0 01-1 1h-6.5a1 1 0 01-1-1v-6.5a1 1 0 011-1zM3.75 10.25h-.5a1 1 0 01-1-1v-6a1 1 0 011-1h6a1 1 0 011 1v.5"
};
function Icon({ name, size = 16, className, style }) {
  const d = PATHS[name] || PATHS.dots;
  const filled = name === "stop" || name === "dots";
  return /* @__PURE__ */ jsx(
    "svg",
    {
      "aria-hidden": "true",
      className,
      fill: filled ? "currentColor" : "none",
      height: size,
      style,
      viewBox: "0 0 16 16",
      width: size,
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d,
          stroke: filled ? "none" : "currentColor",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          strokeWidth: name === "dots" ? 2.4 : 1.4
        }
      )
    }
  );
}
function Wave({ active = true, className }) {
  return /* @__PURE__ */ jsxs("span", { className, "data-active": active ? "true" : "false", "data-halo": "wave", children: [
    /* @__PURE__ */ jsx("i", {}),
    /* @__PURE__ */ jsx("i", {}),
    /* @__PURE__ */ jsx("i", {}),
    /* @__PURE__ */ jsx("i", {})
  ] });
}

// src/session.js
import * as SDK from "@hermes/plugin-sdk";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
var host2 = SDK.host;
var useValue2 = SDK.useValue;
var pluginCtx = null;
var fallbackAtom = (value) => typeof SDK.atom === "function" ? SDK.atom(value) : { get: () => value, listen: () => () => {
}, subscribe: () => () => {
} };
var NULL_ATOM = fallbackAtom(null);
var LOCAL_ATOM = fallbackAtom("local");
var FALSE_ATOM = fallbackAtom(false);
var EMPTY_ATOM = fallbackAtom("");
function setPluginContext(ctx3) {
  pluginCtx = ctx3;
}
function getPluginContext() {
  return pluginCtx;
}
var seq = 0;
var nextKey = (prefix) => `${prefix}${++seq}`;
var EMPTY = {
  messages: [],
  activity: null,
  statusText: "",
  todos: [],
  usage: null,
  info: {},
  loading: false,
  historyError: "",
  sending: false,
  error: "",
  turnStartedAt: null,
  runtimeId: null,
  sentInDraft: false
};
function appendText(messages, text) {
  const last = messages[messages.length - 1];
  if (last && last.role === "assistant" && last.streaming) {
    return [...messages.slice(0, -1), { ...last, text: last.text + text }];
  }
  return [...messages, { key: nextKey("m"), role: "assistant", text, streaming: true, startedAt: Date.now() }];
}
function sealStreaming(messages) {
  let changed = false;
  const next = messages.map((message) => {
    if (message.streaming) {
      changed = true;
      return { ...message, streaming: false };
    }
    return message;
  });
  return changed ? next : messages;
}
function normalizeHistory(list) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    if (!raw || typeof raw !== "object") {
      continue;
    }
    const role = raw.role;
    if (role !== "user" && role !== "assistant" && role !== "tool") {
      continue;
    }
    if (raw.display_kind === "hidden") {
      continue;
    }
    if (role === "tool") {
      out.push({
        key: nextKey("h"),
        role: "tool",
        name: raw.name || "tool",
        context: raw.context || "",
        args: raw.args || null,
        summary: raw.context || "",
        status: "done",
        toolId: raw.tool_call_id || nextKey("t")
      });
      continue;
    }
    const text = typeof raw.text === "string" ? raw.text : "";
    const hasDetail = raw.reasoning || raw.thinking || raw.reasoning_content;
    if (!text.trim() && !hasDetail) {
      continue;
    }
    out.push({
      key: nextKey("h"),
      role,
      text: text.trim() ? text : String(hasDetail || ""),
      ts: raw.timestamp,
      displayKind: raw.display_kind || "",
      seeded: true
    });
  }
  if (out.length > 90) {
    return { messages: out.slice(out.length - 90), trimmed: true };
  }
  return { messages: out, trimmed: false };
}
function hydrate(state, incoming, at) {
  const server = incoming.messages;
  const serverUserTexts = new Set(
    server.filter((message) => message.role === "user").slice(-6).map((message) => normalizeText(message.text))
  );
  const keptLocal = state.messages.filter((message) => {
    if (message.local && message.role === "user") {
      return !serverUserTexts.has(normalizeText(message.text));
    }
    if (message.streaming || message.status === "running") {
      return true;
    }
    return message.startedAt && message.startedAt > at;
  });
  const localTexts = new Set(keptLocal.filter((message) => message.role === "user").map((message) => normalizeText(message.text)));
  const merged = server.filter((message) => !(message.role === "user" && localTexts.has(normalizeText(message.text))));
  return {
    ...state,
    messages: [...merged, ...keptLocal],
    loading: false,
    historyError: "",
    trimmed: incoming.trimmed
  };
}
function reducer(state, action) {
  switch (action.type) {
    case "runtime": {
      if (state.runtimeId === action.runtimeId) {
        return state;
      }
      const keepDraft = state.runtimeId === null && state.sentInDraft;
      return {
        ...state,
        runtimeId: action.runtimeId,
        messages: keepDraft ? state.messages : [],
        loading: Boolean(action.runtimeId),
        historyError: "",
        error: "",
        activity: keepDraft ? state.activity : null,
        statusText: keepDraft ? state.statusText : "",
        sending: keepDraft ? state.sending : false,
        trimmed: false
      };
    }
    case "clear":
      return { ...EMPTY, runtimeId: null };
    case "hydrate":
      return hydrate(state, action.incoming, action.at);
    case "hydrateError":
      return { ...state, loading: false, historyError: action.error };
    case "user":
      return {
        ...state,
        error: "",
        sending: true,
        sentInDraft: state.runtimeId === null ? true : state.sentInDraft,
        turnStartedAt: action.at,
        messages: [
          ...state.messages,
          { key: nextKey("u"), role: "user", text: action.text, local: true, startedAt: action.at }
        ]
      };
    case "sendError":
      return {
        ...state,
        sending: false,
        error: action.error,
        messages: state.messages.map(
          (message) => message.key === action.key ? { ...message, failed: true } : message
        )
      };
    case "sendOk":
      return { ...state, sending: false };
    case "start":
      return {
        ...state,
        sending: false,
        error: "",
        activity: { kind: "thinking", text: "Thinking", since: Date.now() },
        turnStartedAt: state.turnStartedAt || Date.now(),
        messages: sealStreaming(state.messages)
      };
    case "delta": {
      const text = action.text;
      if (!text) {
        return state;
      }
      return {
        ...state,
        activity: { kind: "writing", text: "Writing", since: state.activity?.since || Date.now() },
        messages: appendText(state.messages, text)
      };
    }
    case "interim": {
      const text = action.text;
      if (!text) {
        return state;
      }
      const last = state.messages[state.messages.length - 1];
      if (action.alreadyStreamed && last && last.role === "assistant" && last.text.trim() === text.trim()) {
        return { ...state, messages: sealStreaming(state.messages) };
      }
      return {
        ...state,
        messages: [
          ...sealStreaming(state.messages),
          { key: nextKey("m"), role: "assistant", text, interim: true, startedAt: Date.now() }
        ]
      };
    }
    case "complete": {
      const text = typeof action.text === "string" ? action.text : "";
      const status = action.status || "complete";
      const lastLive = state.messages[state.messages.length - 1];
      const wasStreaming = Boolean(lastLive && lastLive.role === "assistant" && lastLive.streaming);
      const sealed = sealStreaming(state.messages);
      let messages = sealed;
      if (status !== "error") {
        if (wasStreaming && text) {
          messages = [...sealed.slice(0, -1), { ...sealed[sealed.length - 1], text, streaming: false }];
        } else if (!wasStreaming && text.trim()) {
          const needle = text.trim();
          const recent = sealed.slice(-6);
          const duplicate = recent.some(
            (message) => message.role === "assistant" && !message.interim && message.text.trim() === needle
          );
          if (!duplicate && needle !== (lastLive?.text || "").trim()) {
            messages = [...sealed, { key: nextKey("m"), role: "assistant", text, startedAt: Date.now() }];
          }
        }
      }
      return {
        ...state,
        messages,
        activity: null,
        statusText: "",
        sending: false,
        turnStartedAt: null,
        error: status === "error" ? action.error || "The turn ended with an error." : state.error
      };
    }
    case "toolStart": {
      const meta = toolMeta(action.name);
      return {
        ...state,
        activity: { kind: "tool", text: meta.label, tool: action.name, since: Date.now() },
        messages: [
          ...state.messages,
          {
            key: nextKey("t"),
            role: "tool",
            name: action.name,
            toolId: action.toolId || nextKey("id"),
            args: action.args,
            context: "",
            status: "running",
            startedAt: Date.now()
          }
        ]
      };
    }
    case "toolDone": {
      let index = -1;
      if (action.toolId) {
        index = state.messages.findIndex((message) => message.role === "tool" && message.toolId === action.toolId);
      }
      if (index < 0) {
        for (let i = state.messages.length - 1; i >= 0; i -= 1) {
          const message = state.messages[i];
          if (message.role === "tool" && message.status === "running" && message.name === action.name) {
            index = i;
            break;
          }
        }
      }
      const messages = index >= 0 ? state.messages.map(
        (message, i) => i === index ? {
          ...message,
          status: action.failed ? "failed" : "done",
          summary: action.summary || message.summary || "",
          duration: action.duration
        } : message
      ) : state.messages;
      return {
        ...state,
        messages,
        activity: { kind: "thinking", text: "Thinking", since: state.activity?.since || Date.now() }
      };
    }
    case "status":
      return {
        ...state,
        statusText: action.text || "",
        activity: action.text && state.turnStartedAt ? { kind: "status", text: action.text, since: Date.now() } : state.activity
      };
    case "todos":
      return { ...state, todos: action.todos || [] };
    case "usage":
      return { ...state, usage: action.usage || null };
    case "info":
      return { ...state, info: { ...state.info, ...action.info || {} } };
    case "stopRequested":
      return { ...state, activity: { kind: "stopping", text: "Stopping", since: Date.now() } };
    default:
      return state;
  }
}
function errorText(error) {
  const raw = error && typeof error === "object" && "message" in error ? error.message : String(error || "");
  return raw.replace(/^Error:\s*/, "").slice(0, 220);
}
function makeRpc(profile, connectionId) {
  return (method, params = {}) => {
    const active = String(host2.state.profile?.get?.() || "").trim();
    if (!profile || !active || profile === active) {
      return host2.request(method, params);
    }
    if (typeof host2.requestProfile !== "function") {
      return host2.request(method, params);
    }
    if (connectionId && connectionId !== "local") {
      return host2.requestProfile(
        {
          connectionId,
          mode: "remote",
          profile,
          targetProfile: profile
        },
        method,
        params
      );
    }
    return host2.requestProfile(profile, method, params);
  };
}
function useBotSession() {
  const runtimeId = useValue2(host2.state.focusedSessionId || NULL_ATOM);
  const storedId = useValue2(host2.state.focusedStoredSessionId || NULL_ATOM);
  const owner = useValue2(host2.state.focusedSessionOwner || NULL_ATOM);
  const focusedProfile = useValue2(host2.state.focusedSessionProfile || EMPTY_ATOM);
  const activeProfile = useValue2(host2.state.profile || EMPTY_ATOM);
  const activeConnection = useValue2(host2.state.connectionId || LOCAL_ATOM);
  const busy = useValue2(host2.state.busy || FALSE_ATOM);
  const focusedUsage = useValue2(host2.state.focusedUsage || NULL_ATOM);
  const activeModel = useValue2(host2.state.model || EMPTY_ATOM);
  const profile = String(owner?.profile || focusedProfile || activeProfile || "default").trim() || "default";
  const connectionId = String(owner?.connectionId || activeConnection || "local").trim();
  const [meta, setMeta] = useState({ model: "", title: "" });
  const [state, dispatch] = useReducer(reducer, EMPTY);
  const stateRef = useRef(state);
  stateRef.current = state;
  const runtimeRef = useRef(runtimeId);
  runtimeRef.current = runtimeId;
  const draftRef = useRef(null);
  const rpc = useMemo(() => makeRpc(profile, connectionId), [profile, connectionId]);
  useEffect(() => {
    let dead = false;
    if (!host2.profiles || typeof host2.profiles.list !== "function") {
      return void 0;
    }
    host2.profiles.list().then((response) => {
      if (dead) {
        return;
      }
      const row = (response?.profiles || []).find((item) => item.name === profile);
      if (row) {
        setMeta({
          model: String(row.model || ""),
          title: String(row.bot_title || row.display_name || "")
        });
      }
    }).catch(() => {
    });
    return () => {
      dead = true;
    };
  }, [profile]);
  const name = meta.title || profileLabel(profile);
  useEffect(() => {
    dispatch({ type: "runtime", runtimeId: runtimeId || null });
  }, [runtimeId]);
  useEffect(() => {
    if (!runtimeId) {
      return void 0;
    }
    let dead = false;
    const at = Date.now();
    rpc("session.history", { session_id: runtimeId }).then((payload) => {
      if (dead) {
        return;
      }
      const incoming = normalizeHistory(payload?.messages);
      dispatch({
        type: "hydrate",
        incoming,
        at
      });
    }).catch((error) => {
      if (!dead) {
        dispatch({ type: "hydrateError", error: errorText(error) });
      }
    });
    return () => {
      dead = true;
    };
  }, [runtimeId, rpc]);
  const refreshHistory = useCallback(
    (sid, at) => {
      window.setTimeout(() => {
        rpc("session.history", { session_id: sid }).then((payload) => {
          dispatch({ type: "hydrate", incoming: normalizeHistory(payload?.messages), at });
        }).catch(() => {
        });
      }, 140);
    },
    [rpc]
  );
  useEffect(() => {
    if (!pluginCtx || typeof pluginCtx.onEvent !== "function") {
      return void 0;
    }
    const accepts = (sid) => {
      const current = runtimeRef.current;
      if (current) {
        return sid === current;
      }
      if (draftRef.current && sid && Date.now() - draftRef.current < 45e3) {
        draftRef.current = null;
        return true;
      }
      return false;
    };
    const disposers = [
      pluginCtx.onEvent("message.start", (event) => {
        if (accepts(event.session_id)) {
          dispatch({ type: "start" });
          refreshHistory(event.session_id, Date.now());
        }
      }),
      pluginCtx.onEvent("message.delta", (event) => {
        if (accepts(event.session_id)) {
          dispatch({ type: "delta", text: event.payload?.text || "" });
        }
      }),
      pluginCtx.onEvent("message.interim", (event) => {
        if (accepts(event.session_id)) {
          dispatch({
            type: "interim",
            text: event.payload?.text || "",
            alreadyStreamed: event.payload?.already_streamed === true
          });
        }
      }),
      pluginCtx.onEvent("message.complete", (event) => {
        if (accepts(event.session_id)) {
          dispatch({
            type: "complete",
            text: event.payload?.text || "",
            status: event.payload?.status || "complete",
            error: event.payload?.error || ""
          });
        }
      }),
      pluginCtx.onEvent("tool.start", (event) => {
        if (accepts(event.session_id)) {
          dispatch({
            type: "toolStart",
            name: event.payload?.name || "tool",
            args: event.payload?.args || null,
            toolId: event.payload?.tool_id
          });
        }
      }),
      pluginCtx.onEvent("tool.complete", (event) => {
        if (accepts(event.session_id)) {
          const payload = event.payload || {};
          const failed = payload.status ? payload.status !== "complete" : false;
          dispatch({
            type: "toolDone",
            name: payload.name || "tool",
            toolId: payload.tool_id,
            summary: payload.summary || "",
            duration: payload.duration_s,
            failed
          });
        }
      }),
      pluginCtx.onEvent("status.update", (event) => {
        if (accepts(event.session_id)) {
          dispatch({ type: "status", text: event.payload?.text || event.payload?.kind || "" });
        }
      }),
      pluginCtx.onEvent("todo.updated", (event) => {
        if (accepts(event.session_id) && Array.isArray(event.payload?.todos)) {
          dispatch({ type: "todos", todos: event.payload.todos });
        }
      }),
      pluginCtx.onEvent("session.usage", (event) => {
        if (accepts(event.session_id)) {
          dispatch({ type: "usage", usage: event.payload || null });
        }
      }),
      pluginCtx.onEvent("session.info", (event) => {
        if (accepts(event.session_id)) {
          dispatch({ type: "info", info: event.payload || {} });
        }
      })
    ];
    return () => {
      for (const dispose of disposers) {
        try {
          dispose?.();
        } catch {
        }
      }
    };
  }, [refreshHistory]);
  const send = useCallback(
    async (text) => {
      const clean = String(text || "").trim();
      if (!clean) {
        return false;
      }
      const at = Date.now();
      const sentInDraft = !runtimeRef.current;
      if (sentInDraft) {
        draftRef.current = at;
      }
      dispatch({ type: "user", text: clean, at });
      let ok = false;
      try {
        ok = host2.composer.submit(storedId || null, clean) === true;
      } catch {
        ok = false;
      }
      if (!ok && runtimeRef.current) {
        try {
          await rpc("prompt.submit", { session_id: runtimeRef.current, text: clean, surface: "hud" });
          ok = true;
        } catch (error) {
          dispatch({
            type: "sendError",
            key: stateRef.current.messages[stateRef.current.messages.length - 1]?.key,
            error: `Could not send: ${errorText(error)}`
          });
          return false;
        }
      }
      if (!ok) {
        dispatch({
          type: "sendError",
          key: stateRef.current.messages[stateRef.current.messages.length - 1]?.key,
          error: "This chat is not open in the workspace yet. Open it there once, then try again."
        });
        return false;
      }
      dispatch({ type: "sendOk" });
      return true;
    },
    [rpc, storedId]
  );
  const stop = useCallback(async () => {
    if (!runtimeRef.current) {
      return;
    }
    dispatch({ type: "stopRequested" });
    try {
      await rpc("session.interrupt", { session_id: runtimeRef.current });
    } catch (error) {
      dispatch({ type: "sendError", error: `Could not stop: ${errorText(error)}` });
    }
  }, [rpc]);
  const clear = useCallback(() => {
    draftRef.current = null;
    dispatch({ type: "clear" });
  }, []);
  const openInWorkspace = useCallback(() => {
    try {
      if (storedId) {
        host2.openSession(storedId, {
          expectHistory: true,
          forceResume: true,
          profile: profile || null,
          tabTitle: name
        });
      } else {
        host2.newChat(profile || null);
      }
    } catch (error) {
      dispatch({ type: "sendError", error: `Could not open the chat: ${errorText(error)}` });
    }
  }, [storedId, profile, connectionId, name]);
  const usage = focusedUsage || state.usage;
  const model = state.info?.model || meta.model || activeModel || "";
  return {
    profile,
    name,
    connectionId,
    storedId,
    runtimeId,
    busy: Boolean(busy) || Boolean(state.activity) || state.messages.some((message) => message.streaming),
    model,
    usage,
    messages: state.messages,
    activity: state.activity,
    statusText: state.statusText,
    todos: state.todos,
    loading: state.loading,
    historyError: state.historyError,
    error: state.error,
    sending: state.sending,
    turnStartedAt: state.turnStartedAt,
    trimmed: state.trimmed,
    send,
    stop,
    clear,
    openInWorkspace
  };
}
function statusLine(session, now = Date.now()) {
  if (session.error) {
    return { tone: "error", text: "Needs attention" };
  }
  if (session.activity) {
    return {
      tone: "busy",
      text: session.activity.text || "Working",
      since: session.activity.since
    };
  }
  if (session.statusText) {
    return { tone: "busy", text: session.statusText };
  }
  if (session.busy) {
    return { tone: "busy", text: "Working", since: session.turnStartedAt };
  }
  const last = [...session.messages].reverse().find((message) => message.role === "assistant" && message.text);
  if (last) {
    return { tone: "idle", text: last.ts ? `Ready \xB7 ${ago(last.ts)}` : "Ready" };
  }
  return { tone: "idle", text: "Ready" };
}

// src/signal.js
import * as SDK2 from "@hermes/plugin-sdk";
var make = (value) => typeof SDK2.atom === "function" ? SDK2.atom(value) : {
  get: () => value,
  set: () => {
  },
  listen: () => () => {
  },
  subscribe: () => () => {
  }
};
var screenSignal = make(null);
var screenPhase = make("idle");
var screenCache = make({ frame: null, at: 0, phase: "idle" });

// src/store.js
var ctx = null;
function bindStore(context) {
  ctx = context;
}
var DEFAULTS = {
  w: 448,
  h: 600,
  right: 16,
  bottom: 44,
  compact: false,
  compactStyle: "monitor",
  dockSide: "right",
  snap: true
};
var LIMITS = {
  minW: 360,
  minH: 360,
  margin: 8,
  edge: 16
};
var finite = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
function loadLayout() {
  let raw = null;
  try {
    raw = ctx?.storage?.get("layout", null);
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULTS };
  }
  return {
    w: finite(raw.w, DEFAULTS.w),
    h: finite(raw.h, DEFAULTS.h),
    right: finite(raw.right, DEFAULTS.right),
    bottom: finite(raw.bottom, DEFAULTS.bottom),
    compact: raw.compact === true,
    compactStyle: raw.compactStyle === "pill" || raw.compactStyle === "rail" || raw.compactStyle === "peek" ? raw.compactStyle : "monitor",
    dockSide: raw.dockSide === "left" ? "left" : "right",
    snap: raw.snap !== false
  };
}
function saveLayout(layout) {
  try {
    ctx?.storage?.set("layout", layout);
  } catch {
  }
}
function loadHidden() {
  try {
    return ctx?.storage?.get("hidden", false) === true;
  } catch {
    return false;
  }
}
function saveHidden(hidden) {
  try {
    ctx?.storage?.set("hidden", hidden === true);
  } catch {
  }
}

// src/surfaces.js
import { useEffect as useEffect2, useRef as useRef2, useState as useState2 } from "react";
var FRAME_MS = 900;
var SCREEN_TOOL = /^(computer_use|screen|desktop|display)([._]|$)/i;
var ANSI = /\u001b(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007]*(?:\u0007|\u001b\\)|[@-_])/g;
var isScreenTool = (name) => SCREEN_TOOL.test(String(name || ""));
function stripAnsi(text) {
  return String(text || "").replace(ANSI, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}
function shortError(error) {
  const raw = error && typeof error === "object" && "message" in error ? error.message : String(error || "");
  return raw.replace(/^Error:\s*/, "").slice(0, 180);
}
function parseGeometry(geometry) {
  const match = /^(\d+)\s*[x×]\s*(\d+)$/.exec(String(geometry || "").trim());
  return match ? { w: Number(match[1]), h: Number(match[2]) } : null;
}
function useRealScreen({ profile, connectionId, active, retryKey }) {
  const [feed, setFeed] = useState2({ phase: "idle", frame: null, at: 0, size: null, error: "", since: null });
  useEffect2(() => {
    if (!active || !profile) {
      return void 0;
    }
    const rpc = makeRpc(profile, connectionId);
    let dead = false;
    let timer = null;
    const schedule = (ms) => {
      if (!dead) {
        timer = window.setTimeout(poll, ms);
      }
    };
    const preload = (url) => new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve({ w: image.naturalWidth, h: image.naturalHeight });
      image.onerror = () => resolve(null);
      image.src = url;
    });
    async function poll() {
      if (dead) {
        return;
      }
      try {
        const status = await rpc("display.status", { profile });
        if (dead) {
          return;
        }
        if (status && status.supported === false) {
          setFeed((current) => ({ ...current, phase: "unavailable", error: "This host does not support a bot desktop." }));
          schedule(12e3);
          return;
        }
        if (status && status.installed === false) {
          setFeed((current) => ({
            ...current,
            phase: "unavailable",
            error: "The desktop package is not installed for this profile."
          }));
          schedule(12e3);
          return;
        }
        const geometry = parseGeometry(status?.geometry);
        if (status && status.lease?.holder === "human") {
          setFeed((current) => ({
            ...current,
            phase: "paused",
            size: geometry || current.size,
            error: status.lease.reason || "You have control of this desktop."
          }));
          schedule(1400);
          return;
        }
        if (status && status.running === false) {
          if (status.blocker) {
            setFeed((current) => ({
              ...current,
              phase: current.frame ? "paused" : "waking",
              size: geometry || current.size,
              error: status.blocker
            }));
            schedule(3e3);
            return;
          }
          setFeed((current) => ({ ...current, phase: current.frame ? "paused" : "waking", size: geometry || current.size, error: "" }));
          try {
            await rpc("display.start", { profile });
          } catch (error) {
            if (!dead) {
              setFeed((current) => ({ ...current, phase: "unavailable", error: shortError(error) }));
              schedule(6e3);
            }
            return;
          }
          schedule(500);
          return;
        }
        const thumb = await rpc("display.thumbnail", { profile });
        if (dead) {
          return;
        }
        if (!thumb || thumb.suppressed) {
          setFeed((current) => ({ ...current, phase: "paused", error: thumb?.suppressed === "human_has_control" ? "You have control of this desktop." : "" }));
          schedule(1500);
          return;
        }
        const url = thumb.data_url || thumb.dataUrl || thumb.url;
        if (!url) {
          setFeed((current) => ({ ...current, phase: current.frame ? "paused" : "waking", size: geometry || current.size }));
          schedule(1e3);
          return;
        }
        const size = await preload(url) || geometry;
        if (dead) {
          return;
        }
        setFeed((current) => ({ phase: "live", frame: url, at: Date.now(), size, error: "", since: current.since || Date.now() }));
        schedule(FRAME_MS);
      } catch (error) {
        if (dead) {
          return;
        }
        const message = shortError(error);
        if (/not running|not started|no display|screen is stopped/i.test(message)) {
          setFeed((current) => ({ ...current, phase: current.frame ? "paused" : "waking", error: "" }));
          schedule(700);
          return;
        }
        const missing = /unknown method|not found|unsupported|not available|not installed/i.test(message);
        setFeed((current) => ({ ...current, phase: missing ? "unavailable" : "error", error: message }));
        schedule(missing ? 12e3 : 2200);
      }
    }
    poll();
    return () => {
      dead = true;
      window.clearTimeout(timer);
    };
  }, [active, profile, connectionId, retryKey]);
  return feed;
}
function useFixtureScreen(fixture, active) {
  const frames = Array.isArray(fixture.frames) ? fixture.frames : [];
  const [index, setIndex] = useState2(0);
  const [at, setAt] = useState2(() => Date.now());
  useEffect2(() => {
    if (!active || frames.length < 2) {
      return void 0;
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % frames.length);
      setAt(Date.now());
    }, FRAME_MS);
    return () => window.clearInterval(timer);
  }, [active, frames.length]);
  const frame = frames.length ? frames[index % frames.length] : fixture.frame || null;
  return {
    phase: fixture.phase || (frame ? "live" : "waking"),
    frame,
    at,
    size: fixture.size || { w: 1440, h: 900 },
    error: fixture.error || "",
    since: fixture.since || null
  };
}
var NO_FIXTURE = { phase: "idle", frame: null, size: null, error: "" };
function useScreenFeed({ profile, connectionId, active, fixture, retryKey = 0 }) {
  const real = useRealScreen({ profile, connectionId, active: active && !fixture, retryKey });
  const demo = useFixtureScreen(fixture || NO_FIXTURE, active && Boolean(fixture));
  return fixture ? demo : real;
}
function useConsoleFeed({ runtimeId, active, fixture }) {
  const [lines, setLines] = useState2([]);
  const [unread, setUnread] = useState2(0);
  useEffect2(() => {
    if (active) {
      setUnread(0);
    }
  }, [active]);
  useEffect2(() => {
    const ctx3 = getPluginContext();
    if (!ctx3?.onEvent || !runtimeId) {
      return void 0;
    }
    return ctx3.onEvent("agent.terminal.output", (event) => {
      if (event?.session_id !== runtimeId) {
        return;
      }
      const chunk = String(event.payload?.chunk || "");
      if (!chunk) {
        return;
      }
      const proc = String(event.payload?.process_id || "shell");
      setLines((current) => {
        const last = current[current.length - 1];
        if (last && last.proc === proc) {
          const text = (last.text + chunk).slice(-6e4);
          return [...current.slice(0, -1), { ...last, text, at: Date.now() }];
        }
        return [...current, { key: `${proc}:${Date.now()}`, proc, text: chunk.slice(-6e4), at: Date.now() }].slice(-60);
      });
      if (!active) {
        setUnread((count) => count + 1);
      }
    });
  }, [runtimeId, active]);
  if (fixture) {
    return { lines: fixture.lines || [], unread: 0, clear: () => {
    } };
  }
  return {
    lines,
    unread,
    clear: () => {
      setLines([]);
      setUnread(0);
    }
  };
}

// src/version.js
var BUILD = "v2.2.0";

// src/HaloWindow.jsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var clamp = (value, lo, hi) => Math.min(Math.max(value, lo), hi);
function markRender(name) {
  if (typeof window !== "undefined" && window.__HALO_COUNTS__) {
    window.__HALO_COUNTS__[name] = (window.__HALO_COUNTS__[name] || 0) + 1;
  }
}
var STARTERS = [
  { icon: "sparkles", text: "Plan my next step" },
  { icon: "terminal", text: "Write a quick script" },
  { icon: "globe", text: "Explain a concept" }
];
function orbColor(profile) {
  try {
    return typeof SDK3.profileColor === "function" ? SDK3.profileColor(profile) : "";
  } catch {
    return "";
  }
}
function Orb({ profile, name, size }) {
  const AgentOrb2 = SDK3.AgentOrb;
  if (AgentOrb2) {
    try {
      return /* @__PURE__ */ jsx2(AgentOrb2, { profile, size });
    } catch {
    }
  }
  return /* @__PURE__ */ jsx2("span", { className: "halo-orb-fallback", style: { width: size, height: size }, children: String(name || "H").slice(0, 1).toUpperCase() });
}
var Markdown = memo(function Markdown2({ text }) {
  const MessageTextContent2 = SDK3.MessageTextContent;
  if (MessageTextContent2) {
    try {
      return /* @__PURE__ */ jsx2("div", { className: "halo-md", children: /* @__PURE__ */ jsx2(MessageTextContent2, { text }) });
    } catch {
    }
  }
  return /* @__PURE__ */ jsx2("div", { className: "halo-md", style: { whiteSpace: "pre-wrap" }, children: text });
});
function splitTableRow(line) {
  return String(line).trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim().replace(/\*\*(.*?)\*\*/g, "$1").replace(/`(.*?)`/g, "$1"));
}
function docSegments(text) {
  const rawLines = String(text || "").split(/\r?\n/);
  const lines = [];
  for (const line of rawLines) {
    const previous = lines[lines.length - 1];
    if (previous && /^\s{2,}\S/.test(line) && /^\s*([-*+]|\d+\.)\s+/.test(previous) && !/^\s*\|/.test(line)) {
      lines[lines.length - 1] = `${previous.replace(/\s+$/, "")} ${line.trim()}`;
    } else {
      lines.push(line);
    }
  }
  const segments = [];
  let buffer = [];
  const flush = () => {
    if (buffer.length) {
      segments.push({ type: "md", text: buffer.join("\n") });
      buffer = [];
    }
  };
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const next = lines[index + 1];
    if (line.includes("|") && next && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(next)) {
      flush();
      const header = splitTableRow(line);
      const rows = [];
      index += 2;
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) {
        rows.push(splitTableRow(lines[index]));
        index += 1;
      }
      segments.push({ type: "table", header, rows });
      index -= 1;
      continue;
    }
    buffer.push(line);
  }
  flush();
  return segments;
}
var DocsMarkdown = memo(function DocsMarkdown2({ text }) {
  const segments = useMemo2(() => docSegments(text), [text]);
  return /* @__PURE__ */ jsx2(Fragment, { children: segments.map(
    (segment, index) => segment.type === "table" ? /* @__PURE__ */ jsx2("div", { className: "halo-doc-table-wrap", children: /* @__PURE__ */ jsxs2("table", { className: "halo-doc-table", children: [
      /* @__PURE__ */ jsx2("thead", { children: /* @__PURE__ */ jsx2("tr", { children: segment.header.map((cell, cellIndex) => /* @__PURE__ */ jsx2("th", { children: cell }, cellIndex)) }) }),
      /* @__PURE__ */ jsx2("tbody", { children: segment.rows.map((row, rowIndex) => /* @__PURE__ */ jsx2("tr", { children: segment.header.map((_, cellIndex) => /* @__PURE__ */ jsx2("td", { children: row[cellIndex] || "" }, cellIndex)) }, rowIndex)) })
    ] }) }, `table-${index}`) : /* @__PURE__ */ jsx2(Markdown, { text: segment.text }, `md-${index}`)
  ) });
});
var ToolRow = memo(function ToolRow2({ message }) {
  const meta = toolMeta(message.name);
  const detail = toolDetail(message);
  const running = message.status === "running";
  const failed = message.status === "failed";
  const state = running ? "running" : failed ? "failed" : "done";
  return /* @__PURE__ */ jsxs2("div", { className: "halo-tool", "data-state": state, title: detail || meta.label, children: [
    /* @__PURE__ */ jsx2("span", { className: "halo-tool-icon", children: /* @__PURE__ */ jsx2(Icon, { name: meta.icon, size: 12 }) }),
    /* @__PURE__ */ jsx2("span", { className: "halo-tool-name", children: meta.label }),
    detail ? /* @__PURE__ */ jsx2("span", { className: "halo-tool-detail", children: detail }) : /* @__PURE__ */ jsx2("span", { className: "halo-tool-detail" }),
    /* @__PURE__ */ jsx2("span", { className: "halo-tool-state", children: running ? /* @__PURE__ */ jsx2("i", { className: "halo-spin" }) : failed ? /* @__PURE__ */ jsx2(Icon, { className: "halo-fail", name: "alert", size: 11 }) : /* @__PURE__ */ jsx2(Icon, { className: "halo-check", name: "check", size: 12 }) })
  ] });
});
var Message = memo(function Message2({ message }) {
  if (message.role === "tool") {
    return /* @__PURE__ */ jsx2("div", { className: "halo-msg", "data-role": "tool", children: /* @__PURE__ */ jsx2(ToolRow, { message }) });
  }
  if (message.role === "user") {
    return /* @__PURE__ */ jsx2("div", { className: "halo-msg", "data-role": "user", children: /* @__PURE__ */ jsx2("div", { className: "halo-bubble", "data-failed": message.failed ? "true" : void 0, children: message.text }) });
  }
  if (!message.text.trim() && !message.streaming) {
    return null;
  }
  return /* @__PURE__ */ jsx2("div", { className: "halo-msg", "data-role": "assistant", children: /* @__PURE__ */ jsx2(Markdown, { text: message.text }) });
});
function Thinking({ label }) {
  return /* @__PURE__ */ jsxs2("div", { className: "halo-thinking", children: [
    /* @__PURE__ */ jsxs2("span", { className: "halo-dots", children: [
      /* @__PURE__ */ jsx2("i", {}),
      /* @__PURE__ */ jsx2("i", {}),
      /* @__PURE__ */ jsx2("i", {})
    ] }),
    /* @__PURE__ */ jsx2("span", { children: label || "Thinking" })
  ] });
}
function PlanStrip({ todos }) {
  const done = todos.filter((todo) => /^(completed|done)$/i.test(String(todo.status || ""))).length;
  const current = todos.find((todo) => /progress/i.test(String(todo.status || ""))) || todos.find((todo) => !/^(completed|done)$/i.test(String(todo.status || "")));
  const label = current ? current.content || current.task || current.text || "" : "";
  const pct = todos.length ? Math.round(done / todos.length * 100) : 0;
  return /* @__PURE__ */ jsxs2("div", { className: "halo-plan", title: label, children: [
    /* @__PURE__ */ jsxs2("span", { className: "halo-plan-count", children: [
      done,
      "/",
      todos.length
    ] }),
    /* @__PURE__ */ jsx2("span", { className: "halo-plan-label", children: label || "Plan" }),
    /* @__PURE__ */ jsx2("span", { className: "halo-plan-bar", children: /* @__PURE__ */ jsx2("i", { style: { width: `${pct}%` } }) })
  ] });
}
function Empty({ name, profile, onChip }) {
  return /* @__PURE__ */ jsxs2("div", { className: "halo-empty", children: [
    /* @__PURE__ */ jsx2("div", { className: "halo-empty-orb", children: /* @__PURE__ */ jsx2(Orb, { name, profile, size: 46 }) }),
    /* @__PURE__ */ jsxs2("h3", { children: [
      "Hey \u2014 I\u2019m ",
      name,
      "."
    ] }),
    /* @__PURE__ */ jsx2("p", { children: "Ask me anything. This window stays with you while you work." }),
    /* @__PURE__ */ jsx2("div", { className: "halo-starters", children: STARTERS.map((item) => /* @__PURE__ */ jsxs2("button", { className: "halo-starter", onClick: () => onChip(item.text), type: "button", children: [
      /* @__PURE__ */ jsx2(Icon, { className: "halo-starter-icon", name: item.icon, size: 13 }),
      /* @__PURE__ */ jsx2("span", { children: item.text }),
      /* @__PURE__ */ jsx2(Icon, { className: "halo-starter-chev", name: "chevron-right", size: 11 })
    ] }, item.text)) })
  ] });
}
var TABS = [
  { id: "chat", label: "Chat", icon: "message" },
  { id: "screen", label: "Screen", icon: "monitor" },
  { id: "console", label: "Console", icon: "terminal" },
  { id: "docs", label: "Docs", icon: "file" },
  { id: "preview", label: "Preview", icon: "globe" }
];
var TAB_PREF = {
  screen: { w: 820, h: 650 },
  console: { w: 620, h: 540 },
  docs: { w: 760, h: 700 },
  preview: { w: 720, h: 600 }
};
function useNow(active) {
  const [now, setNow] = useState3(() => Date.now());
  useEffect3(() => {
    if (!active) {
      return void 0;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1e3);
    return () => window.clearInterval(timer);
  }, [active]);
  return now;
}
function normalizeUrl(raw) {
  const text = String(raw || "").trim();
  if (!text) {
    return "";
  }
  if (/^(https?|file):\/\//i.test(text)) {
    return text;
  }
  if (text.startsWith("/")) {
    return text;
  }
  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(text)) {
    return `http://${text}`;
  }
  if (/^[\w.-]+\.[a-z]{2,}(:\d+)?(\/|$)/i.test(text)) {
    return `https://${text}`;
  }
  return text;
}
function isVideoUrl(raw) {
  return /\.(mp4|webm|m4v|mov|ogv)(?:[?#]|$)/i.test(String(raw || ""));
}
function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) {
    return `${value} B`;
  }
  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(value < 10 * 1024 ? 1 : 0)} KB`;
  }
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}
function lineTone(row) {
  const text = String(row);
  if (/(^|\s)(error|failed|failure|traceback|exception|✗)/i.test(text)) {
    return "bad";
  }
  if (/(^|\s)(ok|pass|passed|done|success|complete|✓)/i.test(text)) {
    return "ok";
  }
  if (/^\s*(\$|>|#|❯)\s/.test(text)) {
    return "cmd";
  }
  return "";
}
var ScreenPanel = memo(function ScreenPanel2({
  profile,
  connectionId,
  active,
  fixture,
  retryKey,
  session,
  auto,
  onAuto,
  onRetry
}) {
  markRender("screen");
  const feed = useScreenFeed({ profile, connectionId, active, fixture, retryKey });
  const stageRef = useRef3(null);
  const [zoom, setZoom] = useState3(false);
  const now = useNow(feed.phase === "live");
  useEffect3(() => {
    if (screenPhase.get() !== feed.phase) {
      screenPhase.set(feed.phase);
    }
    const cached = screenCache.get();
    if (!cached || cached.frame !== feed.frame || cached.phase !== feed.phase || cached.at !== feed.at) {
      screenCache.set({ frame: feed.frame || null, at: feed.at || 0, phase: feed.phase });
    }
  }, [feed.phase, feed.frame, feed.at]);
  const live = feed.phase === "live";
  const age = live && feed.at ? Math.max(0, Math.round((now - feed.at) / 1e3)) : 0;
  const running = [...session.messages].reverse().find((message) => message.role === "tool" && message.status === "running");
  const toolLine = running ? `${toolMeta(running.name).label}${running.startedAt ? ` \xB7 ${elapsed(running.startedAt)}` : ""}` : session.activity?.text || (session.busy ? "Working" : "Idle");
  const label = { live: "LIVE", waking: "WAKING", paused: "PAUSED", error: "LOST", unavailable: "OFFLINE", idle: "READY" }[feed.phase] || "READY";
  const toggleZoom = useCallback2(() => {
    setZoom((current) => {
      const next = !current;
      window.requestAnimationFrame(() => {
        const element = stageRef.current;
        if (element && next) {
          element.scrollLeft = Math.max(0, (element.scrollWidth - element.clientWidth) / 2);
          element.scrollTop = Math.max(0, (element.scrollHeight - element.clientHeight) / 2);
        }
      });
      return next;
    });
  }, []);
  const detail = feed.phase === "waking" ? "First boot can take a few seconds." : feed.phase === "paused" ? feed.error || "The preview pauses while a human has control of this desktop." : feed.phase === "error" || feed.phase === "unavailable" ? feed.error || "The desktop feed stopped answering." : feed.phase === "idle" ? "This tab fills as soon as the bot\u2019s desktop is running." : "";
  return /* @__PURE__ */ jsxs2("div", { className: "halo-screen", children: [
    /* @__PURE__ */ jsxs2("div", { className: "halo-screen-bar", children: [
      /* @__PURE__ */ jsxs2("span", { className: "halo-live", "data-phase": feed.phase, children: [
        /* @__PURE__ */ jsx2("i", {}),
        /* @__PURE__ */ jsx2("span", { children: label })
      ] }),
      /* @__PURE__ */ jsxs2("span", { className: "halo-screen-name", children: [
        session.name,
        "\u2019s desktop"
      ] }),
      live ? /* @__PURE__ */ jsxs2("span", { className: "halo-screen-age", children: [
        age,
        "s ago"
      ] }) : null,
      /* @__PURE__ */ jsx2("span", { className: "halo-screen-spacer" }),
      /* @__PURE__ */ jsxs2("span", { className: "halo-zoomset", role: "group", "aria-label": "Zoom", children: [
        /* @__PURE__ */ jsx2("button", { "data-on": zoom ? "false" : "true", onClick: () => setZoom(false), type: "button", children: "Fit" }),
        /* @__PURE__ */ jsx2("button", { "data-on": zoom ? "true" : "false", onClick: toggleZoom, type: "button", children: "100%" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs2(
      "div",
      {
        className: "halo-screen-stage",
        "data-phase": feed.phase,
        "data-zoom": zoom ? "true" : "false",
        onDoubleClick: toggleZoom,
        ref: stageRef,
        children: [
          feed.frame ? /* @__PURE__ */ jsx2("img", { alt: "", className: "halo-screen-img", draggable: false, src: feed.frame }) : null,
          /* @__PURE__ */ jsx2("span", { className: "halo-screen-shade" }),
          feed.phase !== "live" ? /* @__PURE__ */ jsxs2("div", { className: "halo-screen-veil", children: [
            feed.phase === "waking" ? /* @__PURE__ */ jsx2("span", { className: "halo-screen-spinner" }) : null,
            /* @__PURE__ */ jsx2("b", { children: feed.phase === "waking" ? "Waking the desktop" : feed.phase === "paused" ? "Preview paused" : feed.phase === "unavailable" ? "No desktop to show" : feed.phase === "error" ? "Screen lost" : "Screen ready" }),
            /* @__PURE__ */ jsx2("p", { children: detail }),
            feed.phase === "error" || feed.phase === "unavailable" ? /* @__PURE__ */ jsx2("button", { className: "halo-screen-retry", onClick: onRetry, type: "button", children: "Try again" }) : null
          ] }) : null,
          /* @__PURE__ */ jsxs2("div", { className: "halo-screen-hud", children: [
            /* @__PURE__ */ jsx2("span", { className: "halo-screen-tool", children: live ? toolLine : "\u2014" }),
            /* @__PURE__ */ jsx2("span", { className: "halo-screen-fps", children: live ? zoom ? "100% \xB7 scroll to pan" : "1 fps" : "" })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs2("div", { className: "halo-screen-foot", children: [
      /* @__PURE__ */ jsxs2("label", { className: "halo-switch", children: [
        /* @__PURE__ */ jsx2("input", { checked: auto, onChange: (event) => onAuto(event.target.checked), type: "checkbox" }),
        /* @__PURE__ */ jsx2("i", {}),
        /* @__PURE__ */ jsx2("span", { children: "Pop out when a bot uses its screen" })
      ] }),
      /* @__PURE__ */ jsx2("span", { className: "halo-screen-note", children: "Read-only" })
    ] })
  ] });
});
var ConsolePanel = memo(function ConsolePanel2({ feed, session }) {
  const scrollRef = useRef3(null);
  const [atBottom, setAtBottom] = useState3(true);
  const [copied, setCopied] = useState3(false);
  const lines = feed.lines || [];
  const blocks = useMemo2(
    () => lines.map((line) => ({
      ...line,
      rows: stripAnsi(line.text).split("\n").filter(Boolean)
    })),
    [lines]
  );
  useEffect3(() => {
    const element = scrollRef.current;
    if (element && atBottom) {
      element.scrollTop = element.scrollHeight;
    }
  }, [lines, atBottom]);
  const onScroll = useCallback2(() => {
    const element = scrollRef.current;
    if (element) {
      setAtBottom(element.scrollHeight - element.scrollTop - element.clientHeight < 40);
    }
  }, []);
  const copy = useCallback2(async () => {
    try {
      await navigator.clipboard.writeText(lines.map((line) => stripAnsi(line.text)).join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
    }
  }, [lines]);
  return /* @__PURE__ */ jsxs2("div", { className: "halo-console", children: [
    /* @__PURE__ */ jsxs2("div", { className: "halo-console-bar", children: [
      /* @__PURE__ */ jsxs2("span", { className: "halo-console-title", children: [
        /* @__PURE__ */ jsx2(Icon, { name: "terminal", size: 11 }),
        /* @__PURE__ */ jsx2("span", { children: "Terminal output" })
      ] }),
      /* @__PURE__ */ jsxs2("span", { className: "halo-console-state", "data-live": session.busy ? "true" : "false", children: [
        /* @__PURE__ */ jsx2("i", {}),
        /* @__PURE__ */ jsx2("span", { children: session.busy ? "streaming" : "idle" })
      ] }),
      /* @__PURE__ */ jsx2("span", { className: "halo-console-spacer" }),
      lines.length ? /* @__PURE__ */ jsx2("button", { className: "halo-console-btn", onClick: () => void copy(), type: "button", children: copied ? "Copied" : "Copy" }) : null,
      lines.length ? /* @__PURE__ */ jsx2("button", { className: "halo-console-btn", onClick: feed.clear, type: "button", children: "Clear" }) : null
    ] }),
    /* @__PURE__ */ jsx2("div", { className: "halo-console-scroll", onScroll, ref: scrollRef, children: blocks.length ? blocks.map((line) => /* @__PURE__ */ jsxs2("div", { className: "halo-console-block", children: [
      /* @__PURE__ */ jsxs2("div", { className: "halo-console-proc", children: [
        /* @__PURE__ */ jsx2("i", {}),
        /* @__PURE__ */ jsx2("span", { children: line.proc })
      ] }),
      line.rows.map((row, index) => /* @__PURE__ */ jsx2("pre", { className: "halo-console-line", "data-tone": lineTone(row), children: row }, index))
    ] }, line.key)) : /* @__PURE__ */ jsxs2("div", { className: "halo-console-empty", children: [
      /* @__PURE__ */ jsx2("span", { className: "halo-console-empty-icon", children: /* @__PURE__ */ jsx2(Icon, { name: "terminal", size: 16 }) }),
      /* @__PURE__ */ jsx2("b", { children: "No terminal output yet" }),
      /* @__PURE__ */ jsxs2("p", { children: [
        "When ",
        session.name,
        " runs a command, the output streams here \u2014 read-only, no shell to break."
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs2("div", { className: "halo-console-foot", children: [
      /* @__PURE__ */ jsx2("span", { children: "Console \xB7 read-only" }),
      /* @__PURE__ */ jsx2("span", { className: "halo-console-spacer" }),
      /* @__PURE__ */ jsx2("span", { children: "agent.terminal.output" })
    ] }),
    !atBottom && lines.length ? /* @__PURE__ */ jsx2(
      "button",
      {
        className: "halo-console-jump",
        onClick: () => {
          const element = scrollRef.current;
          if (element) {
            element.scrollTop = element.scrollHeight;
            setAtBottom(true);
          }
        },
        type: "button",
        children: "Latest"
      }
    ) : null
  ] });
});
var DocsPanel = memo(function DocsPanel2({ onPreview, session }) {
  const inputRef = useRef3(null);
  const scrollRef = useRef3(null);
  const [doc, setDoc] = useState3(null);
  const [raw, setRaw] = useState3(false);
  const [error, setError] = useState3("");
  const [drag, setDrag] = useState3(false);
  const [more, setMore] = useState3(false);
  const load = useCallback2(async (file) => {
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      setDoc({ name: file.name, size: file.size, text });
      setError("");
    } catch {
      setError("Could not read that file.");
    }
  }, []);
  const onDrop = useCallback2(
    (event) => {
      event.preventDefault();
      setDrag(false);
      load(event.dataTransfer?.files?.[0]);
    },
    [load]
  );
  useEffect3(() => {
    if (!doc) {
      setMore(false);
      return void 0;
    }
    const element = scrollRef.current;
    if (!element) {
      return void 0;
    }
    const update = () => setMore(element.scrollHeight - element.scrollTop - element.clientHeight > 24);
    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(element);
    if (element.firstElementChild) {
      observer?.observe(element.firstElementChild);
    }
    return () => observer?.disconnect();
  }, [doc, raw]);
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      className: "halo-docs",
      "data-doc": doc ? "true" : "false",
      "data-drag": drag ? "true" : "false",
      onDragEnter: (event) => {
        event.preventDefault();
        setDrag(true);
      },
      onDragLeave: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDrag(false);
        }
      },
      onDragOver: (event) => event.preventDefault(),
      onDrop,
      children: [
        /* @__PURE__ */ jsx2(
          "input",
          {
            accept: ".md,.markdown,.mdx,.txt,.json,.csv,.log,.yaml,.yml,.toml,.html,.css,.js,.ts,.tsx,.py,.sh",
            "aria-label": "Choose a document",
            hidden: true,
            onChange: (event) => {
              load(event.target.files?.[0]);
              event.target.value = "";
            },
            ref: inputRef,
            type: "file"
          }
        ),
        doc ? /* @__PURE__ */ jsxs2(Fragment, { children: [
          /* @__PURE__ */ jsxs2("div", { className: "halo-docs-bar", children: [
            /* @__PURE__ */ jsxs2("span", { className: "halo-docs-file", children: [
              /* @__PURE__ */ jsx2(Icon, { name: "file", size: 12 }),
              /* @__PURE__ */ jsx2("b", { children: doc.name }),
              /* @__PURE__ */ jsx2("span", { children: formatBytes(doc.size) })
            ] }),
            /* @__PURE__ */ jsx2("span", { className: "halo-docs-spacer" }),
            /* @__PURE__ */ jsxs2("div", { className: "halo-docs-seg", role: "group", "aria-label": "Document view", children: [
              /* @__PURE__ */ jsx2("button", { "data-on": raw ? "false" : "true", onClick: () => setRaw(false), type: "button", children: "Rendered" }),
              /* @__PURE__ */ jsx2("button", { "data-on": raw ? "true" : "false", onClick: () => setRaw(true), type: "button", children: "Source" })
            ] }),
            /* @__PURE__ */ jsx2("button", { className: "halo-preview-btn", onClick: () => inputRef.current?.click(), title: "Open another file", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "folder", size: 12 }) }),
            /* @__PURE__ */ jsx2("button", { className: "halo-docs-clear", onClick: () => setDoc(null), title: "Close document", type: "button", children: "Clear" })
          ] }),
          /* @__PURE__ */ jsx2(
            "div",
            {
              className: "halo-docs-scroll",
              onScroll: (event) => {
                const element = event.currentTarget;
                setMore(element.scrollHeight - element.scrollTop - element.clientHeight > 24);
              },
              ref: scrollRef,
              children: /* @__PURE__ */ jsx2("div", { className: "halo-docs-body", children: raw ? /* @__PURE__ */ jsx2("pre", { className: "halo-docs-source", children: doc.text }) : /* @__PURE__ */ jsx2(DocsMarkdown, { text: doc.text }) })
            }
          ),
          more ? /* @__PURE__ */ jsxs2(
            "button",
            {
              className: "halo-docs-more",
              onClick: () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
              type: "button",
              children: [
                "More ",
                /* @__PURE__ */ jsx2(Icon, { name: "chevron-down", size: 10 })
              ]
            }
          ) : null,
          /* @__PURE__ */ jsxs2("div", { className: "halo-docs-foot", children: [
            /* @__PURE__ */ jsx2("span", { children: "Local document" }),
            /* @__PURE__ */ jsx2("span", { className: "halo-docs-spacer" }),
            /* @__PURE__ */ jsxs2("span", { children: [
              doc.text.split(/\r?\n/).length.toLocaleString(),
              " lines \xB7 read-only"
            ] })
          ] })
        ] }) : /* @__PURE__ */ jsxs2("div", { className: "halo-docs-empty", children: [
          /* @__PURE__ */ jsx2("span", { className: "halo-docs-empty-icon", children: /* @__PURE__ */ jsx2(Icon, { name: "file", size: 19 }) }),
          /* @__PURE__ */ jsx2("b", { children: "Open a doc right here" }),
          /* @__PURE__ */ jsx2("p", { children: "Drop a Markdown or text file, or choose one. It stays on this machine \u2014 nothing is uploaded." }),
          /* @__PURE__ */ jsx2("button", { className: "halo-docs-pick", onClick: () => inputRef.current?.click(), type: "button", children: "Choose a file" }),
          /* @__PURE__ */ jsx2("span", { className: "halo-docs-hint", children: ".md \xB7 .txt \xB7 .json \xB7 .log" }),
          /* @__PURE__ */ jsx2("button", { className: "halo-docs-web", onClick: onPreview, type: "button", children: "Web doc instead? Open Preview" })
        ] }),
        error ? /* @__PURE__ */ jsx2("span", { className: "halo-docs-error", children: error }) : null,
        drag ? /* @__PURE__ */ jsx2("span", { className: "halo-docs-drop", children: "Drop to open" }) : null
      ]
    }
  );
});
var PreviewPanel = memo(function PreviewPanel2({ active = true, initial, session }) {
  const stored = (() => {
    try {
      return getPluginContext()?.storage?.get("preview-target", "") || "";
    } catch {
      return "";
    }
  })();
  const [value, setValue] = useState3(() => initial || stored);
  const [target, setTarget] = useState3(() => initial || stored);
  const [nonce, setNonce] = useState3(0);
  const [pip, setPip] = useState3(false);
  const videoRef = useRef3(null);
  const isElectron = typeof window !== "undefined" && (Boolean(window.hermesDesktop) || /Electron/i.test(navigator.userAgent));
  const video = isVideoUrl(target);
  const pipSupported = typeof document !== "undefined" && Boolean(document.pictureInPictureEnabled) && typeof HTMLVideoElement !== "undefined";
  const open = useCallback2((raw) => {
    const next = normalizeUrl(raw);
    if (!next) {
      return;
    }
    setValue(next);
    setTarget(next);
    setPip(false);
    try {
      getPluginContext()?.storage?.set("preview-target", next);
    } catch {
    }
  }, []);
  const reload = useCallback2(() => {
    setPip(false);
    setNonce((count) => count + 1);
  }, []);
  const togglePip = useCallback2(async () => {
    const element = videoRef.current;
    if (!element || !pipSupported) {
      return;
    }
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await element.requestPictureInPicture();
      }
    } catch {
    }
  }, [pipSupported]);
  useEffect3(() => {
    if (!active && !pip) {
      videoRef.current?.pause();
    }
  }, [active, pip]);
  return /* @__PURE__ */ jsxs2("div", { className: "halo-preview", children: [
    /* @__PURE__ */ jsxs2(
      "form",
      {
        className: "halo-preview-bar",
        onSubmit: (event) => {
          event.preventDefault();
          open(value);
        },
        children: [
          /* @__PURE__ */ jsx2(Icon, { className: "halo-preview-globe", name: "globe", size: 12 }),
          /* @__PURE__ */ jsx2(
            "input",
            {
              "aria-label": "Preview URL",
              className: "halo-preview-input",
              onChange: (event) => setValue(event.target.value),
              placeholder: "Paste a URL \u2014 a local app, a doc, a dashboard\u2026",
              spellCheck: false,
              value
            }
          ),
          /* @__PURE__ */ jsx2("button", { className: "halo-preview-open", disabled: !value.trim(), type: "submit", children: "Open" }),
          /* @__PURE__ */ jsx2("button", { className: "halo-preview-btn", disabled: !target, onClick: reload, title: "Reload", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "refresh", size: 12 }) }),
          video ? /* @__PURE__ */ jsxs2(
            "button",
            {
              className: "halo-preview-btn halo-preview-pip",
              "data-on": pip ? "true" : "false",
              disabled: !pipSupported,
              onClick: () => void togglePip(),
              title: pipSupported ? "Picture in picture" : "Picture in picture is not available here",
              type: "button",
              children: [
                /* @__PURE__ */ jsx2(Icon, { name: "pip", size: 12 }),
                /* @__PURE__ */ jsx2("span", { children: "PiP" })
              ]
            }
          ) : null,
          /* @__PURE__ */ jsx2(
            "button",
            {
              className: "halo-preview-btn",
              disabled: !target,
              onClick: () => window.open(target, "_blank", "noopener,noreferrer"),
              title: "Open in a window",
              type: "button",
              children: /* @__PURE__ */ jsx2(Icon, { name: "external", size: 12 })
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx2("div", { className: "halo-preview-stage", children: target ? video ? /* @__PURE__ */ jsxs2("div", { className: "halo-video-wrap", children: [
      /* @__PURE__ */ jsx2(
        "video",
        {
          className: "halo-video",
          controls: true,
          onEnterPictureInPicture: () => setPip(true),
          onLeavePictureInPicture: () => setPip(false),
          playsInline: true,
          preload: "metadata",
          ref: videoRef,
          src: target
        },
        `video-${nonce}`
      ),
      /* @__PURE__ */ jsxs2("span", { className: "halo-video-badge", children: [
        /* @__PURE__ */ jsx2(Icon, { name: "video", size: 11 }),
        "Inline video"
      ] })
    ] }) : isElectron ? createElement("webview", {
      allowpopups: "true",
      className: "halo-preview-frame",
      key: `webview-${nonce}`,
      partition: "persist:halo-preview",
      src: target
    }) : /* @__PURE__ */ jsx2(
      "iframe",
      {
        className: "halo-preview-frame",
        referrerPolicy: "no-referrer",
        sandbox: "allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads",
        src: target,
        title: "Halo preview"
      },
      `iframe-${nonce}`
    ) : /* @__PURE__ */ jsxs2("div", { className: "halo-preview-empty", children: [
      /* @__PURE__ */ jsx2("span", { className: "halo-preview-empty-icon", children: /* @__PURE__ */ jsx2(Icon, { name: "globe", size: 18 }) }),
      /* @__PURE__ */ jsx2("b", { children: "Any surface, beside your work" }),
      /* @__PURE__ */ jsx2("p", { children: "Paste a URL to a local app, a dashboard, or a doc. An mp4 link plays inline and can pop into picture-in-picture." }),
      /* @__PURE__ */ jsx2("div", { className: "halo-preview-chips", children: ["http://localhost:3000", "http://localhost:8000", "https://hermes-agent.nousresearch.com/docs"].map((url) => /* @__PURE__ */ jsx2("button", { onClick: () => open(url), type: "button", children: url.replace(/^https?:\/\//, "") }, url)) })
    ] }) }),
    /* @__PURE__ */ jsxs2("div", { className: "halo-preview-foot", children: [
      /* @__PURE__ */ jsx2("span", { children: target ? video ? "Video surface" : "Web surface" : `${session.name} \xB7 no target` }),
      /* @__PURE__ */ jsx2("span", { className: "halo-preview-spacer" }),
      video && pip ? /* @__PURE__ */ jsx2("span", { className: "halo-preview-live", children: "PiP open" }) : null,
      target ? /* @__PURE__ */ jsx2("button", { onClick: () => window.open(target, "_blank", "noopener,noreferrer"), type: "button", children: "Can\u2019t embed? Open \u2197" }) : null
    ] })
  ] });
});
function equal(a, b) {
  return Boolean(a && b && a.w === b.w && a.h === b.h && a.right === b.right && a.bottom === b.bottom);
}
function clampGeo(geo, stage) {
  const topGuard = stage.top || 0;
  const maxW = Math.max(240, stage.w - LIMITS.edge * 2);
  const maxH = Math.max(240, stage.h - topGuard - LIMITS.edge * 2);
  const w = clamp(geo.w, Math.min(LIMITS.minW, maxW), maxW);
  const h = clamp(geo.h, Math.min(LIMITS.minH, maxH), maxH);
  const right = clamp(geo.right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin));
  const bottom = clamp(geo.bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin));
  return { w, h, right, bottom };
}
function layoutStyle(stage, geo) {
  return {
    left: Math.round(stage.w - geo.right - geo.w),
    top: Math.round(stage.h - geo.bottom - geo.h),
    width: Math.round(geo.w),
    height: Math.round(geo.h)
  };
}
function snapGeometry(geo, stage, enabled) {
  if (!enabled) {
    return geo;
  }
  const maxRight = Math.max(LIMITS.margin, stage.w - geo.w - LIMITS.margin);
  const maxBottom = Math.max(LIMITS.margin, stage.h - geo.h - (stage.top || 0) - LIMITS.margin);
  const threshold = 22;
  return {
    ...geo,
    right: geo.right <= threshold ? LIMITS.margin : geo.right >= maxRight - threshold ? maxRight : geo.right,
    bottom: geo.bottom <= threshold ? LIMITS.margin : geo.bottom >= maxBottom - threshold ? maxBottom : geo.bottom
  };
}
function LiveElapsed({ since }) {
  const [, force] = useState3(0);
  useEffect3(() => {
    if (!since) {
      return void 0;
    }
    const timer = window.setInterval(() => force((tick) => (tick + 1) % 1e5), 1e3);
    return () => window.clearInterval(timer);
  }, [since]);
  return since ? /* @__PURE__ */ jsxs2("span", { className: "halo-elapsed", children: [
    "\xB7 ",
    elapsed(since)
  ] }) : null;
}
var CompactRail = memo(function CompactRail2({ busy, onExpand, peek = false, session, side = "right" }) {
  markRender("rail");
  return /* @__PURE__ */ jsxs2("button", { "aria-label": "Open Halo", className: "halo-rail", onClick: onExpand, title: "Open Halo", type: "button", children: [
    /* @__PURE__ */ jsx2("span", { className: "halo-rail-orb", children: /* @__PURE__ */ jsx2(Orb, { name: session.name, profile: session.profile, size: 26 }) }),
    /* @__PURE__ */ jsx2("span", { className: "halo-rail-name", children: session.name }),
    /* @__PURE__ */ jsxs2("span", { className: "halo-rail-state", children: [
      /* @__PURE__ */ jsx2("i", { "data-tone": busy ? "busy" : "idle" }),
      /* @__PURE__ */ jsx2("span", { children: busy ? "Working" : "Ready" })
    ] }),
    /* @__PURE__ */ jsx2("span", { className: "halo-rail-open", children: /* @__PURE__ */ jsx2(Icon, { name: side === "left" ? "chevron-right" : "chevron-left", size: 11 }) }),
    peek ? /* @__PURE__ */ jsxs2("span", { "aria-hidden": "true", className: "halo-peek-grip", children: [
      /* @__PURE__ */ jsx2("span", { className: "halo-peek-avatar", children: /* @__PURE__ */ jsx2(Orb, { name: session.name, profile: session.profile, size: 13 }) }),
      /* @__PURE__ */ jsx2("i", { "data-tone": busy ? "busy" : "idle" }),
      /* @__PURE__ */ jsx2(Icon, { className: "halo-peek-arrow", name: side === "left" ? "chevron-right" : "chevron-left", size: 10 })
    ] }) : null
  ] });
});
var CompactMonitor = memo(function CompactMonitor2({ busy, onExpand, session }) {
  markRender("monitor");
  const cached = SDK3.useValue(screenCache);
  const frame = cached?.frame || null;
  const status = busy ? "Working" : frame ? "Screen" : "Ready";
  const badge = busy ? "working" : frame ? "screen" : "ready";
  return /* @__PURE__ */ jsxs2("div", { className: "halo-monitor", children: [
    /* @__PURE__ */ jsxs2("div", { className: "halo-monitor-screen", "data-busy": busy ? "true" : "false", children: [
      frame ? /* @__PURE__ */ jsx2("img", { alt: "", className: "halo-monitor-frame", decoding: "async", draggable: false, src: frame }) : /* @__PURE__ */ jsx2("span", { className: "halo-monitor-boot", children: /* @__PURE__ */ jsx2(Orb, { name: session.name, profile: session.profile, size: 30 }) }),
      /* @__PURE__ */ jsx2("span", { className: "halo-monitor-glare" }),
      /* @__PURE__ */ jsxs2("span", { className: "halo-monitor-badge", children: [
        /* @__PURE__ */ jsx2("i", { "data-tone": badge }),
        badge
      ] }),
      busy ? /* @__PURE__ */ jsx2("span", { className: "halo-monitor-progress" }) : null
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "halo-monitor-chin", children: [
      /* @__PURE__ */ jsx2("span", { className: "halo-monitor-cam" }),
      /* @__PURE__ */ jsx2("span", { className: "halo-monitor-name", children: session.name }),
      /* @__PURE__ */ jsx2("span", { className: "halo-monitor-status", children: status }),
      /* @__PURE__ */ jsx2("button", { className: "halo-monitor-expand", "data-halo-no-drag": "", onClick: onExpand, title: "Open Halo", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "maximize", size: 11 }) })
    ] }),
    /* @__PURE__ */ jsx2("span", { className: "halo-monitor-neck" }),
    /* @__PURE__ */ jsx2("span", { className: "halo-monitor-base" })
  ] });
});
function HaloView({ session, onHide, defaultTab = "chat", preview }) {
  markRender("card");
  const layerRef = useRef3(null);
  const cardRef = useRef3(null);
  const scrollRef = useRef3(null);
  const inputRef = useRef3(null);
  const menuRef = useRef3(null);
  const [stage, setStage] = useState3({ w: 0, h: 0, top: 0 });
  const [geo, setGeo] = useState3(() => loadLayout());
  const [compact, setCompact] = useState3(() => loadLayout().compact === true);
  const [compactStyle, setCompactStyleState] = useState3(() => loadLayout().compactStyle);
  const [dockSide, setDockSide] = useState3(() => loadLayout().dockSide);
  const [dockHint, setDockHint] = useState3(null);
  const [snap, setSnap] = useState3(() => loadLayout().snap);
  const [focus, setFocus] = useState3(false);
  const [dragging, setDragging] = useState3(false);
  const [live, setLive] = useState3(false);
  const [value, setValue] = useState3("");
  const [atBottom, setAtBottom] = useState3(true);
  const [tab, setTab] = useState3(defaultTab);
  const [flash, setFlash] = useState3(false);
  const [retryKey, setRetryKey] = useState3(0);
  const [pageHidden, setPageHidden] = useState3(false);
  const [menu, setMenu] = useState3(false);
  const [previewReady, setPreviewReady] = useState3(defaultTab === "preview" || Boolean(preview));
  const [docsReady, setDocsReady] = useState3(defaultTab === "docs");
  const [auto, setAuto] = useState3(() => {
    try {
      return getPluginContext()?.storage?.get("auto-screen", true) !== false;
    } catch {
      return true;
    }
  });
  const drag = useRef3(null);
  const resize = useRef3(null);
  const suppressClick = useRef3(false);
  const geoRef = useRef3(geo);
  const tabRef = useRef3(defaultTab);
  const tabGeos = useRef3({});
  const seenSignal = useRef3(0);
  const booted = useRef3(false);
  geoRef.current = geo;
  const signal = SDK3.useValue(screenSignal);
  const screenPhaseValue = SDK3.useValue(screenPhase);
  const status = statusLine(session);
  const busy = Boolean(session.busy);
  const measure = useCallback2(() => {
    const element = layerRef.current;
    if (!element) {
      return;
    }
    const rect = element.getBoundingClientRect();
    const top = Math.max(rect.top, 40);
    const w = Math.max(280, window.innerWidth - rect.left);
    const h = Math.max(280, window.innerHeight - rect.top);
    setStage((current) => current.w === w && current.h === h && current.top === top ? current : { w, h, top });
  }, []);
  useLayoutEffect(() => {
    measure();
    const element = layerRef.current;
    const observer = element && typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);
  useEffect3(() => {
    if (!stage.w || !stage.h) {
      return;
    }
    setGeo((current) => {
      const next = clampGeo(current, stage);
      return equal(current, next) ? current : next;
    });
  }, [stage.w, stage.h]);
  const focusBounds = tab === "screen" ? { w: 1120, h: 834 } : tab === "preview" ? { w: 1040, h: 800 } : tab === "docs" ? { w: 880, h: 800 } : tab === "console" ? { w: 920, h: 780 } : { w: 676, h: 848 };
  const focusSize = {
    w: Math.min(focusBounds.w, Math.max(LIMITS.minW, stage.w - LIMITS.edge * 2)),
    h: Math.min(focusBounds.h, Math.max(LIMITS.minH, stage.h - (stage.top || 0) - LIMITS.edge * 2)),
    right: LIMITS.edge,
    bottom: LIMITS.edge
  };
  const compactGeo = (() => {
    const topGuard = stage.top || 0;
    const monitor = compactStyle === "monitor";
    const rail = compactStyle === "rail";
    const peek = compactStyle === "peek";
    const docked = rail || peek;
    const maxW = Math.max(160, stage.w - LIMITS.edge * 2);
    const w = docked ? 64 : monitor ? clamp(196, 160, maxW) : clamp(
      Math.min(Math.max(300, geo.w), 380),
      Math.min(LIMITS.minW, stage.w - LIMITS.edge * 2),
      Math.max(280, stage.w - LIMITS.edge * 2)
    );
    const h = docked ? 148 : monitor ? 168 : 66;
    const right = docked ? dockSide === "left" ? Math.max(0, stage.w - w) : 0 : clamp(geo.right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin));
    const bottom = docked ? clamp(Math.round((stage.h - h - topGuard) / 2), LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin)) : clamp(geo.bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin));
    return { w, h, right, bottom };
  })();
  const effective = compact ? compactGeo : clampGeo(focus ? focusSize : geo, stage);
  const persist = useCallback2(
    (next, overrides = {}) => {
      setGeo(next);
      saveLayout({ ...next, compact, compactStyle, dockSide, snap, ...overrides });
    },
    [compact, compactStyle, dockSide, snap]
  );
  const setCompactStyle = useCallback2(
    (next) => {
      setCompactStyleState(next);
      saveLayout({ ...geoRef.current, compact, compactStyle: next, dockSide, snap });
    },
    [compact, dockSide, snap]
  );
  const setSnapMode = useCallback2(
    (next) => {
      setSnap(next);
      saveLayout({ ...geoRef.current, compact, compactStyle, dockSide, snap: next });
    },
    [compact, compactStyle, dockSide]
  );
  const dockRail = useCallback2(() => {
    setCompactStyleState("rail");
    setCompact(true);
    saveLayout({ ...geoRef.current, compact: true, compactStyle: "rail", dockSide, snap });
  }, [dockSide, snap]);
  const peekToEdge = useCallback2(
    (side = dockSide) => {
      setDockSide(side);
      setCompactStyleState("peek");
      setCompact(true);
      saveLayout({ ...geoRef.current, compact: true, compactStyle: "peek", dockSide: side, snap });
    },
    [dockSide, snap]
  );
  const setAutoMode = useCallback2((next) => {
    setAuto(next);
    try {
      getPluginContext()?.storage?.set("auto-screen", next);
    } catch {
    }
  }, []);
  const screenFixture = session.__fixture ? session.screen : null;
  const consoleFixture = session.__fixture ? session.console : null;
  const consoleFeed = useConsoleFeed({
    runtimeId: session.runtimeId,
    active: tab === "console" && !compact,
    fixture: consoleFixture
  });
  useEffect3(() => {
    const onVisibility = () => setPageHidden(Boolean(document.hidden));
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  const selectTab = useCallback2(
    (next) => {
      if (tabRef.current === next) {
        return;
      }
      const from = tabRef.current;
      tabGeos.current[from] = geoRef.current;
      tabRef.current = next;
      setTab(next);
      if (next === "preview") {
        setPreviewReady(true);
      }
      if (next === "docs") {
        setDocsReady(true);
      }
      const pref = TAB_PREF[next];
      let target = geoRef.current;
      if (next === "chat") {
        target = tabGeos.current.chat || geoRef.current;
      } else if (pref) {
        target = { ...target, w: Math.max(target.w, pref.w), h: Math.max(target.h, pref.h) };
      }
      const clamped = clampGeo(target, stage);
      if (!equal(clamped, geoRef.current)) {
        setGeo(clamped);
        saveLayout({ ...clamped, compact, compactStyle, dockSide, snap });
      }
    },
    [compact, compactStyle, dockSide, stage, snap]
  );
  useEffect3(() => {
    if (booted.current || !stage.w || !stage.h) {
      return;
    }
    booted.current = true;
    const pref = TAB_PREF[tabRef.current];
    if (!pref) {
      return;
    }
    const clamped = clampGeo(
      { ...geoRef.current, w: Math.max(geoRef.current.w, pref.w), h: Math.max(geoRef.current.h, pref.h) },
      stage
    );
    if (!equal(clamped, geoRef.current)) {
      persist(clamped);
    }
  }, [stage.w, stage.h, persist]);
  const setCompactMode = useCallback2(
    (next) => {
      setCompact(next);
      saveLayout({ ...geoRef.current, compact: next, compactStyle, dockSide, snap });
      if (!next) {
        window.setTimeout(() => inputRef.current?.focus(), 220);
      }
    },
    [compactStyle, dockSide, snap]
  );
  const selectTabRef = useRef3(null);
  selectTabRef.current = selectTab;
  useEffect3(() => {
    if (!signal || !signal.at || signal.at <= seenSignal.current) {
      return;
    }
    seenSignal.current = signal.at;
    if (compact) {
      setCompactMode(false);
    }
    selectTabRef.current?.("screen");
    setFlash(true);
    window.setTimeout(() => setFlash(false), 1200);
  }, [signal, compact, setCompactMode]);
  const onHeadPointerDown = useCallback2(
    (event) => {
      if (event.button !== 0 || event.target.closest("[data-halo-no-drag],button,input,textarea,a,label")) {
        return;
      }
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        right: effective.right,
        bottom: effective.bottom,
        dx: 0,
        dy: 0,
        moved: false
      };
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setDragging(true);
    },
    [effective.right, effective.bottom]
  );
  const onHeadPointerMove = useCallback2(
    (event) => {
      const started = drag.current;
      if (!started) {
        return;
      }
      const maxRight = Math.max(LIMITS.margin, stage.w - effective.w - LIMITS.margin);
      const maxBottom = Math.max(LIMITS.margin, stage.h - effective.h - (stage.top || 0) - LIMITS.margin);
      const right = clamp(started.right - (event.clientX - started.x), LIMITS.margin, maxRight);
      const bottom = clamp(started.bottom - (event.clientY - started.y), LIMITS.margin, maxBottom);
      const dx = started.right - right;
      const dy = started.bottom - bottom;
      started.dx = dx;
      started.dy = dy;
      started.moved = started.moved || Math.abs(event.clientX - started.x) + Math.abs(event.clientY - started.y) > 3;
      if (cardRef.current) {
        cardRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
      const leftDistance = Math.max(0, stage.w - right - effective.w);
      const rightDistance = Math.max(0, right);
      setDockHint(rightDistance <= 34 ? "right" : leftDistance <= 34 ? "left" : null);
    },
    [effective.w, effective.h, stage.w, stage.h]
  );
  const endDrag = useCallback2(
    (event) => {
      const started = drag.current;
      drag.current = null;
      setDragging(false);
      if (!started) {
        return;
      }
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      if (cardRef.current) {
        cardRef.current.style.transform = "";
      }
      if (started.moved) {
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 0);
        const nextRight = started.right - started.dx;
        const nextBottom = started.bottom - started.dy;
        const leftDistance = Math.max(0, stage.w - nextRight - effective.w);
        const rightDistance = Math.max(0, nextRight);
        if (Math.min(leftDistance, rightDistance) <= 42) {
          peekToEdge(leftDistance < rightDistance ? "left" : "right");
          setDockHint(null);
          return;
        }
        persist(snapGeometry({ ...geoRef.current, right: nextRight, bottom: nextBottom }, stage, snap));
      }
      setDockHint(null);
    },
    [effective.w, peekToEdge, persist, snap, stage]
  );
  const toggleFocus = useCallback2(() => {
    if (compact) {
      setCompactMode(false);
    }
    setFocus((current) => !current);
    setLive(true);
    window.setTimeout(() => setLive(false), 230);
  }, [compact, setCompactMode]);
  useEffect3(() => {
    if (!menu) {
      return void 0;
    }
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setMenu(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [menu]);
  useEffect3(() => {
    const onKeyDown2 = (event) => {
      if (event.defaultPrevented) {
        return;
      }
      if (event.key === "Escape") {
        if (menu) {
          setMenu(false);
          event.preventDefault();
          return;
        }
        if (focus) {
          setFocus(false);
          event.preventDefault();
          return;
        }
        setCompactMode(!compact);
        event.preventDefault();
        return;
      }
      const target = event.target;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (typing) {
        return;
      }
      if (event.altKey && ["1", "2", "3", "4", "5"].includes(event.key)) {
        event.preventDefault();
        if (compact) {
          setCompactMode(false);
        }
        selectTab(TABS[Number(event.key) - 1].id);
        return;
      }
      if (event.altKey && event.key === "Enter") {
        event.preventDefault();
        toggleFocus();
      }
    };
    window.addEventListener("keydown", onKeyDown2);
    return () => window.removeEventListener("keydown", onKeyDown2);
  }, [compact, focus, menu, selectTab, setCompactMode, toggleFocus]);
  const onHeadClick = useCallback2(
    (event) => {
      if (suppressClick.current || event.target.closest("[data-halo-no-drag],button,input,label,a,textarea")) {
        return;
      }
      if (compact) {
        setCompactMode(false);
      }
    },
    [compact, setCompactMode]
  );
  const startResize = useCallback2(
    (edge) => (event) => {
      if (event.button !== 0) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      resize.current = {
        edge,
        x: event.clientX,
        y: event.clientY,
        w: effective.w,
        h: effective.h,
        right: effective.right,
        bottom: effective.bottom
      };
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setLive(true);
    },
    [effective]
  );
  const onResizeMove = useCallback2(
    (event) => {
      const started = resize.current;
      if (!started) {
        return;
      }
      const edge = started.edge;
      const dx = event.clientX - started.x;
      const dy = event.clientY - started.y;
      const maxW = Math.max(LIMITS.minW, stage.w - LIMITS.edge * 2);
      const maxH = Math.max(LIMITS.minH, stage.h - LIMITS.edge * 2);
      let w = started.w;
      let h = started.h;
      let right = started.right;
      let bottom = started.bottom;
      if (edge.includes("e")) {
        w = clamp(started.w + dx, Math.min(LIMITS.minW, maxW), maxW);
        right = started.right - (w - started.w);
      }
      if (edge.includes("w")) {
        w = clamp(started.w - dx, Math.min(LIMITS.minW, maxW), maxW);
        right = started.right;
      }
      if (edge.includes("s")) {
        h = clamp(started.h + dy, Math.min(LIMITS.minH, maxH), maxH);
        bottom = started.bottom - (h - started.h);
      }
      if (edge.includes("n")) {
        h = clamp(started.h - dy, Math.min(LIMITS.minH, maxH), maxH);
        bottom = started.bottom;
      }
      right = clamp(right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin));
      bottom = clamp(bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - (stage.top || 0) - LIMITS.margin));
      started.next = { w, h, right, bottom };
      if (cardRef.current) {
        cardRef.current.style.width = `${Math.round(w)}px`;
        cardRef.current.style.height = `${Math.round(h)}px`;
        cardRef.current.style.left = `${Math.round(stage.w - right - w)}px`;
        cardRef.current.style.top = `${Math.round(stage.h - bottom - h)}px`;
      }
    },
    [stage.w, stage.h]
  );
  const endResize = useCallback2(
    (event) => {
      const started = resize.current;
      resize.current = null;
      setLive(false);
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      if (!started?.next) {
        return;
      }
      setFocus(false);
      persist(started.next);
    },
    [persist]
  );
  const last = session.messages[session.messages.length - 1];
  const streamLength = last && last.text ? last.text.length : 0;
  const messageCount = session.messages.length;
  useEffect3(() => {
    setAtBottom(true);
  }, [session.runtimeId]);
  useEffect3(() => {
    const element = scrollRef.current;
    if (!element || !atBottom) {
      return;
    }
    element.scrollTop = element.scrollHeight;
  }, [messageCount, streamLength, atBottom, busy, session.loading]);
  const onScroll = useCallback2(() => {
    const element = scrollRef.current;
    if (!element) {
      return;
    }
    setAtBottom(element.scrollHeight - element.scrollTop - element.clientHeight < 64);
  }, []);
  const grow = useCallback2(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    input.style.height = "auto";
    input.style.height = `${Math.min(104, input.scrollHeight)}px`;
  }, []);
  const submit = useCallback2(async () => {
    const text = value.trim();
    if (!text || session.sending) {
      return;
    }
    setValue("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }
    const ok = await session.send(text);
    if (!ok) {
      setValue(text);
    }
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, [session, value]);
  const onKeyDown = useCallback2(
    (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        void submit();
      }
    },
    [submit]
  );
  const useChip = useCallback2((chip) => {
    setValue(chip);
    window.setTimeout(() => {
      inputRef.current?.focus();
      grow();
    }, 20);
  }, [grow]);
  const tint = orbColor(session.profile);
  const visible2 = stage.w > 0 && stage.h > 0;
  const cardStyle = visible2 ? layoutStyle(stage, effective) : { opacity: 0 };
  const headStatus = tab === "screen" ? screenPhaseValue === "live" ? { tone: "live", text: "Screen" } : screenPhaseValue === "waking" ? { tone: "busy", text: "Waking the desktop" } : screenPhaseValue === "paused" ? { tone: "idle", text: "Preview paused" } : screenPhaseValue === "unavailable" ? { tone: "error", text: "No desktop" } : screenPhaseValue === "error" ? { tone: "error", text: "Screen lost" } : { tone: "idle", text: "Screen" } : tab === "console" ? { tone: consoleFeed.lines.length ? "busy" : "idle", text: consoleFeed.lines.length ? "Terminal output" : "No output yet" } : tab === "preview" ? { tone: "idle", text: "Preview" } : tab === "docs" ? { tone: "idle", text: "Document" } : status;
  const statusText = headStatus.text;
  const compactText = tab === "screen" ? screenPhaseValue === "live" ? "Screen \xB7 live" : screenPhaseValue === "waking" ? "Waking screen" : screenPhaseValue === "paused" ? "Screen paused" : "Screen" : tab === "console" ? "Terminal output" : tab === "preview" ? "Preview" : tab === "docs" ? "Document" : statusText;
  const since = tab === "chat" ? headStatus.since || session.turnStartedAt : headStatus.since;
  const usage = session.usage || {};
  const contextPercent = typeof usage.context_percent === "number" ? usage.context_percent : null;
  const model = modelLabel(session.model);
  const hasThread = session.messages.length > 0;
  return /* @__PURE__ */ jsxs2("div", { className: "halo-layer", ref: layerRef, children: [
    visible2 && /* @__PURE__ */ jsxs2(
      "div",
      {
        className: "halo-card",
        "data-anim": live || dragging ? "false" : "true",
        "data-busy": busy ? "true" : "false",
        "data-compact": compact ? "true" : "false",
        "data-compact-style": compact ? compactStyle : void 0,
        "data-dock-side": compact && (compactStyle === "rail" || compactStyle === "peek") ? dockSide : void 0,
        "data-dragging": dragging ? "true" : "false",
        "data-flash": flash ? "true" : "false",
        "data-tab": tab,
        "data-narrow": effective.w < 540 ? "true" : "false",
        ref: cardRef,
        style: { ...cardStyle, ...tint ? { "--halo-tint": tint } : {} },
        children: [
          /* @__PURE__ */ jsx2("div", { className: "halo-aura" }),
          /* @__PURE__ */ jsx2("span", { className: "halo-dragpill" }),
          flash ? /* @__PURE__ */ jsx2("span", { className: "halo-pop-ring" }) : null,
          /* @__PURE__ */ jsx2(
            "div",
            {
              className: "halo-head",
              onClick: onHeadClick,
              onDoubleClick: toggleFocus,
              onPointerDown: onHeadPointerDown,
              onPointerMove: onHeadPointerMove,
              onPointerUp: endDrag,
              onPointerCancel: endDrag,
              title: compact ? `${session.name} \u2014 click to expand` : "Drag to move \xB7 double-click to focus",
              children: compact && (compactStyle === "rail" || compactStyle === "peek") ? /* @__PURE__ */ jsx2(
                CompactRail,
                {
                  busy,
                  onExpand: () => setCompactMode(false),
                  peek: compactStyle === "peek",
                  session,
                  side: dockSide
                }
              ) : compact && compactStyle === "monitor" ? /* @__PURE__ */ jsx2(CompactMonitor, { busy, onExpand: () => setCompactMode(false), session }) : /* @__PURE__ */ jsxs2(Fragment, { children: [
                /* @__PURE__ */ jsx2(
                  "button",
                  {
                    className: "halo-orb",
                    "data-halo-no-drag": "",
                    onClick: () => setCompactMode(!compact),
                    title: compact ? "Expand" : "Collapse",
                    type: "button",
                    children: /* @__PURE__ */ jsx2(Orb, { name: session.name, profile: session.profile, size: compact ? 34 : 30 })
                  }
                ),
                /* @__PURE__ */ jsxs2("div", { className: "halo-id", children: [
                  /* @__PURE__ */ jsx2("span", { className: "halo-name", children: session.name }),
                  /* @__PURE__ */ jsxs2("span", { className: "halo-status", children: [
                    /* @__PURE__ */ jsx2("i", { className: "halo-dot", "data-tone": headStatus.tone }),
                    /* @__PURE__ */ jsx2("span", { className: "halo-status-text", children: compact ? compactText : statusText }),
                    busy && since ? /* @__PURE__ */ jsx2(LiveElapsed, { since }) : null
                  ] })
                ] }),
                /* @__PURE__ */ jsx2("div", { className: "halo-actions", "data-halo-no-drag": "", children: compact ? /* @__PURE__ */ jsxs2(Fragment, { children: [
                  /* @__PURE__ */ jsx2(Wave, { active: busy, className: "halo-wave" }),
                  busy ? /* @__PURE__ */ jsx2("button", { className: "halo-act", onClick: () => void session.stop(), title: "Stop", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "stop", size: 12 }) }) : null,
                  /* @__PURE__ */ jsx2("button", { className: "halo-act", onClick: () => setCompactMode(false), title: "Expand", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "maximize", size: 15 }) })
                ] }) : /* @__PURE__ */ jsxs2(Fragment, { children: [
                  /* @__PURE__ */ jsx2(
                    "button",
                    {
                      className: "halo-act",
                      "data-on": focus ? "true" : void 0,
                      onClick: toggleFocus,
                      title: focus ? "Exit focus size" : "Focus size",
                      type: "button",
                      children: /* @__PURE__ */ jsx2(Icon, { name: focus ? "minimize" : "maximize", size: 15 })
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "button",
                    {
                      className: "halo-act",
                      onClick: () => setCompactMode(true),
                      title: compactStyle === "monitor" ? "Collapse to mini computer" : compactStyle === "peek" ? "Collapse to peek" : compactStyle === "rail" ? "Collapse to side rail" : "Collapse to pill",
                      type: "button",
                      children: /* @__PURE__ */ jsx2(Icon, { name: compactStyle === "rail" || compactStyle === "peek" ? "chevron-right" : "chevron-down", size: 15 })
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "button",
                    {
                      "aria-expanded": menu ? "true" : "false",
                      "aria-haspopup": "menu",
                      className: "halo-act",
                      "data-on": menu ? "true" : void 0,
                      onClick: () => setMenu((current) => !current),
                      title: "More",
                      type: "button",
                      children: /* @__PURE__ */ jsx2(Icon, { name: "dots", size: 15 })
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "button",
                    {
                      className: "halo-act",
                      onClick: () => peekToEdge(dockSide),
                      title: "Peek to edge \u2014 hover to bring it back",
                      type: "button",
                      children: /* @__PURE__ */ jsx2(Icon, { name: "close", size: 15 })
                    }
                  )
                ] }) }),
                menu && !compact ? /* @__PURE__ */ jsxs2("div", { className: "halo-menu", ref: menuRef, role: "menu", children: [
                  /* @__PURE__ */ jsxs2(
                    "button",
                    {
                      className: "halo-menu-item",
                      onClick: () => {
                        setCompactMode(true);
                        setMenu(false);
                      },
                      role: "menuitem",
                      type: "button",
                      children: [
                        /* @__PURE__ */ jsx2(Icon, { name: "chevron-down", size: 13 }),
                        /* @__PURE__ */ jsx2("span", { children: "Collapse window" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs2(
                    "button",
                    {
                      className: "halo-menu-item",
                      onClick: () => {
                        session.openInWorkspace();
                        setMenu(false);
                      },
                      role: "menuitem",
                      type: "button",
                      children: [
                        /* @__PURE__ */ jsx2(Icon, { name: "external", size: 13 }),
                        /* @__PURE__ */ jsx2("span", { children: "Open in workspace" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs2(
                    "button",
                    {
                      className: "halo-menu-item",
                      onClick: () => {
                        dockRail();
                        setMenu(false);
                      },
                      role: "menuitem",
                      type: "button",
                      children: [
                        /* @__PURE__ */ jsx2(Icon, { name: "chevron-right", size: 13 }),
                        /* @__PURE__ */ jsx2("span", { children: "Dock to side rail" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs2(
                    "button",
                    {
                      className: "halo-menu-item",
                      onClick: () => {
                        peekToEdge(dockSide);
                        setMenu(false);
                      },
                      role: "menuitem",
                      type: "button",
                      children: [
                        /* @__PURE__ */ jsx2(Icon, { name: "chevron-right", size: 13 }),
                        /* @__PURE__ */ jsx2("span", { children: "Peek to edge" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs2(
                    "button",
                    {
                      className: "halo-menu-item",
                      onClick: () => {
                        onHide();
                        setMenu(false);
                      },
                      role: "menuitem",
                      type: "button",
                      children: [
                        /* @__PURE__ */ jsx2(Icon, { name: "close", size: 13 }),
                        /* @__PURE__ */ jsx2("span", { children: "Hide completely" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx2("span", { className: "halo-menu-sep" }),
                  /* @__PURE__ */ jsx2("span", { className: "halo-menu-label", children: "When collapsed" }),
                  /* @__PURE__ */ jsxs2("div", { className: "halo-seg", role: "group", "aria-label": "Collapsed style", children: [
                    /* @__PURE__ */ jsx2(
                      "button",
                      {
                        "data-on": compactStyle === "monitor" ? "true" : "false",
                        onClick: () => setCompactStyle("monitor"),
                        type: "button",
                        children: "Mini"
                      }
                    ),
                    /* @__PURE__ */ jsx2(
                      "button",
                      {
                        "data-on": compactStyle === "pill" ? "true" : "false",
                        onClick: () => setCompactStyle("pill"),
                        type: "button",
                        children: "Pill"
                      }
                    ),
                    /* @__PURE__ */ jsx2(
                      "button",
                      {
                        "data-on": compactStyle === "rail" ? "true" : "false",
                        onClick: () => setCompactStyle("rail"),
                        type: "button",
                        children: "Rail"
                      }
                    ),
                    /* @__PURE__ */ jsx2(
                      "button",
                      {
                        "data-on": compactStyle === "peek" ? "true" : "false",
                        onClick: () => setCompactStyle("peek"),
                        type: "button",
                        children: "Peek"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs2("label", { className: "halo-menu-check", children: [
                    /* @__PURE__ */ jsx2("input", { checked: auto, onChange: (event) => setAutoMode(event.target.checked), type: "checkbox" }),
                    /* @__PURE__ */ jsx2("span", { children: "Pop out for screen tools" })
                  ] }),
                  /* @__PURE__ */ jsxs2("label", { className: "halo-menu-check", children: [
                    /* @__PURE__ */ jsx2("input", { checked: snap, onChange: (event) => setSnapMode(event.target.checked), type: "checkbox" }),
                    /* @__PURE__ */ jsx2("span", { children: "Snap to edges" })
                  ] }),
                  /* @__PURE__ */ jsxs2("span", { className: "halo-menu-stamp", children: [
                    BUILD,
                    " \xB7 ",
                    session.name
                  ] })
                ] }) : null
              ] })
            }
          ),
          busy ? /* @__PURE__ */ jsx2("div", { className: "halo-sweep" }) : null,
          !compact ? /* @__PURE__ */ jsxs2("div", { className: "halo-tabs", role: "tablist", children: [
            TABS.map((item) => /* @__PURE__ */ jsxs2(
              "button",
              {
                "aria-selected": tab === item.id,
                className: "halo-tab",
                "data-on": tab === item.id ? "true" : "false",
                onClick: () => selectTab(item.id),
                role: "tab",
                type: "button",
                children: [
                  /* @__PURE__ */ jsx2(Icon, { name: item.icon, size: 12 }),
                  /* @__PURE__ */ jsx2("span", { children: item.label }),
                  item.id === "screen" && tab !== "screen" && screenPhaseValue === "live" ? /* @__PURE__ */ jsx2("i", { className: "halo-tab-dot", "data-tone": "live" }) : null,
                  item.id === "screen" && tab !== "screen" && screenPhaseValue === "waking" ? /* @__PURE__ */ jsx2("i", { className: "halo-tab-dot", "data-tone": "wake" }) : null,
                  item.id === "console" && consoleFeed.unread > 0 && tab !== "console" ? /* @__PURE__ */ jsx2("i", { className: "halo-tab-dot", "data-tone": "unread" }) : null
                ]
              },
              item.id
            )),
            /* @__PURE__ */ jsx2("span", { className: "halo-tabs-spacer" })
          ] }) : null,
          /* @__PURE__ */ jsxs2("div", { className: "halo-body", "data-tab": tab, children: [
            tab === "chat" ? /* @__PURE__ */ jsxs2(Fragment, { children: [
              session.loading && !hasThread ? /* @__PURE__ */ jsxs2("div", { className: "halo-skeleton", style: { padding: "14px 16px" }, children: [
                /* @__PURE__ */ jsx2("i", {}),
                /* @__PURE__ */ jsx2("i", {}),
                /* @__PURE__ */ jsx2("i", {}),
                /* @__PURE__ */ jsx2("i", {})
              ] }) : !hasThread ? /* @__PURE__ */ jsx2(Empty, { name: session.name, onChip: useChip, profile: session.profile }) : /* @__PURE__ */ jsxs2("div", { className: "halo-scroll", onScroll, ref: scrollRef, children: [
                session.trimmed ? /* @__PURE__ */ jsx2("div", { className: "halo-early", children: "Earlier messages not shown" }) : null,
                /* @__PURE__ */ jsxs2("div", { className: "halo-thread", children: [
                  session.messages.map((message) => /* @__PURE__ */ jsx2(Message, { message }, message.key)),
                  busy && session.activity?.kind !== "tool" && !(last && last.role === "assistant" && last.streaming && last.text) ? /* @__PURE__ */ jsx2(Thinking, { label: "Thinking" }) : null
                ] })
              ] }),
              session.todos.length && busy ? /* @__PURE__ */ jsx2(PlanStrip, { todos: session.todos }) : null,
              session.error ? /* @__PURE__ */ jsxs2("div", { className: "halo-error", children: [
                /* @__PURE__ */ jsx2(Icon, { name: "alert", size: 12, style: { marginTop: 1, flex: "none" } }),
                /* @__PURE__ */ jsx2("span", { children: session.error })
              ] }) : null,
              session.historyError && !hasThread ? /* @__PURE__ */ jsx2("div", { className: "halo-note", children: "History is not available for this chat \u2014 live messages still arrive here." }) : null,
              /* @__PURE__ */ jsxs2("div", { className: "halo-composer", children: [
                /* @__PURE__ */ jsxs2("div", { className: "halo-well", children: [
                  /* @__PURE__ */ jsx2(
                    "textarea",
                    {
                      "aria-label": `Message ${session.name}`,
                      className: "halo-input",
                      onChange: (event) => {
                        setValue(event.target.value);
                        grow();
                      },
                      onKeyDown,
                      placeholder: `Message ${session.name}\u2026`,
                      ref: inputRef,
                      rows: 1,
                      spellCheck: true,
                      value
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "button",
                    {
                      className: "halo-send",
                      disabled: !value.trim(),
                      onClick: () => void submit(),
                      title: "Send",
                      type: "button",
                      children: /* @__PURE__ */ jsx2(Icon, { name: "arrow-up", size: 14 })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs2("div", { className: "halo-meta", children: [
                  /* @__PURE__ */ jsx2("span", { className: "halo-model", children: model ? /* @__PURE__ */ jsx2(Fragment, { children: /* @__PURE__ */ jsx2("b", { children: model }) }) : /* @__PURE__ */ jsx2("b", { children: "ready" }) }),
                  /* @__PURE__ */ jsxs2("span", { className: "halo-meter", "data-hot": contextPercent !== null && contextPercent >= 80 ? "true" : "false", children: [
                    busy ? /* @__PURE__ */ jsxs2("button", { className: "halo-stop", onClick: () => void session.stop(), type: "button", children: [
                      /* @__PURE__ */ jsx2(Icon, { name: "stop", size: 8 }),
                      "Stop"
                    ] }) : null,
                    contextPercent !== null && contextPercent > 0 ? /* @__PURE__ */ jsxs2("span", { title: "Context window used", children: [
                      Math.round(contextPercent),
                      "% context"
                    ] }) : null
                  ] })
                ] })
              ] })
            ] }) : tab === "screen" ? /* @__PURE__ */ jsx2(
              ScreenPanel,
              {
                active: !pageHidden,
                auto,
                connectionId: session.connectionId,
                fixture: screenFixture,
                onAuto: setAutoMode,
                onRetry: () => setRetryKey((key) => key + 1),
                profile: session.profile,
                retryKey,
                session
              }
            ) : tab === "console" ? /* @__PURE__ */ jsx2(ConsolePanel, { feed: consoleFeed, session }) : null,
            docsReady ? /* @__PURE__ */ jsx2("div", { className: "halo-pane halo-docs-pane", "data-active": tab === "docs" ? "true" : "false", hidden: tab !== "docs", children: /* @__PURE__ */ jsx2(DocsPanel, { onPreview: () => selectTab("preview"), session }) }) : null,
            previewReady ? /* @__PURE__ */ jsx2("div", { className: "halo-pane halo-preview-pane", "data-active": tab === "preview" ? "true" : "false", hidden: tab !== "preview", children: /* @__PURE__ */ jsx2(PreviewPanel, { active: tab === "preview", initial: preview, session }) }) : null
          ] }),
          !compact ? ["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((edge) => /* @__PURE__ */ jsx2(
            "span",
            {
              className: "halo-grip",
              "data-edge": edge,
              onPointerDown: startResize(edge),
              onPointerMove: onResizeMove,
              onPointerUp: endResize,
              onPointerCancel: endResize
            },
            edge
          )) : null
        ]
      }
    ),
    dockHint ? /* @__PURE__ */ jsx2("span", { "aria-hidden": "true", className: "halo-dock-hint", "data-side": dockHint }) : null
  ] });
}
function LiveHalo({ onHide, defaultTab, preview }) {
  const session = useBotSession();
  return /* @__PURE__ */ jsx2(HaloView, { defaultTab, onHide, preview, session });
}
function HaloWindow(props) {
  if (props.fixture) {
    return /* @__PURE__ */ jsx2(
      HaloView,
      {
        defaultTab: props.defaultTab,
        onHide: props.onHide || (() => {
        }),
        preview: props.preview,
        session: props.fixture
      }
    );
  }
  return /* @__PURE__ */ jsx2(LiveHalo, { defaultTab: props.defaultTab, onHide: props.onHide, preview: props.preview });
}

// src/auto.js
import * as SDK4 from "@hermes/plugin-sdk";
var POP_COOLDOWN_MS = 15e3;
var lastPop = 0;
function bindAutoScreen(ctx3, { show: show2 } = {}) {
  if (!ctx3?.onEvent) {
    return () => {
    };
  }
  const autoEnabled = () => {
    try {
      return ctx3.storage?.get?.("auto-screen", true) !== false;
    } catch {
      return true;
    }
  };
  const pop = (tool) => {
    if (!autoEnabled()) {
      return;
    }
    const now = Date.now();
    if (now - lastPop < POP_COOLDOWN_MS) {
      return;
    }
    lastPop = now;
    screenSignal.set({ at: now, tool });
    try {
      show2?.();
    } catch {
    }
  };
  const offTool = ctx3.onEvent("tool.start", (event) => {
    if (!event?.session_id || !isScreenTool(event.payload?.name)) {
      return;
    }
    const focused = SDK4.host.state?.focusedSessionId?.get?.();
    if (focused && event.session_id !== focused) {
      return;
    }
    pop(String(event.payload?.name || "computer_use"));
  });
  const offStatus = ctx3.onEvent("display.status", (event) => {
    const payload = event?.payload || {};
    if (payload.running !== true) {
      return;
    }
    const active = SDK4.host.state?.profile?.get?.();
    if (payload.profile && active && payload.profile !== active) {
      return;
    }
    pop("display");
  });
  return () => {
    for (const dispose of [offTool, offStatus]) {
      try {
        dispose?.();
      } catch {
      }
    }
  };
}

// src/styles.js
var STYLE_ID = "halo-styles";
var CSS = String.raw`
[data-floating-pane="halo:window"],
[data-floating-pane]:has(> div > .halo-layer) {
  left: 0 !important;
  top: var(--titlebar-band-height, 0px) !important;
  width: 100vw !important;
  height: 100vh !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  pointer-events: none !important;
  overflow: visible !important;
  z-index: 45;
}
[data-floating-pane="halo:window"] > header,
[data-floating-pane]:has(> div > .halo-layer) > header { display: none !important; }
[data-floating-pane="halo:window"] > div,
[data-floating-pane]:has(> div > .halo-layer) > div {
  height: 100% !important;
  overflow: visible !important;
  padding: 0 !important;
}

.halo-layer {
  --halo-tint: var(--dt-primary, var(--dt-primary-solid, var(--ui-accent, #5b8aff)));
  --halo-ink: var(--dt-foreground, var(--ui-text-primary, #ededed));
  --halo-surface: var(--dt-card, var(--ui-bg-elevated, #1b1b1e));
  position: absolute;
  inset: 0;
  pointer-events: none;
  font-family: var(--dt-font-sans, var(--ui-font-sans, system-ui, sans-serif));
  color: var(--ui-text-primary, #ededed);
  -webkit-font-smoothing: antialiased;
}

.halo-card {
  --halo-tint: var(--dt-primary-solid, var(--ui-accent, #5b8aff));
  --halo-line: color-mix(in oklab, var(--ui-text-primary, #ededed) 13%, transparent);
  --halo-line-strong: color-mix(in oklab, var(--ui-text-primary, #ededed) 21%, transparent);
  --halo-ink: var(--ui-text-primary, #ededed);
  --halo-ink-2: var(--ui-text-secondary, #b4b4b8);
  --halo-ink-3: var(--ui-text-tertiary, #8a8a8e);
  --halo-ink-4: var(--ui-text-quaternary, #6e6e73);
  --halo-surface: color-mix(in oklab, var(--ui-bg-elevated, var(--ui-chat-bubble-background, #1b1b1e)) 95%, transparent);
  --halo-well: color-mix(in oklab, var(--ui-bg-input, #232326) 88%, transparent);

  position: absolute;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid var(--halo-line);
  background-color: var(--halo-surface);
  background-image:
    linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 5%, transparent), transparent 104px),
    linear-gradient(0deg, color-mix(in oklab, var(--ui-base, #111) 12%, transparent), transparent 42%),
    radial-gradient(120% 60% at 0% 0%, color-mix(in oklab, var(--halo-tint) 10%, transparent), transparent 62%);
  box-shadow:
    0 60px 120px -38px rgba(0, 0, 0, 0.95),
    0 26px 54px -28px rgba(0, 0, 0, 0.7),
    0 0 0 1px color-mix(in oklab, var(--halo-tint) 11%, transparent),
    inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 9%, transparent);
  contain: layout style;
  animation: halo-in 240ms cubic-bezier(0.2, 0.85, 0.2, 1);
  transition: box-shadow 180ms ease, border-color 180ms ease;
}
.halo-card[data-compact="true"] { border-radius: 18px; }
.halo-card[data-dragging="true"] { cursor: grabbing; box-shadow: 0 36px 90px -30px rgba(0, 0, 0, 0.8), 0 0 0 1px color-mix(in oklab, var(--halo-tint) 18%, transparent); }
.halo-card[data-anim="true"] { transition: width 200ms cubic-bezier(0.2, 0.8, 0.2, 1), height 200ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms ease, border-color 180ms ease; }

.halo-aura {
  position: absolute;
  top: -70px;
  left: -50px;
  width: 260px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-tint) 26%, transparent), transparent 72%);
  filter: blur(18px);
  opacity: 0.7;
  pointer-events: none;
}

/* ── header ─────────────────────────────────────────────────────────────── */
.halo-head {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  min-height: 52px;
  padding: 0 10px 0 13px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.halo-card[data-compact="true"] .halo-head { height: 100%; min-height: 100%; padding: 0 8px 0 11px; gap: 8px; }

.halo-orb {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
}
.halo-card[data-compact="true"] .halo-orb { width: 30px; height: 30px; }
.halo-card[data-compact="true"] .halo-id { flex-direction: row; align-items: baseline; gap: 7px; }
.halo-card[data-compact="true"] .halo-name { font-size: 12.5px; }
.halo-card[data-compact="true"] .halo-status { flex: 0 1 auto; min-width: 0; }
.halo-card[data-compact="true"] .halo-status { font-size: 11.25px; color: var(--halo-ink-2); }
.halo-card[data-compact="true"] .halo-status-text { color: var(--halo-ink-2); }
.halo-orb > .portal-agent-orb,
.halo-orb > .halo-orb-fallback {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  box-shadow:
    0 0 0 1px color-mix(in oklab, var(--halo-ink) 14%, transparent),
    0 3px 12px -3px color-mix(in oklab, var(--halo-tint) 55%, transparent);
}
.halo-orb::after {
  content: "";
  position: absolute;
  inset: -7px;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-tint) 34%, transparent), transparent 74%);
  opacity: 0.55;
  z-index: -1;
  filter: blur(3px);
  transition: opacity 240ms ease;
}
.halo-card[data-busy="true"] .halo-orb::after { animation: halo-breathe 3.6s ease-in-out infinite; opacity: 0.9; }
.halo-orb-fallback {
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--dt-primary-solid-foreground, #fff);
  background: linear-gradient(150deg, color-mix(in oklab, var(--halo-tint) 92%, white), var(--halo-tint));
}

.halo-id { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2px; }
.halo-name { font-size: 13px; font-weight: 600; letter-spacing: -0.005em; line-height: 1.15; color: var(--halo-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.halo-status { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11.75px; line-height: 1.2; color: var(--halo-ink-3); }
.halo-status-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--halo-ink-2); }
.halo-dot { width: 5px; height: 5px; border-radius: 50%; flex: none; background: var(--halo-ink-4); }
.halo-dot[data-tone="busy"] { background: var(--halo-tint); box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 16%, transparent); animation: halo-pulse 1.9s ease-in-out infinite; }
.halo-dot[data-tone="idle"] { background: var(--ui-green, #6bd586); }
.halo-dot[data-tone="error"] { background: var(--ui-red, #f17471); }
.halo-elapsed { font-family: var(--dt-font-mono, monospace); font-size: 10.5px; color: var(--halo-ink-3); font-variant-numeric: tabular-nums; }

.halo-actions { display: flex; align-items: center; gap: 2px; flex: none; margin-left: 4px; padding-left: 6px; border-left: 1px solid color-mix(in oklab, var(--halo-ink) 9%, transparent); }
.halo-act {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--halo-ink-2);
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease, transform 120ms ease;
}
.halo-act:hover { background: color-mix(in oklab, var(--halo-ink) 8%, transparent); color: var(--halo-ink); }
.halo-act[data-danger="true"]:hover { background: color-mix(in oklab, var(--ui-red, #f17471) 12%, transparent); color: var(--ui-red, #f17471); }
.halo-act:active { transform: scale(0.92); }
.halo-act[data-on="true"] { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); }

.halo-dragpill {
  position: absolute;
  top: 4px;
  left: 50%;
  width: 30px;
  height: 6px;
  margin-left: -15px;
  border-radius: 3px;
  background-image: radial-gradient(circle, color-mix(in oklab, var(--halo-ink) 48%, transparent) 1.1px, transparent 1.4px);
  background-size: 6px 6px;
  opacity: 0.7;
  transition: opacity 160ms ease;
  pointer-events: none;
  z-index: 3;
}
.halo-card:hover .halo-dragpill { opacity: 1; }
.halo-card[data-compact="true"] .halo-dragpill { display: none; }

/* the comet that only exists while a turn is live */
.halo-sweep {
  position: absolute;
  top: 51px;
  left: 0;
  right: 0;
  height: 1.5px;
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
  transition: opacity 240ms ease;
}
.halo-card[data-busy="true"] .halo-sweep { opacity: 1; }
.halo-card[data-compact="true"] .halo-sweep { display: none; }
.halo-sweep::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 42%;
  height: 100%;
  background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--halo-tint) 85%, transparent), transparent);
  animation: halo-sweep 1.7s linear infinite;
}

/* ── body / transcript ──────────────────────────────────────────────────── */
.halo-body { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
.halo-card[data-compact="true"] .halo-body { display: none; }

.halo-scroll {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px 14px 7px;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--halo-ink) 16%, transparent) transparent;
  overscroll-behavior: contain;
}
.halo-scroll::-webkit-scrollbar { width: 8px; }
.halo-scroll::-webkit-scrollbar-thumb { background: color-mix(in oklab, var(--halo-ink) 14%, transparent); border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }

.halo-thread { display: flex; flex-direction: column; gap: 12px; padding-bottom: 4px; margin-top: auto; }
.halo-msg { animation: halo-rise 160ms ease-out both; }
.halo-msg[data-role="user"] { display: flex; justify-content: flex-end; }
.halo-bubble {
  max-width: 86%;
  padding: 8px 11px;
  border-radius: 12px 12px 5px 12px;
  background: color-mix(in oklab, var(--halo-tint) 17%, var(--halo-well));
  border: 1px solid color-mix(in oklab, var(--halo-tint) 24%, transparent);
  color: var(--halo-ink);
  font-size: 12.5px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}
.halo-bubble[data-failed="true"] { border-color: color-mix(in oklab, var(--ui-red, #f17471) 55%, transparent); }

.halo-md {
  max-width: 66ch;
  font-size: 13px;
  line-height: 1.64;
  color: var(--halo-ink);
  word-break: break-word;
  overflow-wrap: anywhere;
}
.halo-md > :first-child { margin-top: 0; }
.halo-md > :last-child { margin-bottom: 0; }
.halo-md p { margin: 0 0 0.62em; }
.halo-md :where(ul, ol) { margin: 0.3em 0 0.62em; padding-left: 1.25em; }
.halo-md li { margin: 0.14em 0; }
.halo-md li::marker { color: var(--halo-ink-4); }
.halo-md h1, .halo-md h2, .halo-md h3, .halo-md h4 { margin: 0.9em 0 0.36em; font-size: 1.02em; font-weight: 650; line-height: 1.35; }
.halo-md code { font-family: var(--dt-font-mono, monospace); font-size: 0.88em; padding: 0.1em 0.34em; border-radius: 4px; background: color-mix(in oklab, var(--halo-ink) 8%, transparent); }
.halo-md pre { margin: 0.55em 0 0.7em; padding: 9px 10px; border-radius: 9px; overflow-x: auto; background: color-mix(in oklab, var(--ui-base, #111) 72%, transparent); border: 1px solid var(--halo-line); }
.halo-md pre code { padding: 0; background: transparent; font-size: 11.5px; line-height: 1.55; }
.halo-md a { color: var(--halo-tint); text-decoration: underline; text-underline-offset: 2px; }
.halo-md blockquote { margin: 0.5em 0; padding-left: 9px; border-left: 2px solid var(--halo-line-strong); color: var(--halo-ink-2); }
.halo-md table { border-collapse: collapse; font-size: 11.5px; margin: 0.5em 0; }
.halo-md th, .halo-md td { border: 1px solid var(--halo-line); padding: 4px 6px; text-align: left; }

.halo-assistant-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 4px -1px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--halo-ink-4);
}
.halo-assistant-label::after { content: ""; height: 1px; flex: 1; background: linear-gradient(90deg, var(--halo-line), transparent); }

.halo-tool {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 26px;
  padding: 4px 4px 4px 9px;
  margin-left: 2px;
  border-left: 2px solid color-mix(in oklab, var(--halo-ink) 15%, transparent);
  border-radius: 0 6px 6px 0;
  color: var(--halo-ink-3);
  font-family: var(--dt-font-mono, monospace);
  font-size: 11px;
  line-height: 1.25;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.halo-tool:hover { background: color-mix(in oklab, var(--halo-ink) 3.5%, transparent); border-left-color: color-mix(in oklab, var(--halo-tint) 52%, transparent); }
.halo-tool-icon { flex: none; color: var(--halo-ink-3); display: grid; place-items: center; }
.halo-tool-name { flex: none; color: var(--halo-ink); font-weight: 600; letter-spacing: 0.01em; }
.halo-tool-detail { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--halo-ink-2); }
.halo-tool-state { flex: none; width: 12px; height: 12px; display: grid; place-items: center; }
.halo-tool[data-state="running"] { border-left-color: var(--halo-tint); }
.halo-tool[data-state="running"] .halo-tool-name { color: var(--halo-tint); }
.halo-tool[data-state="failed"] { border-left-color: var(--ui-red, #f17471); }
.halo-tool[data-state="failed"] .halo-tool-name { color: var(--ui-red, #f17471); }
.halo-spin {
  width: 11px; height: 11px; border-radius: 50%;
  border: 1.6px solid color-mix(in oklab, var(--halo-tint) 30%, transparent);
  border-top-color: var(--halo-tint);
  animation: halo-spin 0.8s linear infinite;
}
.halo-check { color: var(--ui-green, #6bd586); opacity: 1; }
.halo-fail { color: var(--ui-red, #f17471); }

.halo-thinking { display: inline-flex; align-items: center; gap: 7px; color: var(--halo-ink-3); font-size: 12px; }
.halo-thinking .halo-dots { display: inline-flex; gap: 3px; }
.halo-thinking .halo-dots i { width: 3px; height: 3px; border-radius: 50%; background: currentColor; animation: halo-dot 1.3s ease-in-out infinite; }
.halo-thinking .halo-dots i:nth-child(2) { animation-delay: 0.16s; }
.halo-thinking .halo-dots i:nth-child(3) { animation-delay: 0.32s; }
.halo-cursor {
  display: inline-block;
  width: 1.5px;
  height: 0.92em;
  margin-left: 2px;
  vertical-align: -0.1em;
  border-radius: 1px;
  background: var(--halo-tint);
  animation: halo-caret 1.05s steps(2, end) infinite;
}

.halo-plan {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 11px 7px;
  padding: 7px 9px;
  border: 1px solid color-mix(in oklab, var(--halo-tint) 22%, transparent);
  border-radius: 8px;
  background: color-mix(in oklab, var(--halo-tint) 7%, transparent);
  font-family: var(--dt-font-mono, monospace);
  font-size: 11px;
  line-height: 1.2;
  min-width: 0;
}
.halo-plan-count { flex: none; color: var(--halo-tint); font-weight: 600; font-variant-numeric: tabular-nums; }
.halo-plan-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--halo-ink-2); }
.halo-plan-bar { flex: none; width: 56px; height: 4px; border-radius: 3px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); overflow: hidden; }
.halo-plan-bar i { display: block; height: 100%; border-radius: 3px; background: var(--halo-tint); transition: width 280ms ease; }

.halo-early { align-self: center; margin: 2px 0 6px; padding: 2px 8px; border-radius: 99px; border: 1px solid var(--halo-line); font-size: 9.5px; letter-spacing: 0.04em; text-transform: uppercase; color: var(--halo-ink-4); }

/* ── empty ──────────────────────────────────────────────────────────────── */
.halo-empty { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; padding: 8px 20px 18px; text-align: center; }
.halo-empty-orb { position: relative; width: 46px; height: 46px; margin: 0 auto 12px; }
.halo-empty-orb::after { content: ""; position: absolute; inset: -16px; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-tint) 30%, transparent), transparent 74%); filter: blur(8px); animation: halo-breathe 5s ease-in-out infinite; }
.halo-empty h3 { margin: 0 0 4px; font-size: 15px; font-weight: 620; letter-spacing: -0.01em; }
.halo-empty p { margin: 0 auto 15px; max-width: 30ch; font-size: 11.75px; line-height: 1.55; color: var(--halo-ink-3); }
.halo-starters { display: flex; flex-direction: column; gap: 4px; width: 100%; max-width: 280px; margin: 0 auto; }
.halo-starter {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--halo-line);
  border-radius: 8px;
  background: color-mix(in oklab, var(--halo-ink) 3%, transparent);
  color: var(--halo-ink-2);
  font: inherit;
  font-size: 11.5px;
  line-height: 1.2;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, color 120ms ease, background-color 120ms ease;
}
.halo-starter:hover { border-color: color-mix(in oklab, var(--halo-tint) 42%, transparent); color: var(--halo-ink); background: color-mix(in oklab, var(--halo-tint) 8%, transparent); }
.halo-starter-icon { flex: none; color: var(--halo-tint); opacity: 0.9; }
.halo-starter span { flex: 1; }
.halo-starter-chev { flex: none; color: var(--halo-ink-4); }

.halo-skeleton { display: flex; flex-direction: column; gap: 11px; padding: 6px 2px; }
.halo-skeleton i { display: block; height: 9px; border-radius: 5px; background: linear-gradient(90deg, color-mix(in oklab, var(--halo-ink) 6%, transparent), color-mix(in oklab, var(--halo-ink) 12%, transparent), color-mix(in oklab, var(--halo-ink) 6%, transparent)); background-size: 220% 100%; animation: halo-shimmer 1.5s linear infinite; }
.halo-skeleton i:nth-child(1) { width: 62%; }
.halo-skeleton i:nth-child(2) { width: 88%; }
.halo-skeleton i:nth-child(3) { width: 44%; }
.halo-skeleton i:nth-child(4) { width: 76%; margin-top: 8px; }

/* ── composer ───────────────────────────────────────────────────────────── */
.halo-composer { flex: none; padding: 10px 11px 10px; border-top: 1px solid var(--halo-line); background: linear-gradient(180deg, transparent, color-mix(in oklab, var(--ui-base, #111) 22%, transparent)); }
.halo-well {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  padding: 6px 6px 6px 10px;
  border-radius: 12px;
  border: 1px solid var(--halo-line);
  background: var(--halo-well);
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.halo-well:focus-within { border-color: color-mix(in oklab, var(--halo-tint) 52%, transparent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 11%, transparent); }
.halo-input {
  flex: 1;
  min-width: 0;
  min-height: 20px;
  max-height: 104px;
  padding: 2px 0 2px;
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  color: var(--halo-ink);
  font-family: inherit;
  font-size: 12.75px;
  line-height: 1.45;
  scrollbar-width: none;
}
.halo-input::placeholder { color: var(--halo-ink-3); }
.halo-send {
  flex: none;
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border: 0;
  border-radius: 50%;
  background: var(--dt-primary-solid, var(--halo-tint));
  color: var(--dt-primary-solid-foreground, #fff);
  cursor: pointer;
  transition: transform 130ms ease, opacity 130ms ease, filter 130ms ease;
}
.halo-send:hover { filter: brightness(1.08); transform: translateY(-1px); }
.halo-send:active { transform: scale(0.94); }
.halo-send:disabled { opacity: 1; background: transparent; border: 1px solid var(--halo-line); color: var(--halo-ink-4); cursor: default; transform: none; filter: none; }
.halo-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 8px 0 3px; font-family: var(--dt-font-mono, monospace); font-size: 11px; color: var(--halo-ink-3); letter-spacing: 0.01em; }
.halo-model { display: inline-flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: var(--halo-ink-3); }
.halo-model b { font-weight: 500; color: var(--halo-ink-2); }
.halo-elapsed { font-size: 11px; }
.halo-meter { display: inline-flex; align-items: center; gap: 7px; flex: none; }
.halo-act-sep { width: 1px; height: 13px; margin: 0 3px 0 1px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); }
.halo-meter-bar { width: 30px; height: 3px; border-radius: 3px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); overflow: hidden; }
.halo-meter-bar i { display: block; height: 100%; border-radius: 3px; background: var(--halo-tint); transition: width 300ms ease; }
.halo-meter[data-hot="true"] .halo-meter-bar i { background: var(--ui-warn, #f9b13f); }
.halo-stop { display: inline-flex; align-items: center; gap: 4px; border: 1px solid color-mix(in oklab, var(--halo-tint) 34%, transparent); background: color-mix(in oklab, var(--halo-tint) 10%, transparent); color: var(--halo-ink-2); border-radius: 6px; height: 20px; padding: 0 7px; margin-right: 2px; font: inherit; font-size: 10px; cursor: pointer; }
.halo-stop:hover { color: var(--halo-ink); border-color: var(--halo-line-strong); }

.halo-error { display: flex; align-items: flex-start; gap: 6px; margin: 0 11px 8px; padding: 7px 9px; border-radius: 8px; border: 1px solid color-mix(in oklab, var(--ui-red, #f17471) 34%, transparent); background: color-mix(in oklab, var(--ui-red, #f17471) 10%, transparent); color: var(--ui-red, #f17471); font-size: 11px; line-height: 1.45; }
.halo-note { padding: 2px 4px 8px; font-size: 10px; color: var(--halo-ink-4); text-align: center; }

/* ── compact ────────────────────────────────────────────────────────────── */
.halo-wave { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; margin-right: 2px; }
.halo-wave i { width: 2px; height: 100%; border-radius: 2px; background: var(--halo-tint); opacity: 0.35; transform-origin: bottom; }
.halo-wave[data-active="true"] i { animation: halo-wave 1.05s ease-in-out infinite; opacity: 0.85; }
.halo-wave[data-active="true"] i:nth-child(2) { animation-delay: 0.12s; }
.halo-wave[data-active="true"] i:nth-child(3) { animation-delay: 0.26s; }
.halo-wave[data-active="true"] i:nth-child(4) { animation-delay: 0.38s; }

/* ── resize grips ───────────────────────────────────────────────────────── */
.halo-grip { position: absolute; z-index: 5; }
.halo-grip[data-edge="n"] { top: -3px; left: 10px; right: 10px; height: 7px; cursor: ns-resize; }
.halo-grip[data-edge="s"] { bottom: -3px; left: 10px; right: 10px; height: 7px; cursor: ns-resize; }
.halo-grip[data-edge="e"] { right: -3px; top: 10px; bottom: 10px; width: 7px; cursor: ew-resize; }
.halo-grip[data-edge="w"] { left: -3px; top: 10px; bottom: 10px; width: 7px; cursor: ew-resize; }
.halo-grip[data-edge="ne"] { top: -4px; right: -4px; width: 14px; height: 14px; cursor: nesw-resize; }
.halo-grip[data-edge="nw"] { top: -4px; left: -4px; width: 14px; height: 14px; cursor: nwse-resize; }
.halo-grip[data-edge="se"] { bottom: 1px; right: 1px; width: 22px; height: 22px; cursor: nwse-resize; }
.halo-grip[data-edge="sw"] { bottom: 0; left: 0; width: 16px; height: 16px; cursor: nesw-resize; }
.halo-grip[data-edge="se"]::after,
.halo-grip[data-edge="se"]::before {
  content: "";
  position: absolute;
  border-right: 2px solid var(--halo-ink-2);
  border-bottom: 2px solid var(--halo-ink-2);
  border-radius: 0 0 2px 0;
  opacity: 1;
  transition: opacity 120ms ease, border-color 120ms ease;
}
.halo-grip[data-edge="se"]::after { right: 5px; bottom: 5px; width: 9px; height: 9px; }
.halo-grip[data-edge="se"]:hover { background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-ink) 10%, transparent), transparent 72%); border-radius: 50%; }
.halo-grip[data-edge="se"]::before { right: 11px; bottom: 11px; width: 5px; height: 5px; opacity: 0.45; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: 1; border-color: var(--halo-ink-2); }


/* ── tab strip ──────────────────────────────────────────────────────────── */
.halo-tabs {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 34px;
  min-height: 34px;
  padding: 0 8px;
  border-bottom: 1px solid var(--halo-line);
}
.halo-card[data-compact="true"] .halo-tabs { display: none; }
.halo-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--halo-ink-2);
  font: inherit;
  font-size: 10.75px;
  font-weight: 500;
  letter-spacing: 0.005em;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.halo-tab:hover { color: var(--halo-ink-2); background: color-mix(in oklab, var(--halo-ink) 4%, transparent); }
.halo-tab[data-on="true"] {
  color: var(--halo-ink);
  font-weight: 600;
  background: color-mix(in oklab, var(--halo-tint) 10%, transparent);
  border-color: color-mix(in oklab, var(--halo-tint) 24%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 6%, transparent), inset 0 -1px 0 color-mix(in oklab, var(--halo-tint) 55%, transparent);
}
.halo-tab[data-on="true"] svg { color: var(--halo-tint); }
.halo-tab svg { flex: none; opacity: 0.9; }
.halo-tab-dot { flex: none; width: 5px; height: 5px; border-radius: 50%; margin-left: 1px; }
.halo-tab-dot[data-tone="live"] { background: var(--ui-green, #6bd586); box-shadow: 0 0 0 3px color-mix(in oklab, var(--ui-green, #6bd586) 16%, transparent); animation: halo-pulse 2.2s ease-in-out infinite; }
.halo-tab-dot[data-tone="wake"] { background: var(--ui-warn, #f9b13f); animation: halo-pulse 1.3s ease-in-out infinite; }
.halo-tab-dot[data-tone="unread"] { background: var(--halo-tint); box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 14%, transparent); }
.halo-tabs-spacer { flex: 1; }
.halo-card[data-narrow="true"] .halo-tab { gap: 5px; padding: 0 6px; }

/* ── bot screen ─────────────────────────────────────────────────────────── */
.halo-screen { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding: 9px 10px 8px; }
.halo-screen-bar { flex: none; height: 20px; display: flex; align-items: center; gap: 8px; padding: 0 2px; min-width: 0; }
.halo-live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 18px;
  padding: 0 6px 0 5px;
  border: 1px solid var(--halo-line);
  border-radius: 4px;
  background: color-mix(in oklab, var(--halo-ink) 4%, transparent);
  color: var(--halo-ink-3);
  font-family: var(--dt-font-mono, monospace);
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}
.halo-live i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; flex: none; }
.halo-live[data-phase="live"] { color: var(--ui-green, #6bd586); border-color: color-mix(in oklab, var(--ui-green, #6bd586) 30%, transparent); background: color-mix(in oklab, var(--ui-green, #6bd586) 10%, transparent); }
.halo-live[data-phase="live"] i { animation: halo-pulse 2.2s ease-in-out infinite; }
.halo-live[data-phase="waking"] { color: var(--ui-warn, #f9b13f); border-color: color-mix(in oklab, var(--ui-warn, #f9b13f) 30%, transparent); background: color-mix(in oklab, var(--ui-warn, #f9b13f) 9%, transparent); }
.halo-live[data-phase="paused"] { color: var(--halo-ink-2); }
.halo-live[data-phase="error"],
.halo-live[data-phase="unavailable"] { color: var(--ui-red, #f17471); border-color: color-mix(in oklab, var(--ui-red, #f17471) 30%, transparent); background: color-mix(in oklab, var(--ui-red, #f17471) 9%, transparent); }
.halo-screen-name { font-size: 11px; color: var(--halo-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.halo-screen-age { flex: none; font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); font-variant-numeric: tabular-nums; }
.halo-screen-spacer { flex: 1; }
.halo-screen-geo { flex: none; font-family: var(--dt-font-mono, monospace); font-size: 9px; color: var(--halo-ink-3); font-variant-numeric: tabular-nums; }
.halo-zoomset { flex: none; display: inline-flex; align-items: center; padding: 1px; border: 1px solid var(--halo-line); border-radius: 6px; background: color-mix(in oklab, var(--halo-ink) 4%, transparent); }
.halo-zoomset button { height: 18px; padding: 0 6px; border: 0; border-radius: 4px; background: transparent; color: var(--halo-ink-2); font: inherit; font-family: var(--dt-font-mono, monospace); font-size: 9px; cursor: pointer; transition: background-color 120ms ease, color 120ms ease; }
.halo-zoomset button[data-on="true"] { background: color-mix(in oklab, var(--halo-tint) 26%, transparent); color: var(--halo-ink); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--halo-tint) 38%, transparent); }
.halo-zoomset button:hover { color: var(--halo-ink-2); }
.halo-screen-max { flex: none; display: grid; place-items: center; width: 20px; height: 20px; border: 0; border-radius: 5px; background: transparent; color: var(--halo-ink-4); cursor: pointer; }
.halo-screen-max:hover { color: var(--halo-ink-2); background: color-mix(in oklab, var(--halo-ink) 7%, transparent); }

.halo-screen-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  border-radius: 11px;
  overflow: hidden;
  background: #060607;
  border: 1px solid color-mix(in oklab, var(--halo-ink) 14%, transparent);
  box-shadow: 0 18px 40px -26px rgba(0, 0, 0, 0.92), inset 0 0 0 1px rgba(0, 0, 0, 0.6);
}
.halo-screen-img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: contain; animation: halo-screen-in 260ms ease-out; }
.halo-screen-stage[data-phase="waking"] .halo-screen-img,
.halo-screen-stage[data-phase="paused"] .halo-screen-img { opacity: 0.34; }
.halo-screen-shade { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 74px rgba(0, 0, 0, 0.55); }
.halo-screen-veil {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 20px;
  text-align: center;
  background: radial-gradient(82% 82% at 50% 44%, rgba(8, 8, 10, 0.52), rgba(8, 8, 10, 0.9));
}
.halo-screen-veil b { font-size: 12px; font-weight: 600; letter-spacing: -0.005em; color: #f2f2f4; }
.halo-screen-veil p { margin: 0; max-width: 36ch; font-size: 10.5px; line-height: 1.5; color: rgba(240, 240, 244, 0.56); }
.halo-screen-retry { margin-top: 5px; height: 24px; padding: 0 9px; border: 1px solid color-mix(in oklab, var(--halo-tint) 38%, transparent); border-radius: 6px; background: color-mix(in oklab, var(--halo-tint) 14%, transparent); color: #f2f2f4; font: inherit; font-size: 10px; cursor: pointer; }
.halo-screen-retry:hover { background: color-mix(in oklab, var(--halo-tint) 22%, transparent); }
.halo-screen-spinner { width: 18px; height: 18px; margin-bottom: 2px; border-radius: 50%; border: 2px solid color-mix(in oklab, var(--halo-tint) 24%, transparent); border-top-color: var(--halo-tint); animation: halo-spin 0.95s linear infinite; }
.halo-screen-stage[data-zoom="true"] { overflow: auto; cursor: zoom-out; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,.2) transparent; }
.halo-screen-stage[data-zoom="true"]::-webkit-scrollbar { width: 10px; height: 10px; }
.halo-screen-stage[data-zoom="true"]::-webkit-scrollbar-thumb { background: rgba(255,255,255,.2); border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }
.halo-screen-stage[data-zoom="true"]::-webkit-scrollbar-corner { background: transparent; }
.halo-screen-stage[data-zoom="true"] .halo-screen-img { position: static; width: auto; height: auto; max-width: none; max-height: none; object-fit: none; }
.halo-screen-stage[data-zoom="true"] .halo-screen-shade,
.halo-screen-stage[data-zoom="true"] .halo-screen-hud { display: none; }
.halo-screen-stage[data-zoom="true"] .halo-screen-veil { display: none; }
.halo-screen-hud {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 10px 7px;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.66));
  font-family: var(--dt-font-mono, monospace);
  font-size: 9px;
  line-height: 1.2;
  color: rgba(255, 255, 255, 0.62);
  pointer-events: none;
}
.halo-screen-tool { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.halo-screen-fps { flex: none; color: rgba(255, 255, 255, 0.66); }

.halo-screen-foot { flex: none; display: flex; align-items: center; gap: 10px; margin-top: 1px; padding: 7px 16px 0 2px; border-top: 1px solid var(--halo-line); min-width: 0; }
.halo-switch { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: 9.75px; color: var(--halo-ink-2); cursor: pointer; }
.halo-switch input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.halo-switch i { position: relative; flex: none; width: 22px; height: 13px; border-radius: 99px; border: 1px solid color-mix(in oklab, var(--halo-ink) 13%, transparent); background: color-mix(in oklab, var(--halo-ink) 14%, transparent); transition: background-color 140ms ease, border-color 140ms ease; }
.halo-switch i::after { content: ""; position: absolute; top: 1.5px; left: 1.5px; width: 8px; height: 8px; border-radius: 50%; background: var(--halo-ink-3); transition: transform 140ms ease, background-color 140ms ease; }
.halo-switch input:checked + i { background: color-mix(in oklab, var(--ui-green, #6bd586) 26%, transparent); border-color: color-mix(in oklab, var(--ui-green, #6bd586) 34%, transparent); }
.halo-switch input:checked + i::after { transform: translateX(9px); background: var(--ui-green, #6bd586); }
.halo-switch span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.halo-screen-note { flex: none; margin-left: auto; font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); }
.halo-card[data-narrow="true"] .halo-screen-note { display: none; }

/* ── terminal output ────────────────────────────────────────────────────── */
.halo-console { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 7px; padding: 9px 10px 8px; }
.halo-console-bar { flex: none; display: flex; align-items: center; gap: 8px; height: 22px; padding: 0 2px; min-width: 0; }
.halo-console-title { display: inline-flex; align-items: center; gap: 6px; font-size: 10.75px; font-weight: 550; color: var(--halo-ink-2); white-space: nowrap; }
.halo-console-title svg { color: var(--halo-tint); opacity: 0.9; }
.halo-console-state { display: inline-flex; align-items: center; gap: 5px; font-family: var(--dt-font-mono, monospace); font-size: 8.75px; color: var(--halo-ink-4); white-space: nowrap; }
.halo-console-state i { width: 4px; height: 4px; border-radius: 50%; background: var(--halo-ink-4); }
.halo-console-state[data-live="true"] { color: var(--halo-ink-3); }
.halo-console-state[data-live="true"] i { background: var(--ui-green, #6bd586); box-shadow: 0 0 0 3px color-mix(in oklab, var(--ui-green, #6bd586) 13%, transparent); animation: halo-pulse 1.9s ease-in-out infinite; }
.halo-console-spacer { flex: 1; }
.halo-console-btn { flex: none; height: 20px; padding: 0 6px; border: 1px solid var(--halo-line); border-radius: 5px; background: color-mix(in oklab, var(--halo-ink) 2%, transparent); color: var(--halo-ink-2); font: inherit; font-size: 9px; cursor: pointer; }
.halo-console-btn:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); border-color: var(--halo-line-strong); }
.halo-console-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 9px 10px 10px;
  border: 1px solid var(--halo-line);
  border-radius: 9px;
  background: color-mix(in oklab, var(--ui-base, #111) 62%, transparent);
  font-family: var(--dt-font-mono, monospace);
  font-size: 10.25px;
  line-height: 1.55;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--halo-ink) 16%, transparent) transparent;
  overscroll-behavior: contain;
}
.halo-console-scroll::-webkit-scrollbar { width: 8px; }
.halo-console-scroll::-webkit-scrollbar-thumb { background: color-mix(in oklab, var(--halo-ink) 14%, transparent); border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }
.halo-console-block { margin: 0 0 9px; }
.halo-console-proc { display: flex; align-items: center; gap: 5px; margin-bottom: 3px; font-size: 9px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--halo-tint); opacity: 0.85; }
.halo-console-proc i { width: 4px; height: 4px; border-radius: 50%; background: currentColor; flex: none; }
.halo-console-line { margin: 0; font: inherit; color: var(--halo-ink-2); white-space: pre-wrap; word-break: break-word; }
.halo-console-line[data-tone="ok"] { color: var(--ui-green, #6bd586); }
.halo-console-line[data-tone="bad"] { color: var(--ui-red, #f17471); }
.halo-console-line[data-tone="cmd"] { color: var(--halo-ink); }
.halo-console-empty { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; padding: 10px 20px; text-align: center; }
.halo-console-empty-icon { display: grid; place-items: center; width: 32px; height: 32px; margin-bottom: 3px; border: 1px solid var(--halo-line); border-radius: 9px; background: color-mix(in oklab, var(--halo-ink) 4%, transparent); color: var(--halo-ink-3); }
.halo-console-empty b { font-size: 11.5px; font-weight: 600; color: var(--halo-ink); }
.halo-console-empty p { margin: 0; max-width: 38ch; font-family: var(--dt-font-sans, system-ui, sans-serif); font-size: 10px; line-height: 1.5; color: var(--halo-ink-4); }
.halo-console-caret { display: flex; align-items: center; height: 10px; }
.halo-console-caret i { width: 6px; height: 10px; background: var(--halo-tint); opacity: 0.72; animation: halo-caret 1.1s steps(2, end) infinite; }
.halo-console-foot { flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 16px 0 2px; border-top: 1px solid var(--halo-line); font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); }
.halo-console-jump { position: absolute; right: 18px; bottom: 27px; height: 20px; padding: 0 8px; border: 1px solid var(--halo-line); border-radius: 99px; background: var(--halo-surface); color: var(--halo-ink-2); font: inherit; font-size: 9px; cursor: pointer; box-shadow: 0 6px 18px -8px #000; }
.halo-console-jump:hover { color: var(--halo-ink); border-color: var(--halo-line-strong); }

/* ── web preview ────────────────────────────────────────────────────────── */
.halo-preview { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding: 9px 10px 8px; }
.halo-preview-bar { flex: none; display: flex; align-items: center; gap: 5px; height: 30px; padding: 0 5px 0 9px; border: 1px solid var(--halo-line); border-radius: 8px; background: var(--halo-well); }
.halo-preview-globe { flex: none; color: var(--halo-ink-4); }
.halo-preview-input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; color: var(--halo-ink); font: inherit; font-size: 10.75px; outline: none; }
.halo-preview-input::placeholder { color: var(--halo-ink-3); }
.halo-preview-open { flex: none; height: 22px; padding: 0 8px; border: 1px solid color-mix(in oklab, var(--halo-tint) 30%, transparent); border-radius: 6px; background: color-mix(in oklab, var(--halo-tint) 10%, transparent); color: var(--halo-ink); font: inherit; font-size: 9.75px; cursor: pointer; }
.halo-preview-open:hover { background: color-mix(in oklab, var(--halo-tint) 16%, transparent); }
.halo-preview-open:disabled { opacity: 0.4; cursor: default; }
.halo-preview-btn { flex: none; display: grid; place-items: center; width: 22px; height: 22px; border: 0; border-radius: 5px; background: transparent; color: var(--halo-ink-4); cursor: pointer; }
.halo-preview-btn:hover { color: var(--halo-ink-2); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); }
.halo-preview-btn:disabled { opacity: 0.35; cursor: default; }
.halo-preview-stage { position: relative; flex: 1; min-height: 0; border: 1px solid var(--halo-line); border-radius: 10px; overflow: hidden; background: #0a0a0b; }
.halo-preview-stage::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; height: 16px; background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.4)); pointer-events: none; }
.halo-preview-frame { display: block; width: 100%; height: 100%; border: 0; background: #fff; }
.halo-preview-empty { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 24px 22px; text-align: center; background: radial-gradient(80% 70% at 50% 28%, color-mix(in oklab, var(--halo-tint) 7%, transparent), transparent 66%); }
.halo-preview-empty-icon { display: grid; place-items: center; width: 38px; height: 38px; margin-bottom: 4px; border: 1px solid color-mix(in oklab, var(--halo-tint) 22%, transparent); border-radius: 11px; background: color-mix(in oklab, var(--halo-tint) 8%, transparent); color: var(--halo-tint); }
.halo-preview-empty b { font-size: 12px; font-weight: 600; color: var(--halo-ink); }
.halo-preview-empty p { margin: 0; max-width: 40ch; font-size: 10.5px; line-height: 1.55; color: var(--halo-ink-3); }
.halo-preview-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; margin-top: 7px; }
.halo-preview-chips button { height: 22px; padding: 0 7px; border: 1px solid var(--halo-line); border-radius: 5px; background: color-mix(in oklab, var(--halo-ink) 3%, transparent); color: var(--halo-ink-3); font: inherit; font-size: 9.25px; cursor: pointer; }
.halo-preview-chips button:hover { border-color: color-mix(in oklab, var(--halo-tint) 40%, transparent); color: var(--halo-ink); }
.halo-preview-foot { flex: none; display: flex; align-items: center; gap: 10px; padding: 0 16px 0 2px; font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); }
.halo-preview-foot .halo-preview-spacer { flex: 1; }
.halo-preview-foot button { border: 0; padding: 0; background: transparent; color: var(--halo-ink-2); font: inherit; font-family: inherit; font-size: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }
.halo-preview-foot button:hover { color: var(--halo-ink); }
.halo-preview-foot span:first-child { flex: none; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.halo-preview-foot span:last-child { flex: none; }

/* the screen arriving is the one moment the card is allowed to glow */
.halo-pop-ring {
  position: absolute;
  inset: -1px;
  z-index: 6;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--halo-tint) 55%, transparent), 0 0 46px color-mix(in oklab, var(--halo-tint) 30%, transparent);
  animation: halo-pop 1.1s ease-out forwards;
}
.halo-dot[data-tone="live"] { background: var(--ui-green, #6bd586); box-shadow: 0 0 0 3px color-mix(in oklab, var(--ui-green, #6bd586) 15%, transparent); }

.halo-body[data-tab="screen"] > .halo-screen,
.halo-body[data-tab="console"] > .halo-console,
.halo-body[data-tab="preview"] > .halo-preview { animation: halo-tab-in 180ms ease-out both; }

@keyframes halo-pop { 0% { opacity: 0; transform: scale(0.99); } 18% { opacity: 0.95; } 100% { opacity: 0; transform: scale(1.012); } }
@keyframes halo-screen-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes halo-tab-in { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }

/* ── motion ─────────────────────────────────────────────────────────────── */
@keyframes halo-in { from { opacity: 0; transform: translateY(9px) scale(0.985); } to { opacity: 1; transform: none; } }
@keyframes halo-rise { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes halo-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
@keyframes halo-breathe { 0%, 100% { transform: scale(1); opacity: 0.5; } 50% { transform: scale(1.12); opacity: 0.92; } }
@keyframes halo-sweep { from { transform: translateX(-110%); } to { transform: translateX(340%); } }
@keyframes halo-spin { to { transform: rotate(360deg); } }
@keyframes halo-dot { 0%, 100% { opacity: 0.25; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-1.5px); } }
@keyframes halo-caret { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes halo-wave { 0%, 100% { transform: scaleY(0.32); } 50% { transform: scaleY(1); } }
@keyframes halo-shimmer { from { background-position: 120% 0; } to { background-position: -120% 0; } }


/* ── v2.1: quiet chrome + dockable surfaces ─────────────────────────────── */
.halo-card {
  --halo-tint: var(--dt-primary, var(--dt-primary-solid, var(--ui-accent, #5b8aff)));
  --halo-line: color-mix(in oklab, var(--ui-text-primary, #ededed) 10%, transparent);
  --halo-line-strong: color-mix(in oklab, var(--ui-text-primary, #ededed) 18%, transparent);
  --halo-ink: var(--dt-foreground, var(--ui-text-primary, #ededed));
  --halo-ink-2: var(--dt-muted-foreground, var(--ui-text-secondary, #b4b4b8));
  --halo-ink-3: color-mix(in oklab, var(--dt-muted-foreground, var(--ui-text-secondary, #b4b4b8)) 78%, transparent);
  --halo-ink-4: color-mix(in oklab, var(--dt-muted-foreground, var(--ui-text-secondary, #b4b4b8)) 52%, transparent);
  --halo-surface: color-mix(in oklab, var(--dt-card, var(--ui-bg-elevated, #1b1b1e)) 97%, transparent);
  --halo-well: color-mix(in oklab, var(--ui-bg-input, #232326) 82%, transparent);
  background-image:
    linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 4%, transparent), transparent 96px),
    radial-gradient(110% 52% at 0% 0%, color-mix(in oklab, var(--halo-tint) 7%, transparent), transparent 64%);
  box-shadow:
    0 28px 64px -30px color-mix(in oklab, var(--ui-base, #111) 30%, transparent),
    0 10px 26px -22px color-mix(in oklab, var(--ui-base, #111) 20%, transparent),
    0 0 0 1px color-mix(in oklab, var(--halo-tint) 8%, transparent),
    inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 7%, transparent);
}
.halo-head { height: 48px; min-height: 48px; padding: 0 8px 0 12px; gap: 9px; }
.halo-actions { gap: 1px; margin-left: 2px; padding-left: 0; border-left: 0; }
.halo-act { width: 26px; height: 26px; border-radius: 6px; }
.halo-act[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 5%, transparent); }
.halo-orb { width: 28px; height: 28px; }
.halo-id { gap: 1px; }
.halo-name { font-size: 12.5px; font-weight: 600; letter-spacing: -0.006em; }
.halo-status { gap: 5px; font-size: 10.5px; }
.halo-status-text { color: var(--halo-ink-3); }
.halo-dot { width: 4px; height: 4px; }
.halo-elapsed { font-size: 9.5px; color: var(--halo-ink-3); }
.halo-sweep { top: 47px; }
.halo-dragpill { top: 3px; opacity: .45; }

.halo-tabs { height: 32px; min-height: 32px; padding: 0 6px; gap: 1px; }
.halo-tab { height: 24px; padding: 0 7px; gap: 5px; border: 0; border-radius: 6px; font-size: 10px; color: var(--halo-ink-3); }
.halo-tab:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 4%, transparent); }
.halo-tab[data-on="true"] {
  color: var(--halo-ink);
  font-weight: 600;
  background: color-mix(in oklab, var(--halo-ink) 5%, transparent);
  border-color: transparent;
  box-shadow: none;
}
.halo-tab[data-on="true"] svg { color: var(--halo-tint); }
.halo-tab svg { opacity: .78; }
.halo-card[data-narrow="true"] .halo-tab { gap: 4px; padding: 0 5px; font-size: 9.25px; }
.halo-card[data-narrow="true"] .halo-tab svg { width: 11px; height: 11px; }

.halo-act:focus-visible,
.halo-tab:focus-visible,
.halo-menu-item:focus-visible,
.halo-seg button:focus-visible,
.halo-menu-check input:focus-visible,
.halo-docs-pick:focus-visible,
.halo-docs-web:focus-visible,
.halo-rail:focus-visible,
.halo-monitor-expand:focus-visible {
  outline: 2px solid color-mix(in oklab, var(--halo-tint) 55%, transparent);
  outline-offset: 1px;
}

/* ── menu ───────────────────────────────────────────────────────────────── */
.halo-menu {
  position: absolute;
  top: 44px;
  right: 7px;
  z-index: 12;
  width: 224px;
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  border: 1px solid var(--halo-line);
  border-radius: 11px;
  background: color-mix(in oklab, var(--halo-surface) 98%, transparent);
  box-shadow: 0 22px 48px -26px color-mix(in oklab, var(--ui-base, #111) 42%, transparent), 0 4px 12px -8px color-mix(in oklab, var(--ui-base, #111) 25%, transparent);
  animation: halo-menu-in 130ms ease-out both;
}
@keyframes halo-menu-in { from { opacity: 0; transform: translateY(-3px) scale(.99); } to { opacity: 1; transform: none; } }
.halo-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--halo-ink-2);
  font: inherit;
  font-size: 10.75px;
  text-align: left;
  cursor: pointer;
}
.halo-menu-item:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 5%, transparent); }
.halo-menu-item svg { flex: none; color: var(--halo-ink-3); }
.halo-menu-sep { height: 1px; margin: 4px 5px; background: var(--halo-line); }
.halo-menu-label { padding: 5px 8px 3px; font-size: 8.5px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--halo-ink-4); }
.halo-seg { display: flex; gap: 2px; padding: 2px; border: 1px solid var(--halo-line); border-radius: 7px; background: color-mix(in oklab, var(--halo-ink) 3%, transparent); }
.halo-seg button { flex: 1; height: 22px; border: 0; border-radius: 5px; background: transparent; color: var(--halo-ink-3); font: inherit; font-size: 9.75px; cursor: pointer; }
.halo-seg button:hover { color: var(--halo-ink); }
.halo-seg button[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 7%, transparent); color: var(--halo-ink); font-weight: 600; }
.halo-menu-check { display: flex; align-items: center; gap: 7px; height: 26px; padding: 0 8px; color: var(--halo-ink-2); font-size: 10.75px; cursor: pointer; }
.halo-menu-check input { width: 12px; height: 12px; margin: 0; accent-color: var(--halo-tint); }
.halo-menu-stamp { margin-top: 4px; padding: 5px 8px 3px; border-top: 1px solid var(--halo-line); font-family: var(--dt-font-mono, monospace); font-size: 8.5px; color: var(--halo-ink-4); }

/* ── mini computer (collapsed monitor) ──────────────────────────────────── */
.halo-card[data-compact-style="monitor"] { padding: 8px 10px 0; border-radius: 16px; }
.halo-card[data-compact-style="monitor"] .halo-head { height: 100%; min-height: 100%; padding: 0; display: block; cursor: pointer; }
.halo-monitor { height: 100%; display: flex; flex-direction: column; }
.halo-monitor-screen {
  position: relative;
  height: 114px;
  flex: none;
  overflow: hidden;
  border-radius: 8px;
  background: radial-gradient(120% 90% at 50% 0%, #1b1b21, #08080a 74%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, .07),
    inset 0 0 28px rgba(0, 0, 0, .65),
    0 1px 0 rgba(255, 255, 255, .05);
}
.halo-monitor-screen[data-busy="true"] { box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--halo-tint) 35%, transparent), inset 0 0 28px rgba(0, 0, 0, .65), 0 0 22px -6px color-mix(in oklab, var(--halo-tint) 25%, transparent); }
.halo-monitor-frame { width: 100%; height: 100%; display: block; object-fit: cover; filter: saturate(.92) contrast(1.03); }
.halo-monitor-boot { display: grid; place-items: center; height: 100%; }
.halo-monitor-glare { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(145deg, rgba(255,255,255,.11), transparent 34%); }
.halo-monitor-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 5px;
  border-radius: 99px;
  background: rgba(8, 8, 10, .62);
  color: #f4f4f5;
  font-family: var(--dt-font-mono, monospace);
  font-size: 7.25px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.halo-monitor-badge i { width: 4px; height: 4px; border-radius: 50%; }
.halo-monitor-badge i[data-tone="working"] { background: var(--halo-tint); animation: halo-pulse 1.4s ease-in-out infinite; }
.halo-monitor-badge i[data-tone="screen"] { background: #6bd586; }
.halo-monitor-badge i[data-tone="ready"] { background: #9a9aa2; }
.halo-monitor-progress { position: absolute; left: 8px; right: 8px; bottom: 6px; height: 2px; overflow: hidden; border-radius: 2px; background: rgba(255,255,255,.12); }
.halo-monitor-progress::after { content: ""; position: absolute; top: 0; bottom: 0; width: 40%; border-radius: 2px; background: var(--halo-tint); animation: halo-sweep 1.4s ease-in-out infinite; }
.halo-monitor-chin { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 2px; }
.halo-monitor-cam { width: 3px; height: 3px; flex: none; border-radius: 50%; background: var(--halo-ink-4); }
.halo-monitor-name { flex: none; max-width: 64px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; font-weight: 600; color: var(--halo-ink); }
.halo-monitor-status { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9.25px; color: var(--halo-ink-3); }
.halo-monitor-expand {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  flex: none;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--halo-ink-3);
  opacity: 0;
  transform: translateY(2px);
  transition: opacity 120ms ease, transform 120ms ease, background-color 120ms ease;
  cursor: pointer;
}
.halo-card:hover .halo-monitor-expand { opacity: 1; transform: none; }
.halo-monitor-expand:hover { background: color-mix(in oklab, var(--halo-ink) 1%, transparent); color: var(--halo-ink); }
.halo-monitor-neck { width: 7px; height: 5px; margin: auto auto 0; border-radius: 0 0 3px 3px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); }
.halo-monitor-base { width: 62px; height: 4px; flex: none; margin: 0 auto; border-radius: 99px; background: color-mix(in oklab, var(--halo-ink) 16%, transparent); box-shadow: 0 1px 0 color-mix(in oklab, var(--halo-ink) 5%, transparent); }

/* ── side rail (docked) ──────────────────────────────────────────────────── */
.halo-card[data-compact-style="rail"] { padding: 0; border-right: 0; border-radius: 12px 0 0 12px; }
.halo-card[data-compact-style="rail"] .halo-head { height: 100%; min-height: 100%; padding: 0; display: block; cursor: pointer; }
.halo-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  padding: 8px 0 6px;
  border: 0;
  background: transparent;
  color: var(--halo-ink);
  font: inherit;
  cursor: pointer;
}
.halo-rail:hover { background: color-mix(in oklab, var(--halo-tint) 5%, transparent); }
.halo-rail-orb { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; }
.halo-rail-label { writing-mode: vertical-rl; font-family: var(--dt-font-mono, monospace); font-size: 6.5px; font-weight: 600; letter-spacing: .22em; color: var(--halo-ink-3); }
.halo-rail-screen { position: relative; display: grid; place-items: center; width: 30px; height: 20px; overflow: hidden; border-radius: 3px; background: #0b0b0e; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.halo-rail-screen img { width: 100%; height: 100%; object-fit: cover; }
.halo-rail-screen i { width: 9px; height: 1px; border-radius: 1px; background: rgba(255,255,255,.18); }
.halo-rail-screen[data-busy="true"] { box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--halo-tint) 42%, transparent), 0 0 12px -4px color-mix(in oklab, var(--halo-tint) 40%, transparent); }
.halo-rail-state { display: flex; align-items: center; gap: 3px; }
.halo-rail-state i { width: 4px; height: 4px; border-radius: 50%; }
.halo-rail-state i[data-tone="busy"] { background: var(--halo-tint); animation: halo-pulse 1.6s ease-in-out infinite; }
.halo-rail-state i[data-tone="idle"] { background: #6bd586; }
.halo-rail-state span { display: none; }
.halo-rail-open { display: grid; place-items: center; margin-top: auto; width: 18px; height: 18px; border-radius: 5px; color: var(--halo-ink-4); }
.halo-rail:hover .halo-rail-open { color: var(--halo-tint); background: color-mix(in oklab, var(--halo-tint) 8%, transparent); }

/* ── docs / local document viewer ────────────────────────────────────────── */
.halo-pane { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.halo-pane[hidden] { display: none !important; }
.halo-pane > .halo-preview, .halo-pane > .halo-docs { flex: 1; min-height: 0; }
.halo-docs { position: relative; display: flex; flex-direction: column; min-height: 0; }
.halo-docs-bar { display: flex; align-items: center; gap: 7px; height: 38px; min-height: 38px; padding: 0 10px; border-bottom: 1px solid var(--halo-line); }
.halo-docs-file { display: flex; align-items: center; gap: 5px; min-width: 0; color: var(--halo-ink-2); font-size: 10px; }
.halo-docs-file svg { flex: none; color: var(--halo-ink-3); }
.halo-docs-file b { max-width: 145px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; color: var(--halo-ink); }
.halo-docs-file span { color: var(--halo-ink-4); font-family: var(--dt-font-mono, monospace); font-size: 8.5px; }
.halo-docs-spacer { flex: 1; }
.halo-docs-seg { display: flex; gap: 1px; padding: 2px; border: 1px solid var(--halo-line); border-radius: 6px; }
.halo-docs-seg button { height: 19px; padding: 0 6px; border: 0; border-radius: 4px; background: transparent; color: var(--halo-ink-3); font: inherit; font-size: 9px; cursor: pointer; }
.halo-docs-seg button[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 6%, transparent); color: var(--halo-ink); }
.halo-docs-scroll { flex: 1; min-height: 0; overflow: auto; padding: 14px 18px 20px; color: var(--halo-ink-2); font-size: 11.5px; line-height: 1.62; }
.halo-docs-scroll .halo-md { color: var(--halo-ink-2); }
.halo-docs-scroll .halo-md h1, .halo-docs-scroll .halo-md h2, .halo-docs-scroll .halo-md h3, .halo-docs-scroll .halo-md h4 { color: var(--halo-ink); letter-spacing: -.01em; }
.halo-docs-scroll .halo-md h1 { font-size: 1.34em; }
.halo-docs-scroll .halo-md h2 { font-size: 1.14em; }
.halo-docs-scroll .halo-md a { color: var(--halo-tint); text-decoration: none; }
.halo-docs-scroll .halo-md a:hover { text-decoration: underline; }
.halo-docs-source { margin: 0; font-family: var(--dt-font-mono, monospace); font-size: 9.75px; line-height: 1.65; color: var(--halo-ink-2); white-space: pre-wrap; overflow-wrap: anywhere; }
.halo-docs-foot { display: flex; align-items: center; gap: 8px; height: 24px; min-height: 24px; padding: 0 10px; border-top: 1px solid var(--halo-line); color: var(--halo-ink-4); font-size: 8.5px; font-family: var(--dt-font-mono, monospace); }
.halo-docs-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; max-width: 300px; margin: auto; padding: 20px; text-align: center; }
.halo-docs-empty-icon { display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 10px; border-radius: 10px; border: 1px solid var(--halo-line); background: color-mix(in oklab, var(--halo-ink) 3%, transparent); color: var(--halo-ink-3); }
.halo-docs-empty b { color: var(--halo-ink); font-size: 12px; font-weight: 600; }
.halo-docs-empty p { margin: 5px 0 12px; color: var(--halo-ink-3); font-size: 10.5px; line-height: 1.55; }
.halo-docs-pick { height: 26px; padding: 0 12px; border: 1px solid color-mix(in oklab, var(--halo-tint) 30%, transparent); border-radius: 7px; background: color-mix(in oklab, var(--halo-tint) 9%, transparent); color: var(--halo-ink); font: inherit; font-size: 10px; font-weight: 600; cursor: pointer; }
.halo-docs-pick:hover { border-color: color-mix(in oklab, var(--halo-tint) 52%, transparent); background: color-mix(in oklab, var(--halo-tint) 13%, transparent); }
.halo-docs-hint { margin-top: 7px; font-family: var(--dt-font-mono, monospace); font-size: 8px; color: var(--halo-ink-4); }
.halo-docs-web { margin-top: 12px; border: 0; background: transparent; color: var(--halo-ink-4); font: inherit; font-size: 9px; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.halo-docs-web:hover { color: var(--halo-ink-2); }
.halo-docs-error { position: absolute; left: 10px; right: 10px; bottom: 28px; padding: 5px 7px; border-radius: 5px; background: color-mix(in oklab, var(--ui-red, #cf2d56) 10%, transparent); color: var(--ui-red, #cf2d56); font-size: 9px; }
.halo-docs-drop { position: absolute; inset: 8px; display: grid; place-items: center; border: 1px dashed color-mix(in oklab, var(--halo-tint) 55%, transparent); border-radius: 10px; background: color-mix(in oklab, var(--halo-surface) 88%, transparent); color: var(--halo-tint); font-size: 10px; font-weight: 600; pointer-events: none; }

/* ── inline video + picture in picture ───────────────────────────────────── */
.halo-video-wrap { position: relative; flex: 1; min-height: 0; display: grid; place-items: center; background: #070709; }
.halo-video { width: 100%; height: 100%; display: block; object-fit: contain; background: #000; }
.halo-video-badge { position: absolute; top: 9px; left: 9px; display: inline-flex; align-items: center; gap: 4px; padding: 3px 6px; border-radius: 4px; background: rgba(6,6,8,.66); color: #f2f2f4; font-family: var(--dt-font-mono, monospace); font-size: 8px; letter-spacing: .08em; text-transform: uppercase; }
.halo-preview-live { display: inline-flex; align-items: center; gap: 4px; color: var(--ui-green, #0f6d4a); font-family: var(--dt-font-mono, monospace); font-size: 8px; }
.halo-preview-live::before { content: ""; width: 4px; height: 4px; border-radius: 50%; background: currentColor; }


/* ── v2.1 polish pass: stand, dock, docs reading surface ─────────────────── */
.halo-monitor-neck {
  width: 14px;
  height: 8px;
  margin: 6px auto 0;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 20%, transparent), color-mix(in oklab, var(--halo-ink) 9%, transparent));
  clip-path: polygon(30% 0, 70% 0, 100% 100%, 0 100%);
}
.halo-monitor-base {
  width: 60px;
  height: 5px;
  margin: 0 auto;
  border-radius: 99px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 20%, transparent), color-mix(in oklab, var(--halo-ink) 10%, transparent));
  box-shadow: 0 2px 5px -2px color-mix(in oklab, var(--ui-base, #111) 45%, transparent), inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 10%, transparent);
}

.halo-rail { gap: 7px; padding: 10px 5px 8px; align-items: center; }
.halo-rail-orb { width: 26px; height: 26px; }
.halo-rail-name { max-width: 52px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--halo-ink); font-size: 9.25px; font-weight: 650; letter-spacing: -.01em; }
.halo-rail-kicker { margin-top: -4px; font-family: var(--dt-font-mono, monospace); font-size: 6.5px; font-weight: 600; letter-spacing: .18em; text-transform: uppercase; color: var(--halo-ink-4); }
.halo-rail-screen { width: 48px; height: 30px; border-radius: 4px; }
.halo-rail-state { gap: 4px; margin-top: 1px; }
.halo-rail-state span { display: inline; color: var(--halo-ink-3); font-family: var(--dt-font-mono, monospace); font-size: 6.75px; letter-spacing: .05em; text-transform: uppercase; }
.halo-rail-open { width: 20px; height: 20px; border: 1px solid var(--halo-line); border-radius: 6px; background: color-mix(in oklab, var(--halo-ink) 3%, transparent); }

.halo-docs-clear { height: 19px; padding: 0 6px; border: 0; border-radius: 4px; background: transparent; color: var(--halo-ink-4); font: inherit; font-size: 8.5px; cursor: pointer; }
.halo-docs-clear:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 5%, transparent); }
.halo-docs { isolation: isolate; }
.halo-docs[data-doc="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: 24px; height: 20px; background: linear-gradient(180deg, transparent, color-mix(in oklab, var(--halo-surface) 92%, transparent)); pointer-events: none; z-index: 2; }
.halo-docs-scroll { scrollbar-width: thin; scrollbar-color: color-mix(in oklab, var(--halo-ink) 22%, transparent) transparent; }
.halo-docs-scroll::-webkit-scrollbar { width: 7px; }
.halo-docs-scroll::-webkit-scrollbar-track { background: transparent; }
.halo-docs-scroll::-webkit-scrollbar-thumb { border-radius: 99px; background: color-mix(in oklab, var(--halo-ink) 20%, transparent); }
.halo-docs-scroll::-webkit-scrollbar-thumb:hover { background: color-mix(in oklab, var(--halo-ink) 32%, transparent); }
.halo-docs-body { max-width: 70ch; margin: 0 auto; }
.halo-docs-body > .halo-md:first-child { margin-top: 0; }
.halo-doc-table-wrap { width: 100%; margin: 8px 0 12px; overflow-x: auto; border: 1px solid var(--halo-line); border-radius: 8px; }
.halo-doc-table { width: 100%; border-collapse: collapse; font-size: 10px; line-height: 1.45; color: var(--halo-ink-2); }
.halo-doc-table th { padding: 6px 9px; border-bottom: 1px solid var(--halo-line); background: color-mix(in oklab, var(--halo-ink) 3%, transparent); color: var(--halo-ink); font-size: 8.5px; font-weight: 650; letter-spacing: .07em; text-transform: uppercase; text-align: left; white-space: nowrap; }
.halo-doc-table td { padding: 6px 9px; border-bottom: 1px solid color-mix(in oklab, var(--halo-ink) 6%, transparent); vertical-align: top; }
.halo-doc-table tbody tr:last-child td { border-bottom: 0; }
.halo-doc-table tbody tr:hover td { background: color-mix(in oklab, var(--halo-tint) 3%, transparent); }

/* The resize affordance is on hover; at rest the footer stays quiet. */
.halo-grip[data-edge="se"]::after { opacity: 0; transition: opacity 140ms ease; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: .55; }
.halo-menu { width: 232px; }


/* ── v2.1 final contrast + affordances ───────────────────────────────────── */
.halo-card {
  --halo-line: color-mix(in oklab, var(--ui-text-primary, #ededed) 12%, transparent);
  --halo-line-strong: color-mix(in oklab, var(--ui-text-primary, #ededed) 21%, transparent);
  --halo-surface: var(--dt-card, var(--ui-bg-elevated, #1b1b1e));
  background-color: var(--halo-surface);
  border-color: var(--halo-line);
  box-shadow:
    0 36px 84px -30px color-mix(in oklab, var(--ui-base, #111) 42%, transparent),
    0 12px 30px -22px color-mix(in oklab, var(--ui-base, #111) 28%, transparent),
    0 0 0 1px color-mix(in oklab, var(--ui-base, #111) 6%, transparent),
    inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 9%, transparent);
}
.halo-tab { color: var(--halo-ink-2); position: relative; }
.halo-tab[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 7%, transparent); color: var(--halo-ink); }
.halo-tab[data-on="true"]::after { content: ""; position: absolute; left: 7px; right: 7px; bottom: -4px; height: 2px; border-radius: 2px; background: var(--halo-tint); }
.halo-status, .halo-status-text { color: var(--halo-ink-2); }
.halo-dragpill { opacity: .64; }
.halo-grip[data-edge="se"]::after { opacity: .22; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: .58; }

.halo-monitor-neck { width: 16px; height: 8px; margin: 5px auto 0; background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 26%, transparent), color-mix(in oklab, var(--halo-ink) 12%, transparent)); }
.halo-monitor-base { width: 72px; height: 6px; background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 26%, transparent), color-mix(in oklab, var(--halo-ink) 12%, transparent)); }

.halo-rail { gap: 8px; padding: 10px 6px 8px; }
.halo-rail-name { max-width: 60px; font-size: 9.5px; }
.halo-rail-screen { width: 54px; height: 36px; }
.halo-rail-screen svg { color: var(--halo-ink-3); opacity: .8; }
.halo-rail-state { margin-top: 0; }
.halo-rail-state span { color: var(--halo-ink-2); font-size: 7.25px; letter-spacing: .06em; }
.halo-rail-open { width: 21px; height: 21px; }

.halo-docs-clear { height: 20px; padding: 0 7px; border-radius: 5px; color: var(--halo-ink-3); font: inherit; font-size: 8.75px; cursor: pointer; }
.halo-docs-clear:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); }
.halo-docs-more {
  position: absolute;
  right: 12px;
  bottom: 30px;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--halo-line);
  border-radius: 99px;
  background: color-mix(in oklab, var(--halo-surface) 92%, transparent);
  box-shadow: 0 4px 12px -6px color-mix(in oklab, var(--ui-base, #111) 35%, transparent);
  color: var(--halo-ink-2);
  font-family: var(--dt-font-mono, monospace);
  font-size: 8.5px;
  cursor: pointer;
}
.halo-docs-more:hover { border-color: color-mix(in oklab, var(--halo-tint) 40%, transparent); color: var(--halo-ink); }


/* Docked rail: just the bot, its state, and a way back. */
.halo-rail { gap: 9px; padding: 12px 6px 8px; }
.halo-rail-name { max-width: 52px; font-size: 10px; }
.halo-rail-state { margin-top: 0; gap: 4px; }
.halo-rail-state span { text-transform: none; font-family: var(--dt-font-sans, inherit); font-size: 8.5px; letter-spacing: .01em; color: var(--halo-ink-2); }
.halo-rail-open { width: 22px; height: 22px; }
.halo-grip[data-edge="se"]::after { opacity: .38; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: .7; }


.halo-preview-pip { width: auto; padding: 0 6px; display: inline-flex; gap: 3px; font-family: var(--dt-font-mono, monospace); font-size: 8.5px; }
.halo-preview-pip[data-on="true"] { color: var(--halo-tint); background: color-mix(in oklab, var(--halo-tint) 10%, transparent); }
.halo-md p, .halo-md li { text-wrap: pretty; }
.halo-docs-scroll { overflow-y: scroll; scrollbar-gutter: stable; }


.halo-card[data-compact-style="rail"] { border-left: 2px solid color-mix(in oklab, var(--halo-tint) 26%, transparent); }
.halo-seg button[data-on="true"] { background: color-mix(in oklab, var(--halo-tint) 10%, transparent); color: var(--halo-ink); }


/* ── edge peek + drag-to-dock ───────────────────────────────────────────── */
.halo-card[data-compact-style="peek"] {
  border-left: 2px solid color-mix(in oklab, var(--halo-tint) 30%, transparent);
  transform: translateX(calc(100% - 22px));
  transition: transform 190ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms ease, border-color 180ms ease;
}
.halo-card[data-compact-style="peek"][data-dock-side="left"] {
  border-left: 0;
  border-right: 2px solid color-mix(in oklab, var(--halo-tint) 30%, transparent);
  border-radius: 0 12px 12px 0;
  transform: translateX(calc(-100% + 22px));
}
.halo-card[data-compact-style="peek"]:hover,
.halo-card[data-compact-style="peek"]:focus-within {
  transform: translateX(0);
}
.halo-card[data-compact-style="rail"][data-dock-side="left"] {
  border-left: 1px solid var(--halo-line);
  border-right: 2px solid color-mix(in oklab, var(--halo-tint) 26%, transparent);
  border-radius: 0 12px 12px 0;
}
.halo-peek-grip {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 4;
  width: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  pointer-events: none;
  transition: opacity 120ms ease;
}
.halo-card[data-dock-side="left"] .halo-peek-grip { left: auto; right: 0; }
.halo-peek-grip::before {
  content: "";
  width: 2px;
  height: 8px;
  border-radius: 2px;
  background: color-mix(in oklab, var(--halo-tint) 62%, transparent);
}
.halo-peek-avatar { display: grid; place-items: center; width: 14px; height: 14px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1px color-mix(in oklab, var(--halo-ink) 12%, transparent); }
.halo-peek-avatar > * { width: 100%; height: 100%; }
.halo-peek-grip i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}
.halo-peek-grip i[data-tone="busy"] {
  background: var(--halo-tint);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 15%, transparent);
  animation: halo-pulse 1.7s ease-in-out infinite;
}
.halo-peek-grip i[data-tone="idle"] { background: var(--ui-green, #0f6d4a); }
.halo-peek-arrow { color: var(--halo-ink-4); }
.halo-card[data-compact-style="peek"]:hover .halo-peek-grip,
.halo-card[data-compact-style="peek"]:focus-within .halo-peek-grip { opacity: 0; }

.halo-dock-hint {
  position: absolute;
  top: 18%;
  bottom: 18%;
  width: 14px;
  z-index: 20;
  border: 1px solid color-mix(in oklab, var(--halo-tint) 65%, transparent);
  border-radius: 8px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--halo-tint) 78%, transparent), color-mix(in oklab, var(--halo-tint) 48%, transparent));
  box-shadow: 0 0 32px color-mix(in oklab, var(--halo-tint) 50%, transparent), inset 0 1px 0 rgba(255,255,255,.35);
  pointer-events: none;
  animation: halo-dock-pulse 1.15s ease-in-out infinite;
}
.halo-dock-hint::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5px;
  height: 5px;
  border-top: 2px solid #fff;
  border-right: 2px solid #fff;
  transform: translate(-50%, -50%) rotate(45deg);
}
.halo-dock-hint[data-side="left"]::before { transform: translate(-50%, -50%) rotate(-135deg); }
.halo-dock-hint::after {
  content: "DOCK";
  position: absolute;
  top: -22px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--halo-tint);
  color: var(--dt-primary-solid-foreground, #fff);
  font-family: var(--dt-font-mono, monospace);
  font-size: 7px;
  font-weight: 700;
  letter-spacing: .08em;
  white-space: nowrap;
}
.halo-dock-hint[data-side="right"] { right: 0; }
.halo-dock-hint[data-side="left"] { left: 0; }
@keyframes halo-dock-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .halo-card[data-compact-style="peek"] { transition: none !important; }
  .halo-dock-hint { animation: none !important; opacity: 1; }
}








/* Peek at rest shows only the avatar + live dot; sliding out reveals the rail. */
.halo-card[data-compact-style="peek"] .halo-rail-orb,
.halo-card[data-compact-style="peek"] .halo-rail-name,
.halo-card[data-compact-style="peek"] .halo-rail-state,
.halo-card[data-compact-style="peek"] .halo-rail-open {
  opacity: 0;
  transition: opacity 120ms ease;
}
.halo-card[data-compact-style="peek"]:hover .halo-rail-orb,
.halo-card[data-compact-style="peek"]:hover .halo-rail-name,
.halo-card[data-compact-style="peek"]:hover .halo-rail-state,
.halo-card[data-compact-style="peek"]:hover .halo-rail-open,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-orb,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-name,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-state,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-open {
  opacity: 1;
}
.halo-card[data-compact-style="peek"] .halo-peek-grip { opacity: 1; }
.halo-card[data-compact-style="peek"]:hover .halo-peek-grip,
.halo-card[data-compact-style="peek"]:focus-within .halo-peek-grip { opacity: 0; }
.halo-peek-grip i { width: 6px; height: 6px; box-shadow: 0 0 0 2px var(--halo-surface); }

@media (prefers-reduced-motion: reduce) {

  .halo-card, .halo-msg, .halo-pop-ring, .halo-body[data-tab] > * { animation: none !important; }
  .halo-card[data-anim="true"] { transition: none !important; }
  .halo-orb::after, .halo-dot, .halo-sweep::after, .halo-spin, .halo-thinking .halo-dots i,
  .halo-caret, .halo-wave i, .halo-skeleton i, .halo-empty-orb::after, .halo-screen-img, .halo-screen-spinner, .halo-tab-dot { animation: none !important; }
}
`;
function installStyles(doc = typeof document === "undefined" ? null : document) {
  if (!doc) {
    return;
  }
  doc.getElementById(STYLE_ID)?.remove();
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  doc.head.appendChild(style);
}

// src/index.jsx
var ID = "halo";
var PANES_AREA2 = SDK5.PANES_AREA || "panes";
var PALETTE_AREA2 = SDK5.PALETTE_AREA || "palette";
var ctx2 = null;
var paneDisposer = null;
var visible = false;
function show() {
  if (!ctx2 || paneDisposer) {
    return;
  }
  try {
    paneDisposer = ctx2.register({
      id: "window",
      area: PANES_AREA2,
      title: "Halo",
      data: {
        placement: "floating",
        anchor: "top-left",
        width: "448px",
        height: "600px",
        // A collapsed core pane would unmount the card; Halo owns its own
        // compact state, so keep the body mounted across shell visibility.
        lifecycleKeepAlive: true
      },
      render: () => jsx3(HaloWindow, { onHide: hide })
    });
    visible = true;
    saveHidden(false);
  } catch (error) {
    console.error("[halo] could not register the floating pane", error);
  }
}
function hide() {
  try {
    paneDisposer?.();
  } catch {
  }
  paneDisposer = null;
  visible = false;
  saveHidden(true);
}
function toggle() {
  if (visible) {
    hide();
  } else {
    show();
  }
}
var plugin = {
  id: ID,
  name: "Halo",
  description: "A floating bot station \u2014 chat, the bot\u2019s screen, terminal output and any web surface, dragged and resized over your work.",
  defaultEnabled: true,
  register(context) {
    ctx2 = context;
    setPluginContext(context);
    bindStore(context);
    installStyles();
    console.info(`[halo] ${BUILD} loaded`);
    try {
      document.documentElement.dataset.haloBuild = BUILD;
    } catch {
    }
    try {
      context.register({
        id: "toggle",
        area: PALETTE_AREA2,
        data: {
          id: `${ID}.toggle`,
          label: "Halo \u2014 floating bot station",
          keywords: ["bot", "float", "floating", "window", "chat", "assistant", "halo", "screen", "desktop", "terminal", "console"],
          detail: () => `${BUILD} \xB7 ${visible ? "open" : "hidden"}`,
          detailVariant: "state",
          keepOpen: true,
          run: toggle
        }
      });
    } catch (error) {
      console.error("[halo] palette row failed", error);
    }
    if (!loadHidden()) {
      show();
    }
    let stopAuto = () => {
    };
    try {
      stopAuto = bindAutoScreen(context, { show });
    } catch (error) {
      console.error("[halo] auto-screen binding failed", error);
    }
    try {
      if (!context.storage.get("announced-v2", false) && typeof SDK5.host.notify === "function") {
        SDK5.host.notify({
          title: "Halo is on",
          message: "It pops out the bot\u2019s screen when a bot starts using its desktop. Drag the header; resize from any edge.",
          kind: "info"
        });
        context.storage.set("announced-v2", true);
      }
    } catch {
    }
    try {
      window.__halo = { build: BUILD, hide, show, toggle };
    } catch {
    }
    context.onDispose?.(() => {
      stopAuto();
      try {
        paneDisposer?.();
      } catch {
      }
      paneDisposer = null;
      visible = false;
    });
  }
};
var index_default = plugin;
export {
  index_default as default
};
