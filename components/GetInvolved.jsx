"use client";

import { useEffect, useRef, useState } from "react";
import { ORG, isSet } from "@/lib/config";
import { CONTENT } from "@/lib/content";
import DonatePanel from "./DonatePanel";

const H = CONTENT.hub;
const T = H.form;
const TABS = ["partner", "donate", "contact"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FALLBACK = ORG.interests[ORG.interests.length - 1];
const EMPTY = { name: "", organization: "", email: "", phone: "", interest: "", message: "", website: "" };

function validate(f, tab) {
  const e = {};
  if (f.name.trim().length < 2) e.name = T.errName;
  if (!EMAIL_RE.test(f.email.trim())) e.email = T.errEmail;
  if (tab === "partner" && !ORG.partnerTypes.some((p) => p.title === f.interest)) e.interest = H.partner.error;
  if (f.message.trim().length < 5) e.message = T.errMessage;
  return e;
}

const digits = (s) => String(s).replace(/[^\d+]/g, "");

function Direct() {
  const rows = [];
  if (isSet(ORG.location)) rows.push(["Visit", ORG.location]);
  if (isSet(ORG.email)) rows.push(["Email", <a key="e" href={"mailto:" + ORG.email}>{ORG.email}</a>]);
  if (isSet(ORG.phone)) rows.push(["Phone", <a key="p" href={"tel:" + digits(ORG.phone)}>{ORG.phone}</a>]);
  if (isSet(ORG.whatsapp)) {
    const n = digits(ORG.whatsapp);
    rows.push(["WhatsApp", n.startsWith("+") ? <a key="w" href={"https://wa.me/" + n.slice(1)} target="_blank" rel="noopener noreferrer">{ORG.whatsapp}</a> : ORG.whatsapp]);
  }
  ORG.social.forEach((s) => rows.push([s.label, <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.url.replace(/^https?:\/\/(www\.)?/, "")}</a>]));
  if (!rows.length) return null;
  return (
    <div className="direct">
      <h4>{H.direct}</h4>
      <dl>{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </div>
  );
}

export default function GetInvolved({ hub }) {
  const [tab, setTab] = useState(hub.tab);
  const [f, setF] = useState({ ...EMPTY, interest: hub.interest || "" });
  const [touched, setTouched] = useState({});
  const [state, setState] = useState("idle"); // idle | sending | done
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState(null);
  const refs = useRef({});
  const doneRef = useRef(null);
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));

  // A button elsewhere on the page opened this section
  useEffect(() => {
    setTab(hub.tab);
    if (hub.interest !== undefined && hub.interest !== null) set("interest", hub.interest);
  }, [hub.key]);

  useEffect(() => { if (state === "done") doneRef.current?.focus(); }, [state]);

  function pick(next) {
    setTab(next);
    if (typeof history !== "undefined") history.replaceState(null, "", "#" + next);
  }
  function onTabKey(e) {
    const i = TABS.indexOf(tab);
    const j = e.key === "ArrowRight" ? (i + 1) % 3 : e.key === "ArrowLeft" ? (i + 2) % 3 : e.key === "Home" ? 0 : e.key === "End" ? 2 : -1;
    if (j < 0) return;
    e.preventDefault();
    pick(TABS[j]);
    document.getElementById("tab-" + TABS[j])?.focus();
  }

  const errs = validate(f, tab);
  const show = (k) => (touched[k] ? errs[k] : "");
  const blur = (k) => setTouched((o) => ({ ...o, [k]: true }));

  async function submit(e) {
    e.preventDefault();
    setTouched({ name: 1, email: 1, interest: 1, message: 1 });
    setServerError("");
    const keys = Object.keys(errs);
    if (keys.length) return refs.current[keys[0]]?.focus();
    setState("sending");
    const interest = tab === "partner" ? f.interest : ORG.interests.includes(f.interest) ? f.interest : FALLBACK;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, interest }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("idle");
        const known = { name: T.errName, email: T.errEmail, message: T.errMessage };
        return setServerError(known[data.error] || (data.error === "rate" ? "Too many messages from this device. Please try again in a few minutes." : T.errGeneric));
      }
      setResult({ emailSent: data.emailSent });
      setState("done");
    } catch {
      setState("idle");
      setServerError(T.errGeneric);
    }
  }

  const again = () => { setF({ ...EMPTY }); setTouched({}); setResult(null); setState("idle"); };
  const isPartner = tab === "partner";
  const interestValue = ORG.interests.includes(f.interest) ? f.interest : FALLBACK;

  const field = (k, label, props = {}) => (
    <div className={"fld" + (show(k) ? " bad" : "")}>
      <label htmlFor={"f-" + k}>{label}</label>
      <input id={"f-" + k} ref={(el) => (refs.current[k] = el)} value={f[k]} onChange={(e) => set(k, e.target.value)} onBlur={() => blur(k)}
        aria-invalid={Boolean(show(k))} aria-describedby={show(k) ? "e-" + k : undefined} {...props} />
      {show(k) && <p className="fld-err" id={"e-" + k}>{show(k)}</p>}
    </div>
  );

  const form = state === "done" ? (
    <div className="done" ref={doneRef} tabIndex={-1}>
      <h3>{T.okTitle}</h3>
      <p>{result?.emailSent ? T.okBody : T.okNoEmail}</p>
      <h4>{T.next}</h4>
      <ol>{T.nextSteps.map((s) => <li key={s}>{s}</li>)}</ol>
      <button type="button" className="btn ghost" onClick={again}>{T.again}</button>
    </div>
  ) : (
    <form onSubmit={submit} noValidate className="hub-form">
      {isPartner && (
        <fieldset className={"types" + (show("interest") ? " bad" : "")} aria-describedby={show("interest") ? "e-interest" : undefined}>
          <legend>{H.partner.title}</legend>
          {ORG.partnerTypes.map((p, i) => (
            <label key={p.title} className={"opt" + (f.interest === p.title ? " on" : "")}>
              <input type="radio" name="ptype" value={p.title} checked={f.interest === p.title}
                ref={(el) => { if (i === 0) refs.current.interest = el; }}
                onChange={() => set("interest", p.title)} onBlur={() => blur("interest")} />
              <span><b>{p.title}</b><small>{p.text}</small></span>
            </label>
          ))}
          {show("interest") && <p className="fld-err" id="e-interest">{show("interest")}</p>}
        </fieldset>
      )}
      <div className="two">
        {field("name", T.name, { autoComplete: "name", required: true })}
        {field("organization", T.organization, { autoComplete: "organization" })}
      </div>
      <div className="two">
        {field("email", T.email, { type: "email", autoComplete: "email", required: true })}
        {field("phone", T.phone, { type: "tel", autoComplete: "tel" })}
      </div>
      {!isPartner && (
        <div className="fld">
          <label htmlFor="f-interest">{T.interest}</label>
          <select id="f-interest" value={interestValue} onChange={(e) => set("interest", e.target.value)}>
            {ORG.interests.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>
      )}
      <div className={"fld" + (show("message") ? " bad" : "")}>
        <label htmlFor="f-message">{isPartner ? T.partnerMessage : T.message}</label>
        <textarea id="f-message" ref={(el) => (refs.current.message = el)} rows={5} maxLength={2000} value={f.message}
          onChange={(e) => set("message", e.target.value)} onBlur={() => blur("message")}
          aria-invalid={Boolean(show("message"))} aria-describedby={show("message") ? "e-message" : undefined} required />
        <div className="fld-foot">
          {show("message") ? <p className="fld-err" id="e-message">{show("message")}</p> : <span />}
          <small>{f.message.length} / 2000</small>
        </div>
      </div>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => set("website", e.target.value)} name="website" />
      {serverError && <p className="error" role="alert">{serverError}</p>}
      <div className="form-actions">
        <button className="btn dark" disabled={state === "sending"}>{state === "sending" ? T.sending : isPartner ? T.submitPartner : T.submit}</button>
        <p className="note">{T.note}</p>
      </div>
    </form>
  );

  return (
    <div className="hub">
      <div className="tabs-bar" role="tablist" aria-label={H.tag} onKeyDown={onTabKey}>
        {TABS.map((k) => (
          <button key={k} id={"tab-" + k} role="tab" aria-selected={tab === k} aria-controls={"panel-" + k}
            tabIndex={tab === k ? 0 : -1} className={tab === k ? "on" : ""} onClick={() => pick(k)}>
            {H.tabs[k]}
          </button>
        ))}
      </div>
      <div className="panel" id={"panel-" + tab} role="tabpanel" aria-labelledby={"tab-" + tab}>
        {tab === "donate" ? (
          <DonatePanel onGave={() => { set("interest", "Donation"); pick("contact"); }} onOrg={() => pick("partner")} />
        ) : (
          <>
            {!isPartner && state !== "done" && (<><h3 className="panel-title">{H.contact.title}</h3><p className="panel-text">{H.contact.text}</p></>)}
            {isPartner && state !== "done" && <p className="panel-text">{H.partner.text}</p>}
            {form}
          </>
        )}
      </div>
      <Direct />
    </div>
  );
}
