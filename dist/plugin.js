// src/index.jsx
import * as SDK3 from "@hermes/plugin-sdk";
import { jsx as jsx3 } from "react/jsx-runtime";

// src/HaloWindow.jsx
import * as SDK2 from "@hermes/plugin-sdk";
import { memo, useCallback as useCallback2, useEffect as useEffect2, useLayoutEffect, useRef as useRef2, useState as useState2 } from "react";

// src/format.js
var TOOL_META = {
  terminal: ["Terminal", "terminal"],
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
  "chevron-right": "M6.5 4l4 4-4 4",
  maximize: "M6 2.75H2.75V6M10 2.75h3.25V6M6 13.25H2.75V10M10 13.25h3.25V10",
  minimize: "M2.75 6H6V2.75M13.25 6H10V2.75M2.75 10H6v3.25M13.25 10H10v3.25",
  "arrow-up": "M8 13V3M3.75 7.25L8 3l4.25 4.25",
  stop: "M4.25 4.25h7.5v7.5h-7.5z",
  external: "M9.5 3h3.5v3.5M13 3L7.5 8.5M11.5 9.75v2.5a1 1 0 01-1 1h-7a1 1 0 01-1-1v-7a1 1 0 011-1h2.5",
  terminal: "M3 4.25l3.5 3.5L3 11.25M8.5 11.75h4.5",
  file: "M9 2.75H4.5a1 1 0 00-1 1v8.5a1 1 0 001 1h7a1 1 0 001-1V6.25L9 2.75zM9 2.75v3.5h3.5",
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
  image: "M2.75 4.25a1 1 0 011-1h8.5a1 1 0 011 1v7.5a1 1 0 01-1 1h-8.5a1 1 0 01-1-1v-7.5zM2.75 10l3-3 2.25 2.25 2-2 3.25 3.25M6 6.3h.01"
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
  compact: false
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
    compact: raw.compact === true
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

// src/HaloWindow.jsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var clamp = (value, lo, hi) => Math.min(Math.max(value, lo), hi);
var STARTERS = [
  { icon: "sparkles", text: "Plan my next step" },
  { icon: "terminal", text: "Write a quick script" },
  { icon: "globe", text: "Explain a concept" }
];
function orbColor(profile) {
  try {
    return typeof SDK2.profileColor === "function" ? SDK2.profileColor(profile) : "";
  } catch {
    return "";
  }
}
function Orb({ profile, name, size }) {
  const AgentOrb2 = SDK2.AgentOrb;
  if (AgentOrb2) {
    try {
      return /* @__PURE__ */ jsx2(AgentOrb2, { profile, size });
    } catch {
    }
  }
  return /* @__PURE__ */ jsx2("span", { className: "halo-orb-fallback", style: { width: size, height: size }, children: String(name || "H").slice(0, 1).toUpperCase() });
}
var Markdown = memo(function Markdown2({ text }) {
  const MessageTextContent2 = SDK2.MessageTextContent;
  if (MessageTextContent2) {
    try {
      return /* @__PURE__ */ jsx2("div", { className: "halo-md", children: /* @__PURE__ */ jsx2(MessageTextContent2, { text }) });
    } catch {
    }
  }
  return /* @__PURE__ */ jsx2("div", { className: "halo-md", style: { whiteSpace: "pre-wrap" }, children: text });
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
function useTicker(active) {
  const [, setTick] = useState2(0);
  useEffect2(() => {
    if (!active) {
      return void 0;
    }
    const timer = window.setInterval(() => setTick((t) => (t + 1) % 1e5), 1e3);
    return () => window.clearInterval(timer);
  }, [active]);
}
function HaloView({ session, onHide }) {
  const layerRef = useRef2(null);
  const cardRef = useRef2(null);
  const scrollRef = useRef2(null);
  const inputRef = useRef2(null);
  const [stage, setStage] = useState2({ w: 0, h: 0, top: 0 });
  const [geo, setGeo] = useState2(() => loadLayout());
  const [compact, setCompact] = useState2(() => loadLayout().compact === true);
  const [focus, setFocus] = useState2(false);
  const [dragging, setDragging] = useState2(false);
  const [live, setLive] = useState2(false);
  const [value, setValue] = useState2("");
  const [atBottom, setAtBottom] = useState2(true);
  const drag = useRef2(null);
  const resize = useRef2(null);
  const suppressClick = useRef2(false);
  const geoRef = useRef2(geo);
  geoRef.current = geo;
  const status = statusLine(session);
  const busy = Boolean(session.busy);
  useTicker(busy);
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
  useEffect2(() => {
    if (!stage.w || !stage.h) {
      return;
    }
    setGeo((current) => {
      const next = clampGeo(current, stage);
      return equal(current, next) ? current : next;
    });
  }, [stage.w, stage.h]);
  const focusSize = {
    w: Math.min(676, Math.max(LIMITS.minW, stage.w - LIMITS.edge * 2)),
    h: Math.min(848, Math.max(LIMITS.minH, stage.h - (stage.top || 0) - LIMITS.edge * 2)),
    right: LIMITS.edge,
    bottom: LIMITS.edge
  };
  const compactGeo = (() => {
    const topGuard = stage.top || 0;
    const w = clamp(Math.max(340, geo.w), Math.min(LIMITS.minW, stage.w - LIMITS.edge * 2), Math.max(280, stage.w - LIMITS.edge * 2));
    const h = 84;
    const right = clamp(geo.right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin));
    const bottom = clamp(geo.bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin));
    return { w, h, right, bottom };
  })();
  const effective = compact ? compactGeo : clampGeo(focus ? focusSize : geo, stage);
  const persist = useCallback2((next) => {
    setGeo(next);
    saveLayout({ ...next, compact });
  }, [compact]);
  const setCompactMode = useCallback2(
    (next) => {
      setCompact(next);
      saveLayout({ ...geoRef.current, compact: next });
      if (!next) {
        window.setTimeout(() => inputRef.current?.focus(), 220);
      }
    },
    []
  );
  const onHeadPointerDown = useCallback2(
    (event) => {
      if (event.button !== 0 || event.target.closest("[data-halo-no-drag],button,input,textarea,a")) {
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
        persist({ ...geoRef.current, right: started.right - started.dx, bottom: started.bottom - started.dy });
      }
    },
    [persist]
  );
  const toggleFocus = useCallback2(() => {
    if (compact) {
      setCompactMode(false);
    }
    setFocus((current) => !current);
    setLive(true);
    window.setTimeout(() => setLive(false), 230);
  }, [compact, setCompactMode]);
  const onHeadClick = useCallback2(
    (event) => {
      if (suppressClick.current || event.target.closest("[data-halo-no-drag],button")) {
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
  useEffect2(() => {
    setAtBottom(true);
  }, [session.runtimeId]);
  useEffect2(() => {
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
  const statusText = status.text;
  const since = status.since || session.turnStartedAt;
  const usage = session.usage || {};
  const contextPercent = typeof usage.context_percent === "number" ? usage.context_percent : null;
  const model = modelLabel(session.model);
  const hasThread = session.messages.length > 0;
  return /* @__PURE__ */ jsx2("div", { className: "halo-layer", ref: layerRef, children: visible2 && /* @__PURE__ */ jsxs2(
    "div",
    {
      className: "halo-card",
      "data-anim": live || dragging ? "false" : "true",
      "data-busy": busy ? "true" : "false",
      "data-compact": compact ? "true" : "false",
      "data-dragging": dragging ? "true" : "false",
      ref: cardRef,
      style: { ...cardStyle, ...tint ? { "--halo-tint": tint } : {} },
      children: [
        /* @__PURE__ */ jsx2("div", { className: "halo-aura" }),
        /* @__PURE__ */ jsx2("span", { className: "halo-dragpill" }),
        /* @__PURE__ */ jsxs2(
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
            children: [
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
                  /* @__PURE__ */ jsx2("i", { className: "halo-dot", "data-tone": status.tone }),
                  /* @__PURE__ */ jsx2("span", { className: "halo-status-text", children: statusText }),
                  busy && since ? /* @__PURE__ */ jsxs2("span", { className: "halo-elapsed", children: [
                    "\xB7 ",
                    elapsed(since)
                  ] }) : null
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
                /* @__PURE__ */ jsx2("button", { className: "halo-act", onClick: session.openInWorkspace, title: "Open in the workspace", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "external", size: 15 }) }),
                /* @__PURE__ */ jsx2("button", { className: "halo-act", onClick: () => setCompactMode(true), title: "Collapse", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "chevron-down", size: 15 }) }),
                /* @__PURE__ */ jsx2("span", { className: "halo-act-sep" }),
                /* @__PURE__ */ jsx2("button", { className: "halo-act", "data-danger": "true", onClick: onHide, title: "Hide the window", type: "button", children: /* @__PURE__ */ jsx2(Icon, { name: "close", size: 15 }) })
              ] }) })
            ]
          }
        ),
        busy ? /* @__PURE__ */ jsx2("div", { className: "halo-sweep" }) : null,
        /* @__PURE__ */ jsxs2("div", { className: "halo-body", children: [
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
  ) });
}
function LiveHalo({ onHide }) {
  const session = useBotSession();
  return /* @__PURE__ */ jsx2(HaloView, { onHide, session });
}
function HaloWindow(props) {
  if (props.fixture) {
    return /* @__PURE__ */ jsx2(HaloView, { onHide: props.onHide || (() => {
    }), session: props.fixture });
  }
  return /* @__PURE__ */ jsx2(LiveHalo, { onHide: props.onHide });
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
.halo-card[data-compact="true"] { border-radius: 16px; }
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
.halo-card[data-compact="true"] .halo-head { height: 100%; min-height: 100%; padding: 0 12px 0 14px; }

.halo-orb {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
}
.halo-card[data-compact="true"] .halo-orb { width: 34px; height: 34px; }
.halo-card[data-compact="true"] .halo-name { font-size: 13.5px; }
.halo-card[data-compact="true"] .halo-status { font-size: 11.75px; color: var(--halo-ink-2); }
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
  top: 5px;
  left: 50%;
  width: 34px;
  height: 4px;
  margin-left: -17px;
  border-radius: 3px;
  background: color-mix(in oklab, var(--halo-ink) 24%, transparent);
  opacity: 0.6;
  transition: opacity 160ms ease;
  pointer-events: none;
  z-index: 3;
}
.halo-card:hover .halo-dragpill { opacity: 0.85; }
.halo-card[data-compact="true"] .halo-dragpill { opacity: 0; }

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
.halo-grip[data-edge="se"]::before { right: 11px; bottom: 11px; width: 5px; height: 5px; opacity: 0.45; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: 1; border-color: var(--halo-ink-2); }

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

@media (prefers-reduced-motion: reduce) {
  .halo-card, .halo-msg { animation: none !important; }
  .halo-card[data-anim="true"] { transition: none !important; }
  .halo-orb::after, .halo-dot, .halo-sweep::after, .halo-spin, .halo-thinking .halo-dots i,
  .halo-caret, .halo-wave i, .halo-skeleton i, .halo-empty-orb::after { animation: none !important; }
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
var BUILD = "v1.1.0";
var PANES_AREA2 = SDK3.PANES_AREA || "panes";
var PALETTE_AREA2 = SDK3.PALETTE_AREA || "palette";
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
  description: "A floating bot window \u2014 drag it, resize it, and keep the conversation with you while you work.",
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
          label: "Halo \u2014 floating bot window",
          keywords: ["bot", "float", "floating", "window", "chat", "assistant", "halo"],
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
    try {
      if (!context.storage.get("announced-v1", false) && typeof SDK3.host.notify === "function") {
        SDK3.host.notify({
          title: "Halo is on",
          message: "Drag the window by its header. Resize from the bottom-right corner.",
          kind: "info"
        });
        context.storage.set("announced-v1", true);
      }
    } catch {
    }
    try {
      window.__halo = { build: BUILD, hide, show, toggle };
    } catch {
    }
    context.onDispose?.(() => {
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
