import React, { useEffect, useRef, useState as state } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { sites } from "./data";
import { scene } from "./scene";
const names = ["bor", "forma", "wave"],
  k = 2,
  pic = (j, i) => "./media/" + j + i + ".webp",
  money = (n) => n.toLocaleString("ru-RU") + " ₽";
function Mark({ j }) {
  return (
    <b className="brand">
      <svg
        viewBox="0 0 42 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
      >
        {j === 0 ? (
          <path d="M2 32L17 4l15 28M13 32L26 8l14 24M20 32l5-9" />
        ) : j === 1 ? (
          <>
            <circle cx="14" cy="18" r="11" />
            <circle cx="28" cy="18" r="11" />
          </>
        ) : (
          <path d="M2 21V15M9 29V7M17 35V1M25 29V7M33 25V11M40 21V15" />
        )}
      </svg>
      {sites[j].brand}
    </b>
  );
}
function memory(key, init) {
  let id = "v2." + k + key;
  let [v, set] = state(() => {
    try {
      return JSON.parse(localStorage.getItem(id)) ?? init;
    } catch {
      return init;
    }
  });
  return [
    v,
    (x) => {
      set(x);
      try {
        localStorage.setItem(id, JSON.stringify(x));
      } catch {}
    },
  ];
}
function App() {
  const s = sites[k],
    m = s.models,
    [idx, index] = state(0),
    [col, color] = state(0),
    [extras, change] = state([]),
    [fav, save] = memory("fav", []),
    [logs, record] = memory("logs", []),
    [tab, setTab] = state(0),
    [filter, setFilter] = state(0),
    [wall, width] = state(265),
    [trade, value] = state(0),
    [lit, light] = state(false),
    [zoom, focus] = state(false),
    [mode, modal] = state(""),
    [q, answer] = state(0),
    [term, months] = state(12),
    [down, pay] = state(30);
  const ref = useRef(null),
    ctl = useRef(null),
    dialog = useRef(null),
    start = useRef(0),
    c = m[idx],
    total =
      +c[1] + extras.reduce((v, j) => v + Number(s.extras[j][1]), 0) - trade,
    delta = wall - parseInt(c[2] as string);
  function choose(i) {
    index(i);
    color(i);
    value(0);
  }
  function jump(id) {
    modal("");
    document.getElementById(id).scrollIntoView();
  }
  function favorite(i) {
    save(fav.includes(i) ? fav.filter((x) => x !== i) : [...fav, i]);
  }
  useEffect(() => {
    const el = ref.current;
    let ob = new IntersectionObserver(
      ([x]) => {
        if (x.isIntersecting) {
          ob.disconnect();
          ctl.current = scene(el, k, idx, s.hex[col], lit, zoom);
        }
      },
      { rootMargin: "350px" },
    );
    ob.observe(el);
    return () => {
      ob.disconnect();
      ctl.current?.destroy();
    };
  }, [idx, col, lit, zoom]);
  useEffect(() => {
    if (mode) {
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
    } else dialog.current.close();
  }, [mode]);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(
        ".heroPhoto",
        { opacity: 0.45, scale: 1.04 },
        { opacity: 1, scale: 1, duration: 0.75 },
      );
  }, [idx]);
  useEffect(() => {
    let fn = (e) => {
      if (
        !mode &&
        scrollY < 100 &&
        !e.target.closest("input,select,button") &&
        ["ArrowLeft", "ArrowRight"].includes(e.key)
      )
        choose((idx + (e.key === "ArrowRight" ? 1 : 2)) % 3);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [idx, mode]);
  const heart = (i) => (
    <button
      aria-label="Избранное"
      aria-pressed={fav.includes(i)}
      onClick={() => favorite(i)}
    >
      {fav.includes(i) ? "♥" : "♡"}
    </button>
  );
  const card = (a, i) => (
    <div className="item" key={i}>
      <button
        className="plain"
        onClick={() => {
          choose(i);
          modal("detail");
        }}
      >
        <img src={pic(k, i)} alt={a[0]} />
        <h3>{a[0]} ↗</h3>
        {a.slice(2).join(" · ")}
        <p>от {money(a[1])}</p>
      </button>
      {heart(i)}
    </div>
  );
  const booking = (
    <button className="cta" onClick={() => modal("form")}>
      {s.book} ↗
    </button>
  );
  const config = (
    <button className="cta" onClick={() => jump("studio")}>
      {s.action} ↗
    </button>
  );
  const choices = (
    <select
      aria-label="Модель"
      value={idx}
      onChange={(e) => choose(+e.target.value)}
    >
      {m.map((a, i) => (
        <option value={i} key={i}>
          {a[0]} · {money(a[1])}
        </option>
      ))}
    </select>
  );
  const summary = [
    c[0],
    s.colors[col],
    ...extras.map((j) => s.extras[j][0]),
    trade ? "Зачёт " + money(trade) : "",
    k === 1 ? "Стена " + wall + " см" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const dates = Array.from({ length: 7 }, (_, i) => {
    let d = new Date();
    d.setDate(d.getDate() + 1 + i);
    return d.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  });
  return (
    <main className={"theme" + k}>
      <div
        className="hero"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          let dx = start.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 60) choose((idx + 3 + Math.sign(dx)) % 3);
        }}
      >
        <div className="picture">
          <img className="heroPhoto" alt={c[0]} src={pic(k, idx)} />
        </div>
        <header>
          <a href="#root" title="Наверх">
            <Mark j={k} />
          </a>
          <nav>
            <a href="#catalog">{s.collection}</a>
            <a href="#studio">3D-конфигуратор</a>
            <a href="#compare" onClick={() => setTab(0)}>
              Сравнение
            </a>
          </nav>
          <div className="row">
            <button
              onClick={() => {
                setTab(1);
                jump("compare");
              }}
            >
              ♡ {fav.length}
            </button>
            <button className="menu" onClick={() => modal("menu")}>
              Меню ☰
            </button>
            <button className="desktop" onClick={() => modal("form")}>
              {["На показ", "В салон", "На прослушивание"][k]} ↗
            </button>
          </div>
        </header>
        <div className="copy">
          <small>{s.category}</small>
          <h1>{k === 2 ? c[0] : s.title}</h1>
          <p>{s.sub}</p>
          {config}
        </div>
        <div className="controls">
          <div>
            <strong>{c[0]}</strong>{" "}
            <span>
              {" "}
              / {c[2]} · от {money(c[1])}
            </span>
          </div>
          <div className="row">
            <small>0{idx + 1} / 03</small>
            <button aria-label="Назад" onClick={() => choose((idx + 2) % 3)}>
              ←
            </button>
            <button aria-label="Вперёд" onClick={() => choose((idx + 1) % 3)}>
              →
            </button>
          </div>
        </div>
      </div>
      <section id="catalog">
        <small>01 / {s.brand}</small>
        <h2>{s.collection}</h2>
        <div className="row">
          {["Все", ...m.map((a) => a[2])].map((a, i) => (
            <button
              key={i}
              aria-pressed={filter === i}
              onClick={() => setFilter(i)}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="cards">
          {m.map((a, i) => (!filter || filter === i + 1 ? card(a, i) : null))}
        </div>
      </section>
      <section id="studio">
        <small>02 / 3D-конфигуратор</small>
        <h2>{s.action}</h2>
        <div className="split">
          <div>
            <div className="viewer">
              <div
                ref={ref}
                className="canvas"
                tabIndex={0}
                aria-label="Вращайте модель пальцем или стрелками"
              ></div>
              <div className="row">
                <button onClick={() => ctl.current?.spin()}>↻ 360°</button>
                <button aria-pressed={lit} onClick={() => light(!lit)}>
                  {s.effect}
                </button>
                <button onClick={() => focus(!zoom)}>
                  {zoom ? "Отдалить" : "Ближе"}
                </button>
              </div>
            </div>
            <p>
              Вращайте мышью или пальцем. 3D показывает форму и цвет схематично.
            </p>
          </div>
          <div>
            {choices}
            <p>Цвет / {s.colors[col]}</p>
            <div className="row">
              {s.hex.map((h, j) => (
                <button
                  key={j}
                  className="dot"
                  style={{ background: h }}
                  aria-label={s.colors[j]}
                  aria-pressed={col === j}
                  onClick={() => color(j)}
                />
              ))}
            </div>
            <h3>{s.calc}</h3>
            {k === 1 && (
              <label>
                Ширина стены · {wall} см
                <input
                  type="range"
                  min="140"
                  max="480"
                  value={wall}
                  onChange={(e) => width(+e.target.value)}
                />
                <b>
                  {delta >= 0
                    ? "Останется " + delta + " см"
                    : "Не хватает " + -delta + " см"}
                </b>
              </label>
            )}
            {k === 2 && (
              <label>
                Зачёт · {money(trade)}
                <input
                  type="range"
                  min="0"
                  max="15000"
                  step="500"
                  value={trade}
                  onChange={(e) => value(+e.target.value)}
                />
              </label>
            )}
            {s.extras.map(([n, v], j) => (
              <label className="check" key={j}>
                <input
                  type="checkbox"
                  checked={extras.includes(j)}
                  onChange={() =>
                    change(
                      extras.includes(j)
                        ? extras.filter((x) => x !== j)
                        : [...extras, j],
                    )
                  }
                />
                {n}
                <b>+{money(v)}</b>
              </label>
            ))}
            <p>{s.note}</p>
            <h3>Итого {money(total)}</h3>
            <details>
              <summary>
                Оплата частями ·{" "}
                {money(Math.ceil((total * (1 - down / 100)) / term))} в месяц
              </summary>
              <label>
                Первый платёж {down}% ·{" "}
                {money(Math.round((total * down) / 100))}
                <input
                  type="range"
                  min="0"
                  max="90"
                  value={down}
                  onChange={(e) => pay(+e.target.value)}
                />
              </label>
              <label>
                Срок, мес.
                <select value={term} onChange={(e) => months(+e.target.value)}>
                  {[3, 6, 12, 24].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              Пример деления остатка без процентов, с округлением вверх.
            </details>
            {booking}
          </div>
        </div>
      </section>
      <section id="compare">
        <small>03 / {s.brand}</small>
        <h2>Ваш выбор</h2>
        <div className="row">
          {[
            "Сравнение",
            "Избранное · " + fav.length,
            "Подбор",
            "Заявки · " + logs.length,
          ].map((n, j) => (
            <button key={j} aria-pressed={tab === j} onClick={() => setTab(j)}>
              {n}
            </button>
          ))}
        </div>
        {tab === 0 && (
          <div className="cards">
            {m.map((a, j) => (
              <div key={j}>
                <h3>{a[0]}</h3>
                {s.spec.map((x, r) => (
                  <div className="check" key={r}>
                    {x}
                    <b>{a[r + 2]}</b>
                  </div>
                ))}
                <p>от {money(a[1])}</p>
                <button
                  onClick={() => {
                    choose(j);
                    jump("studio");
                  }}
                >
                  Настроить ↗
                </button>
              </div>
            ))}
          </div>
        )}
        {tab === 1 &&
          (fav.length ? (
            <div className="cards">{fav.map((j) => card(m[j], j))}</div>
          ) : (
            <p>Нажмите ♡ в каталоге, чтобы сохранить модель.</p>
          ))}
        {tab === 2 && (
          <div>
            <h3>{s.q}</h3>
            <select
              value={q}
              aria-label={s.q}
              onChange={(e) => answer(+e.target.value)}
            >
              {s.options.map((x, i) => (
                <option value={i} key={x}>
                  {x}
                </option>
              ))}
            </select>
            <div className="cards">{card(m[q], q)}</div>
          </div>
        )}
        {tab === 3 && (
          <>
            <p>Локальный деможурнал. Записей в салоне нет.</p>
            {logs.map((x, i) => (
              <p key={i}>{x}</p>
            ))}
            {!!logs.length && (
              <button onClick={() => record([])}>Очистить журнал</button>
            )}
          </>
        )}
      </section>
      <footer>
        <a href="#root">Наверх</a>
        <p>Демо для портфолио. Характеристики и цены условные.</p>
      </footer>
      <dialog ref={dialog} onCancel={() => modal("")}>
        <button
          className="close"
          aria-label="Закрыть"
          onClick={() => modal("")}
        >
          ×
        </button>
        {mode === "menu" && (
          <>
            <h3>{s.brand}</h3>
            {["catalog", "studio", "compare"].map((x, i) => (
              <p key={i}>
                <button
                  onClick={() => {
                    setTab(0);
                    jump(x);
                  }}
                >
                  {[s.collection, "3D-конфигуратор", "Сравнение"][i]} ↓
                </button>
              </p>
            ))}
            {booking}
          </>
        )}
        {mode === "detail" && (
          <>
            <img src={pic(k, idx)} alt={c[0]} />
            <h3>
              {c[0]} {heart(idx)}
            </h3>
            {s.spec.map((x, j) => (
              <div key={j} className="check">
                {x}
                <b>{c[j + 2]}</b>
              </div>
            ))}
            <p>от {money(c[1])}</p>
            {config}
          </>
        )}
        {mode === "form" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              let f = new FormData(e.currentTarget);
              record([
                [
                  f.get("name"),
                  f.get("date"),
                  f.get("time"),
                  summary,
                  money(total),
                ].join(" · "),
                ...logs,
              ]);
              modal("done");
            }}
          >
            <h3>{s.book}</h3>
            <p>
              {summary} / {money(total)}
            </p>
            <label>
              Имя или псевдоним
              <input
                required
                pattern=".*[^ ].*"
                name="name"
                maxLength={45}
                placeholder="Миша"
              />
            </label>
            <label>
              День
              <select name="date">
                {dates.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label>
              Время
              <select name="time">
                {["11:00", "13:30", "16:00", "18:30"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <p>Пробная запись останется только в браузере. Время условное.</p>
            <button className="cta">Сохранить заявку ↗</button>
          </form>
        )}
        {mode === "done" && (
          <>
            <h3>Заявка в деможурнале</h3>
            <p>{logs[0]}</p>
            <button
              onClick={() => {
                setTab(3);
                jump("compare");
              }}
            >
              Открыть журнал ↗
            </button>
          </>
        )}
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
