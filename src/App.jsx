import { useState } from "react";
import { useTournament } from "./hooks/useTournament";
import MatchList from "./components/MatchList";
import GroupTables from "./components/GroupTables";
import Bracket from "./components/Bracket";
import ScoreSheet from "./components/ScoreSheet";

const fUpd = (d) => d ? d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" }) : "";

export default function App() {
  const t = useTournament();
  const [tab, setTab] = useState("partidos");
  const [editing, setEditing] = useState(null);

  const statusLabel = {
    loading: "Actualizando…", live: `En vivo · ${fUpd(t.updatedAt)}`,
    offline: "Modo manual", error: "Sin conexión a la API", idle: "",
  }[t.status];

  return (
    <div className="wc">
      <div className="frame">
        <header className="hd">
          <div className="brand">
            <div className="logoRow">
              <svg className="trophy" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M14 8h20v6c0 5.5-4.5 10-10 10S14 19.5 14 14V8z" fill="#f3c450"/>
                <path d="M14 10H8v3c0 3.6 2.9 6.5 6.5 6.5" fill="none" stroke="#f3c450" strokeWidth="2.6"/>
                <path d="M34 10h6v3c0 3.6-2.9 6.5-6.5 6.5" fill="none" stroke="#f3c450" strokeWidth="2.6"/>
                <rect x="22" y="24" width="4" height="7" fill="#ce9e37"/>
                <path d="M17 39l2.5-6h9l2.5 6z" fill="#f3c450"/>
                <rect x="15" y="39" width="18" height="3.2" rx="1.4" fill="#ce9e37"/>
              </svg>
              <span className="mark">MUNDIAL<b>26</b></span>
            </div>
            <span className="sub">EE. UU. · México · Canadá</span>
          </div>
          <div className="hright">
            <button className="live" onClick={t.refresh} title="Actualizar resultados">
              <span className={"dot " + t.status} />{statusLabel}
            </button>
            <button className="reset" onClick={t.reset} title="Reiniciar predicciones">↺</button>
          </div>
        </header>

        <main className="content">
          {tab === "partidos" && <MatchList model={t.model} onEdit={setEditing} onPick={t.pick} />}
          {tab === "grupos" && <GroupTables model={t.model} />}
          {tab === "cuadro" && <Bracket model={t.model} onPick={t.pick} />}
        </main>

        <nav className="tabs">
          {[["partidos", "Partidos", "⚽"], ["grupos", "Grupos", "▦"], ["cuadro", "Eliminatorias", "🏆"]].map(([k, l, ic]) => (
            <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>
              <span className="ic">{ic}</span><span>{l}</span>
            </button>
          ))}
        </nav>
      </div>

      {editing != null && (
        <ScoreSheet
          id={editing}
          score={t.manualScores[editing]}
          live={t.model.results[editing]?.live}
          onSave={(h, a) => { t.setScore(editing, h, a); setEditing(null); }}
          onClear={() => { t.clearScore(editing); setEditing(null); }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
