import { useState } from "react";
import { KO, ROUND_LABEL, ROUND_ORDER, name, flag } from "../data/tournament";

function KoCard({ m, r, onPick }) {
  const Side = ({ side }) => {
    const p = side === "h" ? r.home : r.away;
    const isWinner = r.winner && r.winner === p.team;
    const chosen = (r.side === side && !r.live) || (isWinner && r.live);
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
        <span className="kid">#{m.id} · {ROUND_LABEL[m.rd]}{r.live && <span className="livetag"> · EN VIVO</span>}</span>
        <span className="kv">{m.dl} · {m.v}</span>
      </div>
      <Side side="h" /><Side side="a" />
    </div>
  );
}

export default function Bracket({ model, onPick }) {
  const [rd, setRd] = useState("R32");
  const champion = model.koRes[104]?.winner;
  const matches = KO.filter((m) => m.rd === rd);
  return (
    <div className="view">
      {champion && (
        <div className="champ">
          <div className="tro">🏆</div>
          <div className="cl">Campeón del Mundo</div>
          <div className="cn">{flag(champion)} {name(champion)}</div>
        </div>
      )}
      <div className="rsel">
        {ROUND_ORDER.map((k) => (
          <button key={k} className={"rbtn" + (rd === k ? " on" : "")} onClick={() => setRd(k)}>{ROUND_LABEL[k]}</button>
        ))}
      </div>
      <p className="hint">Toca el equipo que crees que pasa. Cuando el partido se juegue, el resultado real manda.</p>
      {matches.map((m) => <KoCard key={m.id} m={m} r={model.koRes[m.id]} onPick={onPick} />)}
    </div>
  );
}
