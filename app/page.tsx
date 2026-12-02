import type { CSSProperties, ReactNode } from "react";
import { Bluetooth, Download, Monitor, Play, Send, Usb, Wifi } from "lucide-react";
import { getDownloads } from "./downloads";
import {
  ConnectionGuide,
  DiagnosticDemo,
  DownloadAction,
  EcuExplorer,
  FaqAccordion,
  Navigation,
  PageMotion,
} from "./interactions";

export const revalidate = 300;

/* Иллюстрации в стиле презентации: ч/б фотомонтаж на бумажном фоне */
const IMG = {
  heroCar: "/img/hero-car.webp",
  heroCarSmall: "/img/hero-car-768.webp",
  bridge: "/img/bridge.webp",
  ecu: "/img/ecu.webp",
  megaphone: "/img/megaphone.webp",
  adapter: "/img/adapter.webp",
  garages: "/img/garages.webp",
  screwdriver: "/img/screwdriver.webp",
};

/* ---------- Мелкие компоненты ---------- */

function Logo() {
  return (
    <a href="#top" className="font-display text-2xl font-bold tracking-tight">
      <span className="text-red">Ладога</span> 7.2
    </a>
  );
}

function Num({
  n,
  className = "",
}: {
  n: number | string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-11 min-w-11 shrink-0 items-center justify-center bg-red px-1.5 font-display text-2xl font-bold leading-none text-paper ${className}`}
    >
      {String(n).padStart(2, "0")}
    </span>
  );
}

function Bullet({
  children,
  dark = false,
}: {
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1.5 h-3.5 w-3.5 shrink-0 bg-red" />
      <span className={dark ? "text-paper" : ""}>{children}</span>
    </li>
  );
}

function Photo({
  src,
  className = "",
}: {
  src: string;
  className?: string;
}) {
  return (
    <img
      alt=""
      src={src}
      loading="lazy"
      decoding="async"
      className={`absolute inset-0 h-full w-full object-contain ${className}`}
    />
  );
}

/* Красная лента-заголовок, как в шапках слайдов: «СЛОВО. подзаголовок» */
function Banner({
  word,
  subtitle,
  id,
}: {
  word: string;
  subtitle: string;
  id?: string;
}) {
  return (
    <div id={id} className="flex items-stretch">
      <div className="stripes hidden w-16 shrink-0 sm:block lg:w-28" />
      <h2
        className="flex flex-1 flex-wrap items-baseline gap-x-4 gap-y-1 bg-red px-6 py-4 font-display text-paper sm:px-10"
        style={{ clipPath: "polygon(1.5% 0, 100% 0, 98.5% 100%, 0 100%)" }}
      >
        <span className="text-4xl font-bold uppercase leading-none sm:text-6xl lg:text-7xl">
          {word}
        </span>
        <span className="text-xl font-semibold leading-tight sm:text-3xl lg:text-4xl">
          {subtitle}
        </span>
      </h2>
      <div className="stripes hidden w-16 shrink-0 sm:block lg:w-28" />
    </div>
  );
}

/* Нижняя лента-вывод, как «Наш ответ: …» на слайдах */
function Takeaway({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-6 flex items-stretch">
      <div className="stripes hidden w-12 shrink-0 sm:block lg:w-20" />
      <p
        className="flex-1 bg-red px-6 py-4 font-display text-lg font-medium leading-snug text-paper sm:px-10 sm:text-2xl"
        style={{ clipPath: "polygon(1% 0, 100% 0, 99% 100%, 0 100%)" }}
      >
        <span className="mr-2 font-bold uppercase">{label}</span>
        {children}
      </p>
      <div className="stripes hidden w-12 shrink-0 sm:block lg:w-20" />
    </div>
  );
}

/* ---------- Данные ---------- */

type Mark = "yes" | "part" | "no";

const COMPARE_COLS = [
  { title: "OBD-сканер", note: "Torque, Car Scanner" },
  { title: "Ноутбук-софт", note: "OpenDiag и др." },
  { title: "Ладога 7.2", note: "Телефон и Windows" },
];

const COMPARE_ROWS: { label: string; marks: [Mark, Mark, Mark] }[] = [
  { label: "Ошибки и интерфейс на русском", marks: ["no", "yes", "yes"] },
  { label: "Заводские блоки ЭБУ (Mode 21/22)", marks: ["no", "yes", "yes"] },
  { label: "Заводские нормы прямо на дашборде", marks: ["no", "part", "yes"] },
  { label: "ИИ-объяснение по мануалам АВТОВАЗ", marks: ["no", "no", "yes"] },
  { label: "Без ноутбука и проводов в салоне", marks: ["yes", "no", "yes"] },
  { label: "Android + Windows", marks: ["part", "no", "yes"] },
];

function MarkIcon({ m, accent = false }: { m: Mark; accent?: boolean }) {
  if (m === "no")
    return <span aria-label="нет" className="inline-block h-1 w-6 bg-ink" />;
  if (m === "part")
    return (
      <span
        aria-label="частично"
        className="inline-block h-6 w-6 border-2 border-ink"
        style={{
          background: "linear-gradient(90deg, var(--ink) 50%, transparent 50%)",
        }}
      />
    );
  return (
    <span
      aria-label="да"
      className={`inline-block h-6 w-6 ${accent ? "bg-red" : "bg-ink"}`}
    />
  );
}

const FEATURES = [
  {
    title: "Заводские нормы на ХХ",
    text: "Параметры, вышедшие за допуски на прогретом холостом ходу, подсвечиваются автоматически.",
  },
  {
    title: "ИИ-диагностика по мануалам",
    text: "Не просто код ошибки, а шаги проверки из технологических инструкций завода на русском.",
  },
  {
    title: "Анализ режимов мотора",
    text: "Статистика по ХХ, частичной нагрузке и разгону отличает подсос воздуха от нехватки давления топлива.",
  },
  {
    title: "Сброс с инициализацией",
    text: "Адаптации стираются заводской командой, приложение проверяет, что двигатель заглушен.",
  },
  {
    title: "Живые графики и логи",
    text: "Параметры пишутся в фоне, даже когда экран телефона заблокирован.",
  },
  {
    title: "Расширяемость сообществом",
    text: "Реверс-захват неизвестных блоков работает прямо с телефона.",
  },
];

const ECU = [
  { family: "Январь", models: ["5.1", "7.2", "7.2+"] },
  { family: "Bosch", models: ["M1.5.4", "MP7.0", "M7.9.7", "ME17.9.7"] },
  {
    family: "Итэлма",
    models: ["M73", "M74 (вкл. CAN, Гранта, Веста)", "M74.9/91", "M86"],
  },
];

const FAQ = [
  {
    q: "Какой адаптер ELM327 нужен?",
    a: "Нужна версия 1.5 на чипе PIC18F25K80. Дешёвые урезанные клоны v2.1 не читают блоки ВАЗ.",
  },
  {
    q: "Нужен ли интернет для работы?",
    a: "Базовая диагностика, графики и нормы работают офлайн. Интернет нужен только для ИИ-помощника.",
  },
  {
    q: "Это бесплатно?",
    a: "Приложение бесплатное: диагностика, коды ошибок, живые графики, нормы и логи доступны без оплаты. Платные только ИИ-функции — подробный разбор отклонений по мануалам АВТОВАЗ.",
  },
];

/* ---------- Страница ---------- */

export default async function Home() {
  const downloads = await getDownloads();
  return (
    <div id="top" className="overflow-x-clip">
      <a href="#main" className="skip-link">
        Перейти к содержимому
      </a>
      <PageMotion />
      {/* Header */}
      <header className="sticky top-0 z-50 border-b-4 border-ink bg-paper">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Navigation />
          <a href="#download" className="btn btn-primary px-4 py-2 text-sm">
            <Download size={16} /> Скачать
          </a>
        </div>
        <Navigation mobile />
      </header>

      <main id="main">
        {/* Hero — по мотивам титульного слайда */}
        <section className="hero-section relative isolate overflow-hidden">
          {/* Красные диагональные плоскости */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 hidden bg-red lg:block"
            style={{ clipPath: "polygon(0 16%, 47% 0, 42% 100%, 0 100%)" }}
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 hidden bg-ink lg:block"
            style={{ clipPath: "polygon(0 82%, 30% 75%, 27% 100%, 0 100%)" }}
          />
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-6 pt-8 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:pt-12">
            <div className="relative isolate order-2 -mx-2 aspect-[1312/669] lg:order-1 lg:-ml-24 lg:-mr-4">
              <div
                aria-hidden
                className="absolute -inset-x-4 inset-y-0 -z-10 bg-red lg:hidden"
                style={{ clipPath: "polygon(0 22%, 100% 0, 100% 78%, 0 100%)" }}
              />
              <img
                alt=""
                src={IMG.heroCar}
                srcSet={`${IMG.heroCarSmall} 768w, ${IMG.heroCar} 1312w`}
                sizes="(min-width: 1152px) 755px, (min-width: 1024px) calc(60vw + 64px), (min-width: 640px) calc(100vw - 32px), calc(100vw - 16px)"
                fetchPriority="high"
                className="hero-car absolute inset-0 h-full w-full object-contain"
              />
            </div>

            <div className="hero-copy order-1 lg:order-2">
              <h1 className="font-display text-5xl font-bold leading-[0.95] sm:text-6xl lg:text-7xl">
                <span className="hero-kicker mb-4 block font-mono text-xs font-normal uppercase leading-normal tracking-[0.16em] text-ink">
                  Ваша машина. Понятным языком.
                </span>
                <span className="text-red">
                  ПДК <span className="hero-product">«Ладога 7.2»:</span>
                </span>{" "}
                глубокая диагностика ВАЗ прямо с телефона
              </h1>
              <ul className="mt-6 max-w-md space-y-2 text-lg leading-snug">
                <Bullet>
                  Читает заводские блоки, которые не видят обычные OBD-сканеры
                </Bullet>
                <Bullet>Сверяет показания с нормами завода</Bullet>
                <Bullet>
                  Объясняет ошибки с помощью ИИ по мануалам АВТОВАЗ
                </Bullet>
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <DownloadAction
                  platform="apk"
                  href={downloads.apk}
                  className="btn btn-primary px-6 py-4 text-base"
                >
                  <Download size={20} /> Скачать APK
                </DownloadAction>
                <DownloadAction
                  platform="exe"
                  href={downloads.exe}
                  className="btn btn-secondary px-6 py-4 text-base"
                >
                  <Monitor size={20} /> Версия для Windows
                </DownloadAction>
              </div>
              <a
                href="#demo"
                className="demo-cta mt-5 inline-flex items-center gap-2 font-display text-base font-semibold uppercase tracking-wider"
              >
                <Play size={15} /> Попробовать без адаптера{" "}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div aria-hidden className="hero-accent hidden lg:block" />
          <p className="px-4 py-3 text-right font-display text-xs font-semibold uppercase tracking-[0.12em] text-ink sm:px-6 sm:text-sm">
            Android &amp; Windows · Bluetooth · Wi-Fi · USB
          </p>
        </section>

        {/* Сравнение — слайд «Конкуренты» */}
        <section className="section-block">
          <Banner
            word="Конкуренты."
            subtitle="Почему обычные сканеры не работают на ВАЗ"
          />
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative -mx-4 mb-6 mt-4 aspect-[1400/452] sm:-mx-6 lg:-mx-16">
              <Photo
                src={IMG.bridge}
                className="object-bottom"
              />
            </div>
            <div>
              <table className="w-full table-fixed border-collapse border-[3px] border-ink">
                <thead>
                  <tr className="font-display text-lg font-semibold sm:text-2xl">
                    <th className="w-[40%] bg-ink sm:w-auto" />
                    {COMPARE_COLS.map((c, i) => (
                      <th
                        key={c.title}
                        className={`border-l-[3px] border-ink px-1 py-3 text-sm leading-tight sm:px-3 sm:text-2xl ${i === 2 ? "bg-red text-paper" : "bg-ink text-paper"}`}
                      >
                        {c.title}
                        <div className="hidden font-mono text-[11px] font-normal tracking-normal opacity-70 sm:block">
                          {c.note}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map((r) => (
                    <tr key={r.label} className="border-t-2 border-ink">
                      <td className="px-2 py-3 font-display text-sm font-medium leading-tight sm:px-4 sm:text-xl">
                        {r.label}
                      </td>
                      {r.marks.map((m, i) => (
                        <td
                          key={i}
                          className={`border-l-[3px] px-1 py-3 text-center sm:px-3 ${i === 2 ? "border-x-[3px] border-red" : "border-ink"}`}
                        >
                          <MarkIcon m={m} accent={i === 2} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-8 font-display text-base font-medium">
              <span className="flex items-center gap-2">
                <MarkIcon m="yes" /> да
              </span>
              <span className="flex items-center gap-2">
                <MarkIcon m="part" /> частично
              </span>
              <span className="flex items-center gap-2">
                <MarkIcon m="no" /> нет
              </span>
            </div>
          </div>
          <Takeaway label="Главное отличие:">
            ответ по базе руководств АВТОВАЗ — такого нет ни у кого.
          </Takeaway>
        </section>

        {/* Возможности — слайд «Готовность» */}
        <section
          id="features"
          className="section-block relative isolate overflow-hidden"
        >
          <div
            aria-hidden
            className="sunburst absolute inset-0 -z-10 opacity-90"
            style={{ "--x": "50%", "--y": "55%" } as CSSProperties}
          />
          <Banner
            word="Возможности."
            subtitle="Что уже работает в приложении"
          />
          <div className="mx-auto mt-6 grid max-w-6xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
            {[FEATURES.slice(0, 3), null, FEATURES.slice(3)].map((col, ci) =>
              col === null ? (
                <div key="phone" id="demo" className="py-6">
                  <DiagnosticDemo />
                </div>
              ) : (
                <div key={ci} className="grid gap-4">
                  {col.map((f, i) => (
                    <div
                      key={f.title}
                      data-reveal
                      className="feature-card border-[3px] border-red bg-paper p-5"
                    >
                      <div className="flex items-start gap-3">
                        <Num n={ci * 3 + i + 1 - (ci > 1 ? 3 : 0)} />
                        <h3 className="font-display text-2xl font-bold leading-tight">
                          {f.title}
                        </h3>
                      </div>
                      <p className="mt-3 leading-snug">{f.text}</p>
                    </div>
                  ))}
                </div>
              ),
            )}
          </div>
          <div className="mx-auto mt-6 flex max-w-6xl items-stretch px-4 sm:px-6">
            <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 bg-red px-6 py-4 font-display text-paper">
              <span className="text-3xl font-bold uppercase sm:text-4xl">
                Подключение:
              </span>
              <span className="flex flex-wrap items-center gap-x-5 gap-y-1 text-lg font-medium sm:text-xl">
                <span className="flex items-center gap-2">
                  <Bluetooth size={22} /> Bluetooth
                </span>
                <span className="flex items-center gap-2">
                  <Usb size={22} /> USB / COM
                </span>
                <span className="flex items-center gap-2">
                  <Wifi size={22} /> Wi-Fi
                </span>
              </span>
            </div>
          </div>
        </section>

        {/* ЭБУ — слайд «Технологическое ядро» */}
        {/* Фотолента: для кого приложение */}
        <section
          aria-label="Для кого"
          className="audience-section relative isolate overflow-hidden"
        >
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 -z-10 hidden h-6 bg-red sm:block"
          />
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="max-w-xl font-display text-3xl font-bold uppercase leading-none sm:text-5xl">
              Для каждого <span className="text-red">гаража</span>
            </p>
            <div className="relative -mx-4 mt-4 aspect-[3/1] sm:-mx-6">
              <Photo
                src={IMG.garages}
                className="object-bottom"
              />
            </div>
          </div>
        </section>

        <section id="ecu" className="section-block">
          <Banner word="ЭБУ." subtitle="Читаем то, чего нет в документации" />
          <div className="mx-auto mt-6 grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="relative -mx-2 aspect-[1259/750] lg:-ml-16">
              <Photo src={IMG.ecu} />
            </div>
            <div>
              <div className="bg-ink px-5 py-3 font-display text-2xl font-semibold text-paper sm:text-3xl">
                Поддерживаемые блоки
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-6 sm:flex-nowrap">
                <div>
                  <div className="font-display text-7xl font-bold leading-none text-ink">
                    ~20
                  </div>
                  <div className="mt-1 max-w-[10rem] font-display text-base leading-tight">
                    параметров даёт стандартный OBD-II
                  </div>
                </div>
                <span
                  aria-hidden
                  className="hidden h-12 w-8 shrink-0 bg-red sm:block"
                  style={{ clipPath: "polygon(0 0, 100% 50%, 0 100%)" }}
                />
                <div>
                  <div className="font-display text-7xl font-bold leading-none text-red">
                    63
                  </div>
                  <div className="mt-1 max-w-[10rem] font-display text-base leading-tight">
                    параметра из блоков данных M74 читает «Ладога 7.2»
                  </div>
                </div>
              </div>
              <EcuExplorer groups={ECU} />
            </div>
          </div>
          <Takeaway label="Не нашли свой блок?">
            Приложение записывает обмен с ЭБУ и отправляет заявку разработчику
            для добавления в каталог.
          </Takeaway>
        </section>

        {/* Быстрый старт — шаги как на слайде ядра */}
        <section id="start" className="section-dark bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.1fr]">
              <div>
                <h2 className="font-display text-5xl font-bold uppercase leading-none sm:text-7xl">
                  Быстрый <span className="text-red">старт</span>
                </h2>
                <p className="mt-3 font-display text-xl text-paper/80 sm:text-2xl">
                  Три шага от адаптера до диагностики
                </p>
              </div>
              <div className="relative isolate -mx-4 aspect-[1562/877] sm:mx-0">
                <div
                  aria-hidden
                  className="absolute inset-0 -z-10 bg-red"
                  style={{
                    clipPath: "polygon(0 18%, 100% 0, 100% 100%, 0 100%)",
                  }}
                />
                <Photo
                  src={IMG.adapter}
                  className="object-bottom"
                />
              </div>
            </div>
            <ConnectionGuide />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section-block">
          <Banner word="Вопросы." subtitle="Частые вопросы" />
          <div className="mx-auto mt-6 grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
            <div className="relative mx-auto aspect-[1323/877] w-full max-w-md lg:max-w-none">
              <Photo src={IMG.screwdriver} />
            </div>
            <FaqAccordion items={FAQ} />
          </div>
        </section>
      </main>

      {/* Скачать — финальный слайд «Спасибо» */}
      <footer
        id="download"
        className="relative isolate overflow-hidden bg-red text-ink"
      >
        <div
          aria-hidden
          className="stripes-paper absolute inset-0 -z-10 opacity-25"
          style={{ clipPath: "polygon(0 0, 22% 0, 0 30%)" }}
        />
        <div className="mx-auto grid max-w-6xl items-end gap-6 px-4 pt-16 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="relative order-2 -mx-4 aspect-[1233/736] sm:mx-0 lg:order-1 lg:-ml-16">
            <Photo
              src={IMG.megaphone}
              className="object-bottom"
            />
          </div>
          <div className="order-1 pb-4 lg:order-2 lg:pb-12">
            <h2 className="origin-left -rotate-6 font-display font-bold uppercase leading-[0.85]">
              <span className="block text-6xl sm:text-8xl lg:text-9xl">
                Скачайте
              </span>
              <span className="mt-2 inline-block bg-paper px-3 py-1 text-3xl sm:text-5xl">
                бесплатно
              </span>
            </h2>
            <p className="mt-10 max-w-md font-display text-xl font-medium leading-snug text-paper sm:text-2xl">
              Диагностика бесплатно, ИИ-разбор — платная опция. Убираем дорогого
              посредника между Вами и Вашей машиной.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <DownloadAction
                platform="apk"
                href={downloads.apk}
                className="btn btn-on-red px-6 py-4 text-base"
              >
                <Download size={20} /> Скачать APK
              </DownloadAction>
              <DownloadAction
                platform="exe"
                href={downloads.exe}
                className="btn border-2 border-paper px-6 py-4 text-base text-paper hover:bg-paper hover:text-ink"
              >
                <Monitor size={20} /> Windows (.exe)
              </DownloadAction>
            </div>
            <a
              href="https://t.me/ladoga_72"
              className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-paper underline underline-offset-4 hover:no-underline"
            >
              <Send size={18} aria-hidden="true" /> Мы в Telegram
            </a>
          </div>
        </div>
        <div className="bg-ink px-4 py-5 text-paper sm:px-6">
          <p className="mx-auto max-w-6xl font-mono text-[11px] uppercase tracking-[0.12em] text-paper/80">
            «Ладога 7.2» · независимый проект с открытыми наработками · не
            связан с ПАО «АВТОВАЗ» · 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
