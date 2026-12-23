import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const blank = { name: "", category: "", facts: "" },
  empty = { title: "", summary: "", description: "", keywords: "" };
const sample = {
  name: "Sac Atlas",
  category: "Maroquinerie",
  facts: "Cuir de chèvre brun\nBandoulière réglable\nDimensions : 28 × 20 cm",
};
type Item = {
  id: string;
  rev: number;
  approved: number;
  saved: string;
  data: { product: typeof blank; copy: typeof empty };
};
let access = "";
async function api(path: string, body?: unknown) {
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: access,
          },
          body: JSON.stringify(body),
        }
      : { headers: { Authorization: access } },
  );
  if (r.ok && path.startsWith("export/")) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await r.blob());
    a.download = "fiche-" + path.slice(7).replace("/", "-v") + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return;
  }
  const data = await r.json();
  if (!r.ok)
    throw Error(
      typeof data.detail === "string" ? data.detail : "Vérifiez les champs.",
    );
  return data;
}
function App() {
  const [connected, connect] = useState(false);
  const [rows, setRows] = useState<Item[]>([]),
    [model, setModel] = useState("Chargement…"),
    [current, select] = useState<Item>(),
    [p, product] = useState(blank),
    [c, copy] = useState(empty),
    [busy, loading] = useState(false),
    [error, alert] = useState(""),
    [dirty, change] = useState(false),
    [ready, generated] = useState(false);
  const history = rows.filter((x) => x.id === current?.id),
    latest = history[0],
    approved = !!current?.approved && !dirty,
    old = current !== latest;
  function open(x?: Item) {
    select(x);
    product(x?.data.product ?? blank);
    copy(x?.data.copy ?? empty);
    generated(!!x);
    change(false);
    alert("");
  }
  async function refresh(id?: string) {
    const { items, model } = await api("catalogue");
    setRows(items);
    setModel(model ? "Groq · " + model : "Groq non configuré");
    open(items.find((x: Item) => x.id === id));
  }
  async function run(action: () => Promise<void>) {
    loading(true);
    alert("");
    try {
      await action();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Opération impossible.");
    } finally {
      loading(false);
    }
  }

  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (dirty) e.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function leave() {
    return !dirty || confirm("Abandonner les modifications non enregistrées ?");
  }
  function update(next: typeof blank) {
    product(next);
    change(true);
    generated(false);
  }
  if (!connected)
    return (
      <main style={{ maxWidth: 460 }}>
        <section>
          <small>FICHES PRODUITS IA / V2</small>
          <h1>Accès à l’atelier</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const password = String(
                new FormData(e.currentTarget).get("password"),
              );
              void run(async () => {
                access = "Bearer " + encodeURIComponent(password);
                await refresh();
                connect(true);
              });
            }}
          >
            <label>
              Mot de passe de l’atelier
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              {busy ? "Connexion…" : "Se connecter"}
            </button>
          </form>
        </section>
      </main>
    );
  const filled = (o: Record<string, string>) =>
    Object.values(o).every((x) => x.trim());
  return (
    <>
      <header>
        <strong>
          <b>F</b> Fiches Produits IA
        </strong>
        <span>{model}</span>
        <button
          disabled={busy}
          onClick={() => {
            if (leave()) {
              access = "";
              open();
              setRows([]);
              connect(false);
            }
          }}
        >
          Déconnexion
        </button>
      </header>
      <main>
        <fieldset disabled={busy}>
          <div className="bar">
            <h1>Atelier de rédaction</h1>
            <div>
              <select
                aria-label="Catalogue"
                value={current?.id ?? ""}
                onChange={(e) => {
                  if (leave()) open(rows.find((x) => x.id === e.target.value));
                }}
              >
                <option value="">Nouvelle fiche</option>
                {rows
                  .filter((x, i) => rows.findIndex((y) => x.id === y.id) === i)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.data.product.name} ·{" "}
                      {x.approved ? "Validée" : "Brouillon"}
                    </option>
                  ))}
              </select>{" "}
              <button onClick={() => leave() && open()}>+ Nouveau</button>
            </div>
          </div>
          {error && <p role="alert">{error}</p>}
          {busy && <p role="status">Traitement en cours…</p>}
          <div className="grid">
            <section>
              <fieldset disabled={old}>
                <small>01 / SOURCE</small>
                <p>
                  La génération envoie ces trois champs à Groq. Évitez les
                  données confidentielles.
                </p>
                <h2>Données produit</h2>
                {!current && (
                  <button
                    className="link"
                    onClick={() => leave() && update(sample)}
                  >
                    Charger un exemple ↗
                  </button>
                )}
                <label>
                  Nom du produit
                  <input
                    maxLength={120}
                    placeholder="Ex. Sac Atlas"
                    value={p.name}
                    onChange={(e) => update({ ...p, name: e.target.value })}
                  />
                </label>
                <label>
                  Catégorie
                  <input
                    maxLength={100}
                    placeholder="Ex. Maroquinerie"
                    value={p.category}
                    onChange={(e) => update({ ...p, category: e.target.value })}
                  />
                </label>
                <label>
                  Caractéristiques vérifiées
                  <textarea
                    rows={5}
                    maxLength={1500}
                    placeholder="Matière, dimensions, coloris…"
                    value={p.facts}
                    onChange={(e) => update({ ...p, facts: e.target.value })}
                  />
                </label>
                <button
                  className="primary"
                  disabled={!filled(p)}
                  onClick={() => {
                    if (
                      filled(c) &&
                      !confirm(
                        "Remplacer le texte actuel par une nouvelle proposition ?",
                      )
                    )
                      return;
                    void run(async () => {
                      copy(await api("generate", p));
                      change(true);
                      generated(true);
                    });
                  }}
                >
                  Générer avec Groq →
                </button>
              </fieldset>
              {current && (
                <>
                  <h3>Historique</h3>
                  {history.map((x) => (
                    <button
                      key={x.rev}
                      aria-pressed={current === x}
                      onClick={() => leave() && open(x)}
                    >
                      V{x.rev} · {x.approved ? "Validée" : "Brouillon"} ·{" "}
                      {x.saved.slice(0, 16)} UTC
                    </button>
                  ))}
                </>
              )}
            </section>
            <section>
              <small>02 / RELECTURE</small>
              <h2>Fiche commerciale</h2>
              {!ready ? (
                <div className="guide">
                  <h3>
                    {current || filled(c)
                      ? "Données modifiées"
                      : "Votre première fiche"}
                  </h3>
                  <p>
                    {current || filled(c)
                      ? "Générez une nouvelle proposition pour tenir compte des changements."
                      : "Renseignez les trois champs ou chargez l’exemple, puis cliquez sur « Générer avec Groq »."}
                  </p>
                  <p>
                    Vous pourrez corriger le texte avant de le valider et de
                    l’exporter en CSV.
                  </p>
                </div>
              ) : (
                <>
                  <span>
                    {old
                      ? "Archive · lecture seule"
                      : approved
                        ? "Validée"
                        : dirty
                          ? "Non enregistrée"
                          : "Brouillon"}
                  </span>
                  {(Object.keys(c) as (keyof typeof c)[]).map((k) => (
                    <label key={k}>
                      {
                        {
                          title: "Titre",
                          summary: "Résumé",
                          description: "Description",
                          keywords: "Mots-clés",
                        }[k]
                      }
                      <textarea
                        rows={k === "description" ? 8 : 2}
                        readOnly={old}
                        maxLength={2000}
                        value={c[k]}
                        onChange={(e) => {
                          copy({ ...c, [k]: e.target.value });
                          change(true);
                        }}
                      />
                    </label>
                  ))}
                  {old ? (
                    <button onClick={() => open(latest)}>
                      Revenir à la dernière version
                    </button>
                  ) : dirty ? (
                    <button
                      className="primary"
                      disabled={!filled(c)}
                      onClick={() =>
                        run(async () => {
                          const r = await api(
                            "save" +
                              (current
                                ? `?key=${current.id}&rev=${current.rev}`
                                : ""),
                            { product: p, copy: c },
                          );
                          await refresh(r.id);
                        })
                      }
                    >
                      Enregistrer le brouillon
                    </button>
                  ) : (
                    current &&
                    (approved ? (
                      <button
                        className="primary"
                        onClick={() =>
                          run(() => api(`export/${current.id}/${current.rev}`))
                        }
                      >
                        Exporter en CSV ↓
                      </button>
                    ) : (
                      <>
                        <p>
                          Vérifiez chaque affirmation par rapport aux données
                          produit.
                        </p>
                        <button
                          className="primary"
                          onClick={() =>
                            run(async () => {
                              await api(
                                `approve/${current.id}/${current.rev}`,
                                {},
                              );
                              await refresh(current.id);
                            })
                          }
                        >
                          Valider cette version
                        </button>
                      </>
                    ))
                  )}
                </>
              )}
            </section>
          </div>
        </fieldset>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
