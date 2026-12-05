"use client";

import { useState } from "react";
import { date } from "@/lib/format";
import type { HrRequest } from "@/lib/demo/types";
import { requestStatus, requestStatusLabels } from "@/lib/hr/request-flow";

export function RequestThread({ request, role, send }: {
  request: HrRequest;
  role: "hr" | "sender";
  send: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const status = requestStatus(request);
  const canRespond = request.senderEmail && status === role;
  return <div className="spaced">
    <p className="small muted" role="status">{requestStatusLabels[status]}</p>
    {!!request.messages?.length && <ol className="stack spaced">
      {request.messages.map((message, index) => <li key={index}>
        <p className="small muted">{message.kind === "question" ? "HR meminta informasi" : "Jawaban pengirim"} · {date(message.at)}</p>
        <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{message.text}</p>
      </li>)}
    </ol>}
    {canRespond && <form className="spaced" onSubmit={event => {
      event.preventDefault();
      if (!text.trim()) return;
      send(text.trim());
      setText("");
    }}>
      <label className="field"><span className="field-label">{role === "hr" ? "Informasi yang dibutuhkan" : "Jawaban"}</span>
        <textarea value={text} onChange={event => setText(event.target.value)} maxLength={500} rows={3} required />
      </label>
      <button className="button secondary spaced" type="submit" disabled={!text.trim()}>
        {role === "hr" ? "Minta informasi tambahan" : "Kirim jawaban"}
      </button>
    </form>}
  </div>;
}
