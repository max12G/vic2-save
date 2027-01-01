
import { CountryStats } from "../types"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from "recharts"

interface Props {
  data: Record<string, CountryStats>
  language?: "ru" | "en"
}

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M"
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K"
  return n.toFixed(0)
}

const BLUE = "var(--blue)"
const GREEN = "var(--green)"
const RED = "var(--red)"
const GOLD = "var(--gold)"
const ORANGE = "var(--orange)"
const TEXT = "var(--text)"
const TEXTDIM = "var(--text-dim)"
const BG = "var(--bg)"

const COLORS = [BLUE, GREEN, ORANGE, RED, GOLD]

export function CompareView({ data, language = "ru" }: Props) {
  const en = language === "en"
  const t = (ru: string, english: string) => en ? english : ru

  const tags = Object.keys(data)

  const byGdp = [...tags].sort(
    (a, b) => Number(data[b].gdp) - Number(data[a].gdp)
  )

  const byPop = [...tags].sort(
    (a, b) => Number(data[b].population) - Number(data[a].population)
  )

  const byGdpPc = [...tags].sort(
    (a, b) => Number(data[b].gdp_per_cap) - Number(data[a].gdp_per_cap)
  )

  const byMilitary = [...tags].sort(
    (a, b) =>
      Number(data[b].naval_budget) + Number(data[b].military_budget) -
      Number(data[a].naval_budget) - Number(data[a].military_budget)
  )

  const rankings = [
    {
      title: t("ВВП (£)", "GDP (£)"),
      sorted: byGdp,
      getNum: (tag: string) => Number(data[tag].gdp),
      getValue: (tag: string) => fmt(Number(data[tag].gdp)) + " £",
    },
    {
      title: t("Население", "Population"),
      sorted: byPop,
      getNum: (tag: string) => Number(data[tag].population),
      getValue: (tag: string) => fmt(Number(data[tag].population)),
    },
    {
      title: t("ВВП на душу населения (£)", "GDP per capita (£)"),
      sorted: byGdpPc,
      getNum: (tag: string) => Number(data[tag].gdp_per_cap),
      getValue: (tag: string) =>
        Number(data[tag].gdp_per_cap).toFixed(3) + " £",
    },
    {
      title: t("Военный бюджет (£)", "Military Budget (£)"),
      sorted: byMilitary,
      getNum: (tag: string) =>
        Number(data[tag].naval_budget) + Number(data[tag].military_budget),
      getValue: (tag: string) =>
        fmt(Number(data[tag].naval_budget) + Number(data[tag].military_budget)) + " £",
    },
  ]

  const getMax = (key: keyof CountryStats) =>
    Math.max(...tags.map(tag => Number(data[tag][key]) || 0)) || 1

  const radarData = [
    {
      metric: t("ВВП на душу населения", "GDP per capita"),
      key: "gdp_per_cap" as keyof CountryStats,
    },
    {
      metric: t("Грамотность", "Literacy"),
      key: "literacy" as keyof CountryStats,
    },
    {
      metric: t("Промышленность", "Industry"),
      key: "industrial_level" as keyof CountryStats,
    },
    {
      metric: t("Армия", "Army"),
      key: "army_innov" as keyof CountryStats,
    },
    {
      metric: t("Флот", "Navy"),
      key: "naval_innov" as keyof CountryStats,
    },
    {
      metric: t("ВВП", "GDP"),
      key: "gdp" as keyof CountryStats,
    },
  ].map(({ metric, key }) => {
    const max = getMax(key)
    const row: Record<string, string | number> = { metric }

    tags.forEach(tag => {
      row[tag] = Math.round((Number(data[tag][key]) / max) * 100)
    })

    return row
  })

  const tableRows: {
    label: string
    key: keyof CountryStats
    format?: (v: number) => string
  }[] = [
    {
      label: t("ВВП (£)", "GDP (£)"),
      key: "gdp",
      format: fmt,
    },
    {
      label: t("ВВП на душу населения", "GDP per capita"),
      key: "gdp_per_cap",
      format: v => v.toFixed(3),
    },
    {
      label: t("Население", "Population"),
      key: "population",
      format: fmt,
    },
    {
      label: t("Грамотность %", "Literacy %"),
      key: "literacy",
      format: v => v.toFixed(1) + "%",
    },
    {
      label: t("Промышленная мощь %", "Industrial Capacity %"),
      key: "industrial_level",
      format: v => (v * 100).toFixed(1) + "%",
    },
    {
      label: t("Коэффициент Джини", "Gini Coefficient"),
      key: "gini",
      format: v => v.toFixed(3),
    },
    {
      label: t("Безработица на фабриках %", "Factory Unemployment %"),
      key: "fabric_unemployement",
      format: v => v.toFixed(1) + "%",
    },
    {
      label: t("Армейские технологии", "Army Technologies"),
      key: "army_innov",
      format: v => v + " / 40",
    },
    {
      label: t("Морские технологии", "Naval Technologies"),
      key: "naval_innov",
      format: v => v + " / 40",
    },
    {
      label: t("Сухопутный военный бюджет (£)", "Land Military Budget (£)"),
      key: "military_budget",
      format: fmt,
    },
    {
      label: t("Морской военный бюджет (£)", "Naval Military Budget (£)"),
      key: "naval_budget",
      format: fmt,
    },
  ]

  const tooltipStyle = {
    background: BG,
    border: "1px solid var(--border)",
    borderRadius: 6,
    color: TEXT,
  }

  const econData = [
    {
      metric: t("ВВП", "GDP"),
      ...Object.fromEntries(
        tags.map(tag => [tag, Number(data[tag].gdp)])
      ),
    },
  ]

  return (
    <div className="compare-view">
      <h2 className="compare-title">{tags.join(" · ")}</h2>

      <div className="charts-grid">
        {rankings.map(({ title, sorted, getNum, getValue }) => {
          const maxVal = getNum(sorted[0]) || 1

          return (
            <div key={title} className="chart-card">
              <div className="chart-title">{title}</div>

              {sorted.map((tag, i) => {
                const val = getNum(tag) || 0
                const pct = Math.round((val / maxVal) * 100)

                return (
                  <div key={tag} style={{ marginBottom: 10 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ color: TEXT, fontSize: 11, width: 16 }}>
                          #{i + 1}
                        </span>
                        <span
                          style={{
                            color: COLORS[tags.indexOf(tag)],
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {tag}
                        </span>
                      </div>

                      <span style={{ color: TEXT, fontSize: 12 }}>
                        {getValue(tag)}
                      </span>
                    </div>

                    <div
                      style={{
                        height: 5,
                        background: BG,
                        borderRadius: 3,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: COLORS[tags.indexOf(tag)],
                          borderRadius: 3,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="charts-grid">
        <div className="chart-card full-width">
          <div className="chart-title">
            {t("Общее сравнение (нормализовано)", "Overall Comparison (Normalized)")}
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#2a2d3a" />
              <PolarAngleAxis
                dataKey="metric"
                tick={{ fill: TEXTDIM, fontSize: 11 }}
              />

              {tags.map((tag, i) => (
                <Radar
                  key={tag}
                  name={tag}
                  dataKey={tag}
                  stroke={COLORS[i]}
                  fill={COLORS[i]}
                  fillOpacity={0.15}
                />
              ))}

              <Legend wrapperStyle={{ color: TEXT, fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">{t("ВВП (£)", "GDP (£)")}</div>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={econData}>
              <XAxis
                dataKey="metric"
                tick={{ fill: TEXT, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={fmt}
                tick={{ fill: TEXTDIM, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={45}
              />
              <Tooltip
                formatter={(v: any) => fmt(Number(v)) + " £"}
                contentStyle={tooltipStyle}
              />
              <Legend wrapperStyle={{ color: TEXT, fontSize: 12 }} />

              {tags.map((tag, i) => (
                <Bar
                  key={tag}
                  dataKey={tag}
                  fill={COLORS[i]}
                  radius={[3, 3, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-title">
            {t("Сводная таблица", "Summary Table")}
          </div>

          <table className="compare-table">
            <thead>
              <tr>
                <th>{t("Показатель", "Metric")}</th>
                {tags.map(tag => (
                  <th
                    key={tag}
                    style={{ color: COLORS[tags.indexOf(tag)] }}
                  >
                    {tag}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {tableRows.map(({ label, key, format }) => (
                <tr key={key}>
                  <td>{label}</td>

                  {tags.map(tag => (
                    <td key={tag}>
                      {format
                        ? format(Number(data[tag][key]))
                        : fmt(Number(data[tag][key]))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
