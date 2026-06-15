import { useState } from "react";
import { GROUP_MATCHES, GL, KO, ROUND_LABEL, name, flag } from "../data/tournament";

const fDay = (iso) => new Date(iso).toLocaleDateString("es-ES",
  { weekday:"long", day:"numeric", month:"long", timeZone:"Europe/Madrid" });
const fTime = (iso) => new Date(iso).toLocaleTimeString("es-ES",
  { hour:"2-digit", minute:"2-digit", timeZone:"Europe/Madrid" });

function Row({ id, score, win }) {
  return (
    <div className={"trow" + (win ? " win" : "")}>
      <span className="fl">{flag(id)}</span>
      <span className="nm">{name(id)}</span>
      <span className="sc">{score == null ? "" : score}</span>
    </div>
  );
}

function KoCard({ m, r, onPick }) {
  const Side = ({ side }) => {
    const p = side === "h" ? r.home : r.away;
    const chosen = r.side === side || (r.winner && r.winner === p.team && r.live);
    const sc = r.res ? (side === "h" ? (p.team === undefined ? null : (r.res.live ? (side==="h"?r.res.h:r.res.a):null)) : null) : null;
    return (
      <button className={"koside" + (chosen ? " sel" : "") + (p.team ? "" : " tbd")}
        disabled={!p.team || r.live} onClick={() => p.team && onPick(m.id, side)}>
        <span className="fl">{p.team ? flag(p.team) : "·"}</span>
        <span className="nm">{p.team ? name(p.team) : p.label}</span>
        {r.res && r.res.live && p.team && <span className="kscore">{side === "h" ? r.res.h : r.res.a}</span>}
        {chosen && !r.res && <span className="adv">▶</span>}
      </button>
    );
  };
  return (
    <div className="kocard">
      <div className="kometa">
        <span className="kid">#{m.id} · {ROUND_LABEL[m.rd]}</span>
        <span className="kv">{m.dl} · {m.v}</span>
      </div>
      <Side side="h" /><Side side="a" />
    </div>
  );
}

export default function MatchList({ model, onEdit, onPick }) {
  const [filter, setFilter] = useState("all");
  const now = Date.now();

  const chips = (
    <div className="chips">
      <button className={"chip" + (filter === "all" ? " on" : "")} onClick={() => setFilter("all")}>Todos</button>
      {GL.map((g) => (
        <button key={g} className={"chip" + (filter === g ? " on" : "")} onClick={() => setFilter(g)}>{g}</button>
      ))}
      <button className={"chip ko" + (filter === "ko" ? " on" : "")} onClick={() => setFilter("ko")}>Eliminatorias</button>
    </div>
  );

  if (filter === "ko") {
    return (
      <div className="view">
        {chips}
        <p className="hint">Los cruces se rellenan según las tablas. Toca un equipo para predecir quién pasa (si aún no se ha jugado).</p>
        {KO.map((m) => <KoCard key={m.id} m={m} r={model.koRes[m.id]} onPick={onPick} />)}
      </div>
    );
  }

  const list = GROUP_MATCHES.filter((m) => filter === "all" || m.g === filter);
  const days = {};
  list.forEach((m) => { const k = fDay(m.kick); (days[k] = days[k] || []).push(m); });

  return (
    <div className="view">
      {chips}
      {Object.entries(days).map(([day, ms]) => (
        <section key={day}>
          <h3 className="dayh">{day}</h3>
          {ms.map((m) => {
            const r = model.results[m.id];
            const played = r && r.h != null;
            const ts = new Date(m.kick).getTime();
            let badge;
            if (r && r.status === "LIVE") badge = <span className="st live">● EN VIVO</span>;
            else if (played) badge = <span className="st fin">FINAL</span>;
            else if (ts + 2 * 3600e3 < now) badge = <span className="st jugar">Añadir resultado</span>;
            else badge = <span className="st prox">{fTime(m.kick)}</span>;
            return (
              <button key={m.id} className="mcard" onClick={() => onEdit(m.id)}>
                <div className="mtop"><span className="grp">Grupo {m.g}</span>{badge}</div>
                <Row id={m.h} score={played ? r.h : null} win={played && r.h > r.a} />
                <Row id={m.a} score={played ? r.a : null} win={played && r.a > r.h} />
                <div className="venue">📍 {m.v}</div>
              </button>
            );
          })}
        </section>
      ))}
    </div>
  );
}
