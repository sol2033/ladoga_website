"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronUp,
  Download,
  Monitor,
  Pause,
  Play,
  Search,
  X,
} from "lucide-react";

const NAV = [
  { href: "#features", label: "Возможности" },
  { href: "#ecu", label: "ЭБУ" },
  { href: "#start", label: "Как подключить" },
  { href: "#faq", label: "FAQ" },
];

export function PageMotion() {
  const progress = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const elements = document.querySelectorAll(
      "main > section, footer, [data-reveal]",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 },
    );
    elements.forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight)
        element.classList.add("reveal");
      observer.observe(element);
    });
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progress.current)
          progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        setShowTop(window.scrollY > 650);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      elements.forEach((element) =>
        element.classList.remove("reveal", "is-visible"),
      );
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <>
      <div className="reading-progress" aria-hidden="true">
        <div ref={progress} />
      </div>
      <a
        href="#top"
        className={`back-top ${showTop ? "is-shown" : ""}`}
        aria-label="Вернуться к началу"
        tabIndex={showTop ? 0 : -1}
      >
        <ChevronUp size={22} />
      </a>
    </>
  );
}

export function Navigation({ mobile = false }: { mobile?: boolean }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: 0 },
    );
    document
      .querySelectorAll("main > section, footer")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return (
    <nav
      aria-label={mobile ? "Мобильная навигация" : "Основная навигация"}
      className={
        mobile
          ? "mobile-nav flex justify-between gap-3 overflow-x-auto border-t-2 border-ink px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.06em] md:hidden"
          : "hidden items-center gap-8 font-display text-sm font-semibold uppercase tracking-[0.1em] md:flex"
      }
    >
      {NAV.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? "location" : undefined}
          className="nav-link whitespace-nowrap"
          onClick={() => setActive(item.href)}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

const MODES = [
  {
    label: "Холостой ход",
    rpm: 850,
    temp: 92,
    correction: 9,
    timing: "12.0",
    description: "Прогретый двигатель · холостой ход",
  },
  {
    label: "Нагрузка",
    rpm: 2400,
    temp: 94,
    correction: 4,
    timing: "25.5",
    description: "Частичная нагрузка · движение",
  },
  {
    label: "Разгон",
    rpm: 3600,
    temp: 96,
    correction: 2,
    timing: "30.0",
    description: "Разгон · повышенные обороты",
  },
];
const TABS = ["Параметры", "Ошибки", "Разбор"];

// Все варианты занимают одну ячейку сетки: самый высокий задаёт её размер.
// Скрытые варианты остаются в расчёте высоты, но недоступны для фокуса и чтения.
function StablePanel({
  active,
  children,
  className = "",
}: {
  active: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`stable-panel ${className}`}
      data-active={active}
      aria-hidden={!active}
    >
      {children}
    </div>
  );
}

export function DiagnosticDemo() {
  const [mode, setMode] = useState(0);
  const [tab, setTab] = useState(0);
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    let visible = false;
    const sync = () => {
      clearInterval(timer);
      if (
        visible &&
        !document.hidden &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        timer = setInterval(() => setTick((value) => value + 1), 900);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    if (panel.current) observer.observe(panel.current);
    document.addEventListener("visibilitychange", sync);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    preference.addEventListener("change", sync);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      preference.removeEventListener("change", sync);
    };
  }, [running]);
  const current = MODES[mode];
  const fluctuation = running ? [0, 12, -8, 6, -4, 9][tick % 6] : 0;
  const points = Array.from(
    { length: 31 },
    (_, index) =>
      `${index * 8},${30 + Math.sin((index + tick) * 1.7) * (mode === 2 ? 17 : 9) + Math.cos(index + tick) * 5}`,
  ).join(" ");
  return (
    <div ref={panel} className="demo-shell mx-auto w-full max-w-[330px]">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
        <span className="demo-label">Интерактивное демо</span>
        <span>0{tab + 1} / 03</span>
      </div>
      <div className="demo-phone border-[6px] border-ink bg-ink p-3 text-paper">
        <div className="flex items-center justify-between border-b border-paper/25 pb-3">
          <span className="font-display text-xl font-bold">
            ЛАДОГА <span className="text-red">7.2</span>
          </span>
          <span className="font-mono text-[10px] text-paper/65">
            ЯНВАРЬ 7.2+
          </span>
        </div>
        <div
          className="demo-tabs mt-3 grid grid-cols-3 gap-1"
          role="group"
          aria-label="Экран демонстрации"
        >
          {TABS.map((label, index) => (
            <button
              type="button"
              key={label}
              aria-pressed={tab === index}
              onClick={() => setTab(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="demo-screen stable-panels mt-4">
          <StablePanel active={tab === 0}>
            <>
              <div className="demo-status mb-3 flex items-center gap-2 font-mono text-[10px]">
                <span className={`status-dot ${running ? "is-live" : ""}`} />
                <div className="stable-panels flex-1">
                  {MODES.map((item, index) => (
                    <StablePanel key={item.label} active={mode === index}>
                      {item.description}
                    </StablePanel>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { value: current.rpm + fluctuation, label: "об/мин" },
                  { value: current.temp, label: "°C" },
                  { value: current.timing, label: "УОЗ, °" },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="border-2 border-paper/25 p-2 text-center"
                  >
                    <div className="font-display text-2xl font-bold tabular-nums">
                      {tile.value}
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-paper/65">
                      {tile.label}
                    </div>
                  </div>
                ))}
              </div>
              <div className="graph-panel mt-3 border-2 border-paper/25 p-2">
                <div className="flex justify-between font-mono text-[9px] uppercase text-paper/60">
                  <span>Обороты двигателя</span>
                  <span>{running ? "ДЕМО · LIVE" : "ДЕМО · ПАУЗА"}</span>
                </div>
                <svg
                  viewBox="0 0 240 60"
                  className="mt-2 w-full"
                  role="img"
                  aria-label={`Пример графика: ${current.label}`}
                >
                  <path
                    d="M0 15H240 M0 30H240 M0 45H240"
                    stroke="currentColor"
                    opacity="0.15"
                  />
                  <polyline
                    points={points}
                    fill="none"
                    stroke="#EFE6D2"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <div
                className={`mt-3 border-2 p-3 ${mode === 0 ? "border-red" : "border-paper/25"}`}
              >
                <div className="flex justify-between font-display text-lg">
                  <span>Топливная коррекция</span>
                  <strong className={mode === 0 ? "text-red" : ""}>
                    +{current.correction} %
                  </strong>
                </div>
                <div className="meter-track mt-2">
                  <div style={{ width: `${current.correction * 10}%` }} />
                </div>
              </div>
              <button
                type="button"
                className="demo-text-button mt-3"
                onClick={() => setTab(2)}
              >
                Что означают показания? <ArrowRight size={14} />
              </button>
            </>
          </StablePanel>
          <StablePanel active={tab === 1}>
            <div className="space-y-4">
              <p className="font-mono text-[10px] uppercase text-paper/60">
                Пример сохранённой ошибки
              </p>
              <div className="border-2 border-red p-4">
                <span className="bg-red px-2 py-1 font-display text-2xl font-bold">
                  P0171
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold">
                  Слишком бедная смесь
                </h3>
                <p className="mt-2 text-sm leading-snug text-paper/80">
                  В смеси больше воздуха, чем ожидает блок управления. Одного
                  кода недостаточно, чтобы определить причину.
                </p>
              </div>
              <button
                type="button"
                className="demo-text-button"
                onClick={() => setTab(2)}
              >
                Посмотреть пример разбора <ArrowRight size={14} />
              </button>
            </div>
          </StablePanel>
          <StablePanel active={tab === 2}>
            <div className="space-y-3">
              <span className="font-mono text-[10px] uppercase text-red">
                Пример объяснения
              </span>
              <h3 className="font-display text-xl font-semibold">
                Сравните режимы
              </h3>
              <p className="text-sm leading-snug text-paper/85">
                На холостом ходу коррекция +9 %, под нагрузкой — +4 %. В этом
                примере отклонение уменьшается с ростом оборотов.
              </p>
              <div className="border-l-4 border-red bg-paper/5 p-3 text-sm leading-snug">
                Возможное направление проверки — герметичность впуска за
                дроссельной заслонкой.
              </div>
              <p className="font-mono text-[10px] leading-relaxed text-paper/55">
                Учебный сценарий. Показания условные, подключение к автомобилю
                не требуется.
              </p>
            </div>
          </StablePanel>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-paper/25 pt-3">
          <span className="font-mono text-[9px] uppercase text-paper/60">
            Симуляция данных
          </span>
          <button
            type="button"
            className="demo-play"
            aria-pressed={running}
            onClick={() => setRunning(!running)}
          >
            {running ? <Pause size={13} /> : <Play size={13} />}
            {running ? "Пауза" : "Запустить"}
          </button>
        </div>
      </div>
      <div
        className="mt-4 grid grid-cols-3 gap-1"
        role="group"
        aria-label="Режим двигателя"
      >
        {MODES.map((item, index) => (
          <button
            type="button"
            key={item.label}
            className="mode-button"
            aria-pressed={mode === index}
            onClick={() => {
              setMode(index);
              setTab(0);
              setTick(0);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

type EcuGroup = { family: string; models: string[] };

function EcuCatalog({
  groups,
  selected,
  onSelect,
}: {
  groups: EcuGroup[];
  selected: string;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="grid gap-3">
      {groups.map((group) => (
        <div key={group.family} className="bg-ink p-4">
          <h3 className="mb-3 font-display text-xl font-bold text-paper">
            {group.family}
          </h3>
          <div className="flex flex-wrap gap-2">
            {group.models.map((model) => {
              const name = `${group.family} ${model}`;
              return (
                <button
                  type="button"
                  key={model}
                  className="ecu-chip"
                  aria-pressed={selected === name}
                  onClick={() => onSelect(name)}
                >
                  <Check size={13} className="ecu-check" aria-hidden="true" />
                  {model}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function EcuExplorer({ groups }: { groups: EcuGroup[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const normalize = (value: string) =>
    value.toLocaleLowerCase("ru").replace(/[мm]/g, "m").replace(/\s/g, "");
  const filtered = groups
    .map((group) => ({
      ...group,
      models: group.models.filter((model) =>
        normalize(`${group.family} ${model}`).includes(normalize(query)),
      ),
    }))
    .filter((group) => group.models.length);
  const models = groups.flatMap((group) =>
    group.models.map((model) => `${group.family} ${model}`),
  );
  return (
    <div className="ecu-explorer">
      <label
        htmlFor="ecu-search"
        className="mb-2 block font-display text-base font-semibold uppercase"
      >
        Найдите свой блок
      </label>
      <div className="search-field mb-4 flex items-center gap-3 border-2 border-ink bg-paper-light px-3">
        <Search size={18} aria-hidden="true" />
        <input
          id="ecu-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Например, M74 или Январь"
          className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none"
        />
      </div>
      <div className="ecu-catalog stable-panels">
        {/* Полный каталог резервирует место при фильтрации и отсутствии результатов. */}
        <StablePanel active={false}>
          <EcuCatalog
            groups={groups}
            selected={selected}
            onSelect={setSelected}
          />
        </StablePanel>
        <StablePanel active>
          {filtered.length ? (
            <EcuCatalog
              groups={filtered}
              selected={selected}
              onSelect={setSelected}
            />
          ) : (
            <div className="border-2 border-ink p-4" role="status">
              <p>
                Такого блока нет в списке. Проверьте модель ЭБУ или попробуйте
                другое название.
              </p>
              <button
                type="button"
                className="mt-3 font-display font-bold text-red underline underline-offset-4"
                onClick={() => setQuery("")}
              >
                Показать все блоки
              </button>
            </div>
          )}
        </StablePanel>
      </div>
      <div
        aria-live="polite"
        className="ecu-result stable-panels mt-4 border-l-4 border-red bg-paper-light p-4"
      >
        <StablePanel active={!selected}>
          <p className="text-sm">
            Нажмите на модель, чтобы выбрать блок и перейти к подключению.
          </p>
        </StablePanel>
        {models.map((name) => (
          <StablePanel key={name} active={selected === name}>
            <p className="font-display text-xl font-semibold">
              {name} — в списке поддержки
            </p>
            <p className="mt-1 text-sm">
              Для подключения нужен адаптер ELM327 v1.5. Выберите эту модель в
              приложении.
            </p>
            <a
              href="#start"
              className="mt-3 inline-flex items-center gap-2 font-display font-bold uppercase text-red"
            >
              К подключению <ArrowDown size={15} />
            </a>
          </StablePanel>
        ))}
      </div>
    </div>
  );
}

const CONNECTION_STEPS = [
  {
    title: "Подготовьте адаптер",
    android:
      "Подключите ELM327 v1.5 к диагностическому разъёму автомобиля и включите зажигание.",
    windows:
      "Подключите ELM327 v1.5 к диагностическому разъёму автомобиля и включите зажигание.",
  },
  {
    title: "Подключите устройство",
    android:
      "Сопрягите Bluetooth-адаптер в настройках Android или подключитесь к сети Wi-Fi адаптера. Установите APK приложения.",
    windows:
      "Подключите адаптер к компьютеру через USB, Bluetooth или Wi-Fi. Для USB установите драйвер адаптера, если он требуется.",
  },
  {
    title: "Выберите свой ЭБУ",
    android:
      "Откройте «Ладогу 7.2», укажите тип подключения и свою модель ЭБУ. Начните чтение параметров.",
    windows:
      "Запустите «Ладогу 7.2», выберите подключение (для USB — COM-порт) и модель ЭБУ. Начните чтение параметров.",
  },
];

export function ConnectionGuide() {
  const [platform, setPlatform] = useState<"android" | "windows">("android");
  const [step, setStep] = useState(0);
  return (
    <div className="connection-guide mt-10 border-[3px] border-paper/70">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-paper/25 p-5">
        <span className="font-display text-xl font-semibold uppercase">
          Ваш путь к диагностике
        </span>
        <div
          className="platform-switch flex"
          role="group"
          aria-label="Платформа"
        >
          {(["android", "windows"] as const).map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={platform === item}
              onClick={() => setPlatform(item)}
            >
              {item === "android" ? "Android" : "Windows"}
            </button>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-[1fr_1.5fr]">
        <div className="guide-steps" role="group" aria-label="Шаги подключения">
          {CONNECTION_STEPS.map((item, index) => (
            <button
              type="button"
              key={item.title}
              aria-pressed={step === index}
              onClick={() => setStep(index)}
            >
              <span className="guide-number">0{index + 1}</span>
              <span>{item.title}</span>
              <ArrowRight size={18} className="ml-auto shrink-0" />
            </button>
          ))}
        </div>
        <div className="guide-detail flex min-h-[245px] flex-col p-6 sm:p-8">
          <div className="stable-panels flex-1">
            {(["android", "windows"] as const).flatMap((device) =>
              CONNECTION_STEPS.map((item, index) => (
                <StablePanel
                  key={`${device}-${index}`}
                  active={platform === device && step === index}
                  className="guide-content"
                >
                  <p className="font-mono text-[10px] uppercase tracking-widest text-paper/60">
                    {device === "android" ? "Android" : "Windows"} / Шаг 0
                    {index + 1} из 03
                  </p>
                  <h3 className="mt-3 font-display text-3xl font-bold">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-lg text-lg leading-snug text-paper/85">
                    {item[device]}
                  </p>
                </StablePanel>
              )),
            )}
          </div>
          <div className="guide-actions mt-6 flex items-center gap-4">
            <button
              type="button"
              className="guide-back text-sm underline underline-offset-4"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              Назад
            </button>
            <div className="stable-panels">
              <StablePanel active={step < 2}>
                <button
                  type="button"
                  className="guide-next"
                  onClick={() => setStep(step + 1)}
                >
                  Следующий шаг <ArrowRight size={16} />
                </button>
              </StablePanel>
              <StablePanel active={step === 2}>
                <a href="#download" className="guide-next">
                  К скачиванию <Download size={16} />
                </a>
              </StablePanel>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="faq-layout">
      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            className="faq-item border-[3px] border-ink bg-paper-light"
            key={item.q}
            data-open={open === index}
          >
            <h3>
              <button
                type="button"
                aria-expanded={open === index}
                aria-controls={`faq-answer-${index}`}
                id={`faq-question-${index}`}
                onClick={() => setOpen(open === index ? null : index)}
                className="flex w-full items-center gap-4 p-4 text-left font-display text-xl font-semibold sm:text-2xl"
              >
                <span className="inline-flex h-11 min-w-11 items-center justify-center bg-red font-display text-2xl font-bold text-paper">
                  0{index + 1}
                </span>
                <span className="flex-1">{item.q}</span>
                <span className="faq-plus" aria-hidden="true" />
              </button>
            </h3>
          </div>
        ))}
      </div>
      <div
        className="faq-response stable-panels mt-4 border-[3px] border-ink bg-paper-light px-5 py-4"
        aria-live="polite"
      >
        <StablePanel active={open === null}>
          <p className="text-lg leading-snug">
            Выберите вопрос — ответ появится здесь.
          </p>
        </StablePanel>
        {items.map((item, index) => (
          <StablePanel key={item.q} active={open === index}>
            <div
              id={`faq-answer-${index}`}
              role="region"
              aria-labelledby={`faq-question-${index}`}
            >
              <p className="font-display text-xl font-semibold">{item.q}</p>
              <p className="mt-3 text-lg leading-snug">{item.a}</p>
            </div>
          </StablePanel>
        ))}
      </div>
    </div>
  );
}

export function DownloadAction({
  platform,
  href,
  className,
  children,
}: {
  platform: "apk" | "exe";
  href: string | null;
  className: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [closing, setClosing] = useState(false);
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  const closeDialog = () => {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.current?.close();
      return;
    }
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      dialog.current?.close();
      setClosing(false);
    }, 150);
  };
  const name = platform === "apk" ? "Android (APK)" : "Windows (.exe)";
  if (href)
    return (
      <a href={href} download className={className}>
        {children}
      </a>
    );
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => dialog.current?.showModal()}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        className={`download-dialog ${closing ? "is-closing" : ""}`}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        aria-label={`Скачать для ${name}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
      >
        <div className="relative border-[3px] border-ink bg-paper p-6 text-ink sm:p-9">
          <button
            type="button"
            className="dialog-close"
            aria-label="Закрыть"
            onClick={closeDialog}
          >
            <X size={22} />
          </button>
          {platform === "apk" ? (
            <Download size={30} className="text-red" />
          ) : (
            <Monitor size={30} className="text-red" />
          )}
          <p className="mt-5 font-mono text-xs uppercase tracking-widest">
            {name}
          </p>
          <h2 className="mt-2 pr-5 font-display text-3xl font-bold">
            Загрузка пока недоступна
          </h2>
          <p className="mt-4 text-lg leading-snug">
            Установщик для этой платформы пока недоступен. Попробуйте обновить
            страницу немного позже.
          </p>
          <button
            type="button"
            className="mt-4 block text-sm underline underline-offset-4"
            onClick={closeDialog}
          >
            Продолжить знакомство с сайтом
          </button>
        </div>
      </dialog>
    </>
  );
}
