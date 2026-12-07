"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * Inhalte fremder Anbieter (Zinscharts, Bewertungs-Widgets) erst nach Klick laden.
 * Vorher geht keine Verbindung zum Anbieter raus. Die Zustimmung gilt für alle drei
 * Inhalte und wird im Browser gemerkt (siehe Datenschutzerklärung).
 */
type Kind = "zinscharts" | "kennstdueinen" | "immoscout" | "europace" | "winlocal";

const INFO: Record<Kind, { title: string; provider: string }> = {
  zinscharts: { title: "Aktuelle Zinscharts", provider: "der Starpool Finanz GmbH" },
  kennstdueinen: { title: "Bewertungen bei KennstDuEinen", provider: "KennstDuEinen.de (inklusive Schriften von Google Fonts)" },
  immoscout: { title: "Bewertungen bei ImmobilienScout24", provider: "der Immobilien Scout GmbH" },
  europace: { title: "Finanzierungsangebot online anfordern", provider: "der Europace AG" },
  winlocal: { title: "Artikel-Übersicht", provider: "der WinLocal GmbH (KennstDuEinen)" },
};

const KEY = "b4u-externe-inhalte";
const EVT = "b4u-extern";

export default function ExternalEmbed({ kind, widgetKey }: { kind: Kind; widgetKey?: string }) {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "1") setOn(true);
    } catch {}
    const onAllow = () => setOn(true);
    window.addEventListener(EVT, onAllow);
    return () => window.removeEventListener(EVT, onAllow);
  }, []);

  // Widgets bringen ihr eigenes Skript mit: erst nach der Zustimmung einsetzen
  useEffect(() => {
    const el = box.current;
    if (!on || !el || kind === "zinscharts") return;
    el.innerHTML = "";
    if (kind === "kennstdueinen") {
      const a = document.createElement("a");
      a.className = "kennstdueinen-widget";
      a.href = "https://www.kennstdueinen.de/baufinanzierung-stahnsdorf-banken4u-ilonka-karras-d100037.html";
      a.textContent = "Bewertungen für Banken4U - Ilonka Karras - KennstDuEinen.de";
      el.appendChild(a);
      const s = document.createElement("script");
      s.src = "https://www.kennstdueinen.de/widget/widgetv2/100037/kde-widget-responsive/8/kde/googlefont/4/Open%2BSans%3A400%2C600%2C400italic%2C600italic";
      el.appendChild(s);
    } else if (kind === "europace") {
      const w = document.createElement("baufi-passt-flex");
      w.setAttribute("frontend-key-id", widgetKey || "");
      w.setAttribute("datenkontext", "ECHT_GESCHAEFT");
      el.appendChild(w);
      if (!document.querySelector('script[data-b4u="europace"]')) {
        const s = document.createElement("script");
        s.src = "https://baufi-passt.passt.aws.europace.de/baufi-passt-flex/baufi-passt-flex.js";
        s.dataset.b4u = "europace";
        document.body.appendChild(s);
      }
    } else if (kind === "winlocal") {
      // Artikel-Widget von WinLocal: Container einsetzen, danach das Skript (es sucht den Container beim Laden)
      const d = document.createElement("div");
      d.className = "content-widget-v2";
      d.dataset.widgetKey = widgetKey || "";
      d.dataset.widgetLimit = "12";
      d.setAttribute("style", "--wl-link:#355f91; --wl-border:#355f91; --wl-bg:#ffffff; --wl-text:#141d2b; --wl-divider:#d3d3d3; --wl-muted:#55606e;");
      el.appendChild(d);
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://content.winlocal.de/widgetv2.js";
      el.appendChild(s);
      // Das Widget zeichnet sich in einen Shadow-Root: Schrift und eckige Kanten an die Website angleichen
      let tries = 0;
      const t = window.setInterval(() => {
        const sr = d.shadowRoot;
        tries++;
        if (sr && sr.querySelector(".wl-card, .wl-content-list, .wl-empty")) {
          if (!sr.querySelector("style[data-b4u]")) {
            const st = document.createElement("style");
            st.dataset.b4u = "1";
            st.textContent =
              ":host{font-family:inherit!important}.wl-card{border-radius:0!important;padding:8px 24px!important;border-color:#dfe4ea!important}" +
              ".wl-content-item{padding:20px 0!important;gap:20px!important}.wl-content-item img{border-radius:0!important}" +
              ".wl-content-title{font-size:17px;font-weight:600!important}.wl-content-teaser{font-size:15px!important;line-height:1.55!important}" +
              "@media (max-width:520px){.wl-card{padding:4px 16px!important}.wl-content-item{flex-direction:column;gap:12px!important}.wl-content-item img{width:100%!important;height:auto!important;aspect-ratio:16/9}}";
            sr.appendChild(st);
          }
          window.clearInterval(t);
        } else if (tries > 40) window.clearInterval(t);
      }, 250);
    } else {
      const s = document.createElement("script");
      s.id = "is24BaufinanzierungWidget";
      s.setAttribute("is24-provider", "77");
      s.src = "https://www.immobilienscout24.de/baufinanzierung/static/js/rating-widget.js";
      el.appendChild(s);
    }
  }, [on, kind, widgetKey]);

  const allow = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    window.dispatchEvent(new Event(EVT));
    setOn(true);
  };

  const info = INFO[kind];

  if (on) {
    return kind === "zinscharts" ? (
      <div className="ext zins-frame">
        <iframe scrolling="no" src="https://portal.starpool.de/interestRateCharts/0175eef1-cddd-4e55-89a1-5ed067ba42c7" title="Aktuelle Zinscharts der Starpool Finanz GmbH" loading="lazy" />
      </div>
    ) : (
      <div className={`ext ext-widget${kind === "europace" ? " ext-europace" : ""}`} ref={box} />
    );
  }

  return (
    <div className={`ext ext-gate${kind === "zinscharts" || kind === "europace" ? " ext-gate-big" : ""}`}>
      <b>{info.title}</b>
      <p>
        Dieser Inhalt kommt von {info.provider}. Erst wenn Sie ihn laden, baut Ihr Browser eine Verbindung zum Anbieter auf und überträgt dabei Daten wie Ihre IP-Adresse.{" "}
        <Link href="/datenschutz/">Mehr in der Datenschutzerklärung</Link>
      </p>
      <button type="button" className="btn btn-tanne" onClick={allow}>
        Inhalt laden
      </button>
      <small>Ihre Wahl gilt für alle eingebundenen Inhalte und wird in diesem Browser gespeichert.</small>
    </div>
  );
}
