import { useState, ReactNode } from "react"
import { CountryStats } from "../types"
import {
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts"

interface Props { stats: CountryStats; language: "ru" | "en" }

const GOLD = "var(--gold)", GOLD2 = "var(--gold-dim)", GREEN = "var(--green)", RED = "var(--red)"
const BLUE = "var(--blue)", ORANGE = "var(--orange)", PANEL = "var(--panel)", BG = "var(--bg)"
const BORDER = "var(--border)", BORDER2 = "var(--border2)", TEXT = "var(--text)", DIM = "var(--text-dim)"
const FONT = "var(--font-main)"

const card = { background: PANEL, border: `1px solid ${BORDER}`, padding: "16px 18px" }
const grid = (cols: string, gap = 12) => ({ display: "grid", gridTemplateColumns: cols, gap })
const track = { background: "#070503", border: `1px solid ${BORDER2}`, overflow: "hidden" }
const between = { display: "flex", justifyContent: "space-between" }

function fmt(n: any): string {
  const v = Number(n)
  if (isNaN(v)) return "—"
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + "M"
  if (v >= 1_000) return (v / 1_000).toFixed(1) + "K"
  return v.toFixed(0)
}
function fix(n: any, d = 1): string {
  const v = Number(n)
  return isNaN(v) ? "—" : v.toFixed(d)
}
const money = (n: any) => fmt(n) + " £"
const pct = (n: any) => fix(n) + "%"

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: "#0a0705", border: `1px solid ${BORDER}`, padding: "10px 14px", fontSize: 12, fontFamily: FONT }}>
      <div style={{ color: GOLD, marginBottom: 4, fontStyle: "italic" }}>{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: TEXT }}>{p.name}: <b style={{ color: "#e8d5a8" }}>{fmt(p.value)}</b></div>
      ))}
    </div>
  )
}

function StatRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ ...between, padding: "6px 0", borderBottom: `1px solid ${BORDER2}` }}>
      <span style={{ color: DIM, fontSize: 12 }}>{label}</span>
      <span style={{ color: color || TEXT, fontSize: 12, fontWeight: 500 }}>{value}</span>
    </div>
  )
}

function KpiCard({ label, value, sub, color = GOLD }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{ background: PANEL, border: `1px solid ${BORDER}`, borderLeft: `2px solid ${color}`, padding: "12px 14px" }}>
      <div style={{ color: DIM, fontSize: 9, letterSpacing: 1.5, marginBottom: 5, textTransform: "uppercase" }}>{label}</div>
      <div style={{ color: "#e8d5a8", fontSize: 20, fontFamily: FONT }}>{value}</div>
      {sub && <div style={{ color, fontSize: 10, marginTop: 3 }}>{sub}</div>}
    </div>
  )
}

function ProgressRow({ label, value, max = 100, color, text }: { label: string; value: number; max?: number; color: string; text?: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ ...between, marginBottom: 4 }}>
        <span style={{ color: DIM, fontSize: 11 }}>{label}</span>
        <span style={{ color, fontSize: 11, fontWeight: 500 }}>{text ?? pct(value / max * 100)}</span>
      </div>
      <div style={{ ...track, height: 5 }}>
        <div style={{ width: `${Math.min(value / max * 100, 100)}%`, height: "100%", background: color, transition: "width 0.8s" }} />
      </div>
    </div>
  )
}

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={card}>
      <div style={{ color: DIM, fontSize: 9, letterSpacing: 2, marginBottom: 12, paddingBottom: 6, borderBottom: `1px solid ${BORDER2}`, textTransform: "uppercase" }}>
        <span style={{ color: GOLD2, marginRight: 6 }}>◆</span>{title}<span style={{ color: GOLD2, marginLeft: 6 }}>◆</span>
      </div>
      {children}
    </div>
  )
}

function Bars({ data, name = "£", height = 210, size }: { data: { name: string; value: number }[]; name?: string; height?: number; size: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} barSize={size} margin={{ top: 22, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={BORDER2} strokeDasharray="3 3" />
        <XAxis dataKey="name" tick={{ fill: DIM, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={fmt} tick={{ fill: DIM, fontSize: 10 }} axisLine={false} tickLine={false} width={48} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="value" name={name} fill={GOLD2} label={{ position: "top", formatter: fmt, fill: DIM, fontSize: 11 }} />
      </BarChart>
    </ResponsiveContainer>
  )
}

function Power({ data, height }: { data: { metric: string; value: number }[]; height: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data}>
        <PolarGrid stroke={BORDER2} />
        <PolarAngleAxis dataKey="metric" tick={{ fill: DIM, fontSize: 11 }} />
        <Radar dataKey="value" stroke={GOLD} fill={GOLD} fillOpacity={0.15} strokeWidth={1.5} />
      </RadarChart>
    </ResponsiveContainer>
  )
}

export function StatsPanel({ stats: s, language }: Props) {
  const [tab, setTab] = useState("overview")
  const t = (ru: string, en: string) => language === "ru" ? ru : en

  const ind = Number(s.industrial_level) || 0
  const gdp = Number(s.gdp) || 0
  const gini = Number(s.gini) || 0
  const unemp = Number(s.fabric_unemployement)
  const rent = Number(s.rentability)
  const subs = Number(s.subside_pct)
  const mass = Number(s.money_mass) || 1
  const giniColor = gini > 0.6 ? RED : ORANGE
  const velocity = fix(Number(s.money_activity) * 100, 2)
  const salary = fix(s.fabric_worker_salary, 3) + " £"
  const perCap = fix(s.gdp_per_cap, 3) + " £"

  const L = {
    gdp: t("ВВП", "GDP"),
    pop: t("Население", "Population"),
    lit: t("Грамотность", "Literacy"),
    gini: t("Индекс Джини", "Gini index"),
    perCap: t("ВВП на душу нас.", "GDP per capita"),
    gdpReg: t("ВВП на регион", "GDP per region"),
    popReg: t("Нас. на регион", "Pop. per region"),
    velocity: t("Скор. обращения", "Money velocity"),
    gold: t("Золотодобыча", "Gold mining"),
    industry: t("Промышленность", "Industry"),
    share: t("Доля промышленности", "Industry share"),
    unemp: t("Безработица на фабриках", "Factory unemployment"),
    subs: t("Доля субсидируемых предприятий", "Subsidized factories"),
    salary: t("Средняя з/п рабочего", "Average worker wage"),
    capital: t("Доход капиталиста", "Capitalist income"),
    supply: t("Валовый выпуск", "Gross output"),
    use: t("Потребление", "Consumption"),
    divers: t("Диверсификация", "Diversification"),
    treasury: t("Казна", "Treasury"),
    bank: t("Банк", "Bank"),
    mass: t("Денежная масса", "Money supply"),
    army: t("Наземный бюджет", "Army budget"),
    navy: t("Морской бюджет", "Naval budget"),
  }

  const radar = [
    { metric: t("ВВП/душу", "GDP/cap"), value: Math.min(Number(s.gdp_per_cap) * 5, 100) },
    { metric: t("Грамот.", "Literacy"), value: Number(s.literacy) },
    { metric: t("Индустр.", "Industry"), value: ind * 100 },
    { metric: t("Армия", "Army"), value: Math.min(Number(s.army_innov) * 5, 100) },
    { metric: t("Флот", "Navy"), value: Math.min(Number(s.naval_innov) * 3.5, 100) },
    { metric: t("Рентаб.", "Profit."), value: Math.max(0, Math.min(rent, 100)) },
  ]
  const structure = [
    { name: L.industry, value: Math.round(gdp * ind) },
    { name: t("С/х и ремесло", "Farming & crafts"), value: Math.round(gdp * (1 - ind)) },
  ]
  const employment = [
    { name: t("Фабрики", "Factories"), value: Number(s.fabric_employee) },
    { name: t("Добыча", "RGO"), value: Number(s.all_employemenent) - Number(s.fabric_employee) },
  ]
  const tabs = [
    ["overview", t("Обзор", "Overview")], ["economy", t("Экономика", "Economy")],
    ["industry", L.industry], ["finance", t("Финансы", "Finance")],
    ["military", t("Военное", "Military")], ["social", t("Социальное", "Society")],
  ]

  return (
    <div style={{ background: BG, minHeight: "100%", color: TEXT, fontFamily: FONT }}>
      <div style={{ borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ ...between, alignItems: "center", padding: "14px 20px 10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 2, height: 40, background: GOLD }} />
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}>
                <img src={`/flags/${s.tag}.png`} alt={s.tag} style={{ height: 28, border: `1px solid ${BORDER}` }}
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none" }} />
                <h2 style={{ margin: 0, fontFamily: FONT, fontSize: 22, color: "#e8d5a8", letterSpacing: 4, fontStyle: "italic", fontWeight: 400 }}>{s.tag}</h2>
                <span style={{ background: BG, color: GOLD, fontSize: 10, padding: "2px 8px", border: `1px solid ${BORDER}`, letterSpacing: 1 }}>{s.goverement + " -- " + s.most_popular_party}</span>
              </div>
              <div style={{ color: DIM, fontSize: 9, letterSpacing: 2 }}>VICTORIA II · {s.country_size} {t("РЕГИОНОВ", "REGIONS")}</div>
            </div>
          </div>
          <div style={{ ...grid("repeat(4, auto)", 24), textAlign: "center" }}>
            {[
              [L.gdp, money(s.gdp), GOLD], [L.pop, fmt(s.population), BLUE],
              [L.lit, pct(s.literacy), GREEN], [t("Джини", "Gini"), fix(s.gini, 3), giniColor],
            ].map(([label, value, color]) => (
              <div key={label}>
                <div style={{ color, fontSize: 17 }}>{value}</div>
                <div style={{ color: DIM, fontSize: 9, letterSpacing: 2, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", paddingLeft: 18, borderTop: `1px solid ${BORDER2}` }}>
          {tabs.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={{
              background: "transparent", border: "none",
              borderBottom: tab === id ? `2px solid ${GOLD}` : "2px solid transparent",
              color: tab === id ? GOLD : DIM, padding: "10px 16px", cursor: "pointer",
              fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", fontFamily: "Georgia, serif", whiteSpace: "nowrap",
            }}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
        {tab === "overview" && <>
          <div style={grid("repeat(4, 1fr)", 8)}>
            <KpiCard label={L.gdp} value={money(s.gdp)} sub={fmt(s.gdp_per_reg) + t(" £/регион", " £/region")} />
            <KpiCard label={L.pop} value={fmt(s.population)} sub={fmt(s.population_per_reg) + t(" на регион", " per region")} color={BLUE} />
            <KpiCard label={L.perCap} value={perCap} sub={L.velocity + " " + velocity} color={GREEN} />
            <KpiCard label={L.lit} value={pct(s.literacy)} sub={t("Джини ", "Gini ") + fix(s.gini, 3)} color={Number(s.literacy) > 60 ? GREEN : ORANGE} />
          </div>
          <div style={grid("1fr 1fr", 10)}>
            <Box title={t("Комплексная оценка", "Overall assessment")}><Power data={radar} height={175} /></Box>
            <Box title={t("Ключевые показатели", "Key indicators")}>
              <StatRow label={L.share} value={pct(ind * 100)} color={BLUE} />
              <StatRow label={t("Рентабельность", "Profitability")} value={pct(rent)} color={rent < 0 ? RED : GREEN} />
              <StatRow label={t("Армия / Флот", "Army / Navy")} value={`${s.army_innov} / 40 · ${s.naval_innov} / 40`} />
              <StatRow label={L.gold} value={money(s.gold_income)} color={GOLD} />
              <StatRow label={L.subs} value={pct(subs)} color={subs > 30 ? RED : ORANGE} />
              <StatRow label={L.unemp} value={pct(unemp)} color={unemp > 20 ? RED : GREEN} />
              <StatRow label={L.salary} value={salary} />
            </Box>
          </div>
          <Box title={t("Структура экономики", "Economy structure")}>
            <Bars size={55} height={175} data={[...structure, { name: L.supply, value: Number(s.supply) }, { name: t("Промежут. потребление", "Intermediate use"), value: Number(s.consuption) }]} />
          </Box>
        </>}

        {tab === "economy" && <>
          <div style={grid("repeat(4, 1fr)", 8)}>
            <KpiCard label={L.gdp} value={money(s.gdp)} sub={fmt(s.gdp_per_reg) + t(" £/регион", " £/region")} />
            <KpiCard label={L.supply} value={money(s.supply)} color={BLUE} />
            <KpiCard label={L.use} value={money(s.consuption)} color={ORANGE} />
            <KpiCard label={L.perCap} value={perCap} color={GREEN} />
          </div>
          <div style={grid("2fr 1fr")}>
            <Box title={t("Структура ВВП", "GDP structure")}><Bars size={75} name={L.gdp + " £"} data={structure} /></Box>
            <Box title={t("Детали", "Details")}>
              <StatRow label={L.gdpReg} value={money(s.gdp_per_reg)} />
              <StatRow label={L.divers} value={fix(s.diversification, 3)} />
              <StatRow label={L.popReg} value={fmt(s.population_per_reg)} />
              <StatRow label={L.velocity} value={velocity} />
              <StatRow label={L.gold} value={money(s.gold_income)} color={GOLD} />
              <StatRow label={L.share} value={pct(ind * 100)} color={BLUE} />
              <StatRow label={t("Регионов", "Regions")} value={String(s.country_size)} />
            </Box>
          </div>
        </>}

        {tab === "industry" && <div style={{ display: "flex", flexDirection: "column", gap: 12, background: "rgba(10,7,5,0.93)" }}>
          <div style={grid("repeat(4, 1fr)", 8)}>
            <KpiCard label={t("Занятость на фабриках", "Factory employment")} value={fmt(s.fabric_employee)} color={BLUE} />
            <KpiCard label={L.unemp} value={pct(unemp)} sub={unemp > 20 ? t("⚠ высокая", "⚠ high") : t("норма", "normal")} color={unemp > 20 ? RED : GREEN} />
            <KpiCard label={t("Средняя рентабельность", "Average profitability")} value={pct(rent)} sub={rent > 20 ? t("здоровая", "healthy") : t("⚠ низкая", "⚠ low")} color={rent > 20 ? GREEN : RED} />
            <KpiCard label={L.subs} value={pct(subs)} sub={subs > 20 ? t("⚠ зависимость от гос. средств", "⚠ reliant on state money") : t("норма", "normal")} color={subs > 20 ? RED : GREEN} />
          </div>
          <div style={grid("1fr 1fr")}>
            <Box title={t("Занятость по секторам", "Employment by sector")}>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={employment} layout="vertical">
                  <CartesianGrid stroke={BORDER2} strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickFormatter={fmt} tick={{ fill: DIM, fontSize: 10 }} stroke={BORDER2} />
                  <YAxis type="category" dataKey="name" tick={{ fill: TEXT, fontSize: 11 }} stroke={BORDER2} width={65} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name={t("Занято", "Employed")} fill={GOLD2} label={{ position: "right", formatter: fmt, fill: DIM, fontSize: 10 }} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
            <Box title={t("Показатели", "Indicators")}>
              <ProgressRow label={L.unemp} value={unemp} color={unemp > 20 ? RED : BLUE} />
              <ProgressRow label={t("Безработица на добыче", "RGO unemployment")} value={Number(s.rgo_employement)} color={Number(s.rgo_employement) > 30 ? RED : GREEN} />
              <ProgressRow label={L.subs} value={subs} color={subs > 20 ? RED : BLUE} />
              <StatRow label={L.divers} value={fix(s.diversification, 3)} />
              <StatRow label={t("Общая занятость", "Total employment")} value={fmt(s.all_employemenent)} />
              <StatRow label={t("Свободных мест", "Vacancies")} value={fmt(s.all_free_work_places)} />
              <StatRow label={L.salary} value={salary} />
              <StatRow label={L.capital} value={money(s.capitalist_salary)} />
              <StatRow label={L.supply} value={money(s.supply)} />
              <StatRow label={L.use} value={money(s.consuption)} />
            </Box>
          </div>
        </div>}

        {tab === "finance" && <>
          <div style={grid("repeat(4, 1fr)", 8)}>
            <KpiCard label={L.treasury} value={money(s.country_savings)} />
            <KpiCard label={L.bank} value={money(s.bank_savings)} color={BLUE} />
            <KpiCard label={L.mass} value={money(s.money_mass)} color={GREEN} />
            <KpiCard label={L.gold} value={money(s.gold_income)} color={ORANGE} />
          </div>
          <div style={grid("1fr 1fr")}>
            <Box title={t("Структура денежной массы", "Money supply structure")}>
              <Bars size={50} data={[
                { name: L.treasury, value: Number(s.country_savings) },
                { name: L.bank, value: Number(s.bank_savings) },
                { name: L.pop, value: Number(s.population_savings) },
                { name: t("Всего", "Total"), value: Number(s.money_mass) },
              ]} />
            </Box>
            <Box title={t("Финансовые показатели", "Financial indicators")}>
              <StatRow label={L.treasury} value={money(s.country_savings)} color={GOLD} />
              <StatRow label={t("Запасы банка", "Bank reserves")} value={money(s.bank_savings)} color={BLUE} />
              <StatRow label={t("Запасы населения", "Population savings")} value={money(s.population_savings)} color={BLUE} />
              <StatRow label={t("Общая денежная масса", "Total money supply")} value={money(s.money_mass)} color={GREEN} />
              <StatRow label={L.gold} value={money(s.gold_income)} color={ORANGE} />
              <StatRow label={L.velocity} value={velocity} />
              <div style={{ marginTop: 12 }}>
                <ProgressRow label={t("Доля казны", "Treasury share")} value={Number(s.country_savings)} max={mass} color={GOLD} />
                <ProgressRow label={t("Доля гос. банка", "State bank share")} value={Number(s.bank_savings)} max={mass} color={BLUE} />
                <ProgressRow label={t("Доля накоплений населения", "Population savings share")} value={Number(s.population_savings)} max={mass} color={GREEN} />
              </div>
            </Box>
          </div>
        </>}

        {tab === "military" && <>
          <div style={grid("repeat(4, 1fr)", 8)}>
            <KpiCard label={t("Инно. армии", "Army tech")} value={s.army_innov + " / 40"} color={ORANGE} />
            <KpiCard label={t("Инно. флота", "Naval tech")} value={s.naval_innov + " / 40"} color={BLUE} />
            <KpiCard label={L.army} value={money(s.military_budget)} color={RED} />
            <KpiCard label={L.navy} value={money(s.naval_budget)} color={BLUE} />
          </div>
          <div style={grid("1fr 1fr")}>
            <Box title={t("Технологический уровень", "Technology level")}>
              <ProgressRow label={t("Армейские технологии", "Army technology")} value={Number(s.army_innov)} max={40} color={ORANGE} text={`${s.army_innov} / 40`} />
              <ProgressRow label={t("Морские технологии", "Naval technology")} value={Number(s.naval_innov)} max={40} color={BLUE} text={`${s.naval_innov} / 40`} />
              <div style={{ marginTop: 20 }}>
                <StatRow label={L.army} value={money(s.military_budget)} color={ORANGE} />
                <StatRow label={L.navy} value={money(s.naval_budget)} color={BLUE} />
                <StatRow label={L.gold} value={money(s.gold_income)} color={GOLD} />
              </div>
            </Box>
            <Box title={t("Радар мощи", "Power radar")}><Power data={radar} height={210} /></Box>
          </div>
        </>}

        {tab === "social" && <>
          <div style={grid("repeat(4, 1fr)", 8)}>
            <KpiCard label={L.lit} value={pct(s.literacy)} color={GREEN} />
            <KpiCard label={L.gini} value={fix(s.gini, 3)} color={giniColor} />
            <KpiCard label={t("З/п рабочего", "Worker wage")} value={salary} color={BLUE} />
            <KpiCard label={L.capital} value={money(s.capitalist_salary)} />
          </div>
          <div style={grid("1fr 1fr")}>
            <Box title={t("Неравенство", "Inequality")}>
              <div style={{ marginBottom: 18 }}>
                <div style={{ ...between, marginBottom: 5 }}>
                  <span style={{ color: DIM, fontSize: 11, fontStyle: "italic" }}>{L.gini}</span>
                  <span style={{ color: giniColor, fontSize: 13 }}>{fix(s.gini, 3)}</span>
                </div>
                <div style={{ ...track, height: 8 }}>
                  <div style={{ width: `${gini * 100}%`, height: "100%", background: `linear-gradient(90deg, ${GREEN}, ${ORANGE}, ${RED})` }} />
                </div>
                <div style={{ ...between, marginTop: 3, color: BORDER, fontSize: 10, fontStyle: "italic" }}>
                  <span>{t("равенство", "equality")}</span><span>{t("неравенство", "inequality")}</span>
                </div>
              </div>
              <ProgressRow label={L.lit} value={Number(s.literacy)} color={GREEN} />
              <ProgressRow label={L.share} value={ind * 100} color={BLUE} />
              <ProgressRow label={L.unemp} value={unemp} color={unemp > 20 ? RED : ORANGE} />
            </Box>
            <Box title={t("Социальные показатели", "Social indicators")}>
              <StatRow label={L.lit} value={pct(s.literacy)} color={GREEN} />
              <StatRow label={L.gini} value={fix(s.gini, 3)} color={giniColor} />
              <StatRow label={t("З/п рабочего", "Worker wage")} value={salary} />
              <StatRow label={L.capital} value={money(s.capitalist_salary)} color={GOLD} />
              <StatRow label={L.pop} value={fmt(s.population)} />
              <StatRow label={L.popReg} value={fmt(s.population_per_reg)} />
              <StatRow label={L.gdpReg} value={money(s.gdp_per_reg)} />
              <StatRow label={L.perCap} value={perCap} />
              <StatRow label={L.velocity} value={velocity} />
            </Box>
          </div>
        </>}
      </div>
    </div>
  )
}