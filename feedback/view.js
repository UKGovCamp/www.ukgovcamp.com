export const topics = {
  information: "Information before camp",
  registration: "Registration on arrival",
  pitching: "Pitching ideas and putting the session grid together",
  subjects: "Choice of session topics",
  conversations: "Conversations and how sessions were run",
  access: "Accessibility, including step-free access and assistive technology",
  inclusion: "Inclusion, including quiet, prayer and family spaces",
  catering: "Food and drink",
  social: "The social after camp"
};
const scale = ["Very negative", "Negative", "Neutral", "Positive", "Very positive"];
const escape = s => (s || "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");

export function page(title, body, status = 200) {
  return new Response(`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} – UKGovCamp 2027</title>
<link rel="stylesheet" href="/camp-form.css">
</head><body>
<a class="govuk-skip-link" href="#main">Skip to main content</a>
<header><div class="wrap"><a href="/"><img src="/camp-bee.png" alt="" width="65" height="57">UKGovCamp</a></div></header>
<main class="wrap" id="main" tabindex="-1">${body}</main>
<footer><div class="wrap"><p class="govuk-body">Need a reply? <a href="mailto:organisers@ukgovcamp.com">Contact the organisers</a>.</p>
<p class="govuk-body">To report a <a href="/code-of-conduct/">code of conduct</a> concern, email <a href="mailto:conduct@ukgovcamp.com">conduct@ukgovcamp.com</a>.</p>
<a href="/privacy-policy/">Privacy policy</a></div></footer>
</body></html>`, {status, headers:{
    "Content-Type":"text/html; charset=utf-8", "Cache-Control":"no-store",
    "X-Robots-Tag":"noindex", "Referrer-Policy":"no-referrer",
    "Content-Security-Policy":"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
  }});
}

export const thanks = `<div class="govuk-panel govuk-panel--confirmation">
<h1 class="govuk-panel__title">Thank you for your feedback</h1></div>
<p class="govuk-body-l">We’ve saved your answers. The organisers will use them to plan the next UKGovCamp.</p>
<a href="/">Back to UKGovCamp</a>`;

export function form(open, data = new URLSearchParams(), error = "", target = "", status = 400) {
  const inline = key => key === target ? `<p id="error" class="govuk-error-message"><span class="govuk-visually-hidden">Error:</span> ${error}</p>` : "";
  const notes = (key, question, hint) => `
    <div class="govuk-form-group ${target === key ? "govuk-form-group--error" : ""}">
      <label class="govuk-label govuk-label--m" for="${key}">${question} (optional)</label>
      <div class="govuk-hint" id="${key}-hint">${hint} You can write up to 1,000 characters.</div>
      ${inline(key)}
      <textarea class="govuk-textarea" id="${key}" name="${key}" rows="4" maxlength="1000"
        aria-describedby="${key}-hint${target === key ? " error" : ""}">${escape(data.get(key))}</textarea>
    </div>`;
  return page((error ? "Error: " : "") + "How was UKGovCamp?", `
    ${error ? `<div class="govuk-error-summary" role="alert" tabindex="-1" autofocus>
    <h2 class="govuk-error-summary__title">There is a problem</h2><a href="#${target}">${error}</a></div>` : ""}
    <p class="event">Manchester · 16 January 2027</p>
    <h1 class="govuk-heading-xl">How was UKGovCamp?</h1>
    <p class="govuk-body-l">If you came to camp, tell us what to keep and what to change next time.</p>
    ${open ? "" : '<div class="govuk-inset-text"><strong>Survey preview</strong><br>You can send feedback from 16 January 2027.</div>'}
    <p class="govuk-body">This takes about 3 minutes. Only the first question is required. Please leave out names and personal details. The organisers will store your answers in Cloudflare.</p>
    <form method="post" action="/feedback" novalidate>
    <input type="hidden" name="id" value="${data.get("id") || crypto.randomUUID()}">
    <div class="govuk-form-group ${target === "recommendation-0" ? "govuk-form-group--error" : ""}">
    <fieldset class="govuk-fieldset" aria-describedby="score-hint${target === "recommendation-0" ? " error" : ""}">
    <legend class="govuk-fieldset__legend govuk-fieldset__legend--m">How likely are you to recommend UKGovCamp to someone else?</legend>
    <div id="score-hint" class="govuk-hint">0 means not at all likely. 10 means extremely likely.</div>
    ${inline("recommendation-0")}
    <div class="govuk-radios scores">${Array.from({length:11}, (_, i) => `
    <div class="govuk-radios__item">
      <input class="govuk-radios__input" type="radio" required id="recommendation-${i}" name="recommendation" value="${i}" ${data.get("recommendation") === String(i) ? "checked" : ""}>
      <label class="govuk-label govuk-radios__label" for="recommendation-${i}">${i}</label>
    </div>`).join("")}</div></fieldset></div>
    <details class="govuk-details" ${Object.keys(topics).some(k => data.get(k)) ? "open" : ""}>
    <summary class="govuk-details__summary"><span class="govuk-details__summary-text">Rate different parts of camp (optional)</span></summary>
    <div class="govuk-details__text">
    <p class="govuk-body" id="ratings">What effect did each part have on your day? Skip anything that did not apply.</p>
    ${Object.entries(topics).map(([key,label])=>`<div class="govuk-form-group">
      <label class="govuk-label" for="${key}">${label}</label>
      <select class="govuk-select" aria-describedby="ratings" name="${key}" id="${key}">
      <option value="">Skip this question</option>
      ${scale.map((option,i)=>`<option value="${i+1}" ${data.get(key) === String(i+1) ? "selected" : ""}>${option}</option>`).join("")}
      </select></div>`).join("")}</div></details>
    ${notes("keep","What worked well for you?","You could tell us about a session, a conversation or something that helped you take part.")}
    ${notes("change","What would you change next time?","Think about the venue, the pace of the day or anything that made it harder to join in.")}
    ${inline("send")}
    <button id="send" class="govuk-button" type="submit" ${open ? "" : "disabled"}>${open ? "Send feedback" : "Opens on 16 January 2027"}</button>
    </form>`, error ? status : 200);
}
