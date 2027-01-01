import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from "recharts";

const GOLD = "var(--gold)";
const GOLD2 = "var(--gold-dim)";
const RED = "var(--red)";
const BLUE = "var(--blue)";
const PANEL = "var(--panel)";
const BORDER = "var(--border)";
const BORDER2 = "var(--border2)";
const TEXT = "var(--text)";
const TEXTDIM = "var(--text-dim)";
const BG = "var(--bg)";
const FONT_FAMILY = "var(--font-main)";
const FONT_STYLE = "var(--font-style)";

type Language = "ru" | "en";

interface Props {
  warData: (any | number)[] | null;
  selectedTag: string;
  loading: boolean;
  language: Language;
}

function fmt(n: any): string {
  const v = Number(n);
  if (isNaN(v)) return "—";
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(2) + "M";
  if (v >= 1_000) return (v / 1_000).toFixed(1) + "K";
  return v.toString();
}

function SideBadge({ isAtk, label }: { isAtk: boolean; label: string }) {
  return (
    <span style={{
      fontSize: 9, padding: "2px 6px", borderRadius: 2, marginLeft: 8,
      background: isAtk ? "rgba(255, 71, 71, 0.15)" : "rgba(71, 149, 255, 0.15)",
      color: isAtk ? RED : BLUE,
      border: `1px solid ${isAtk ? RED : BLUE}`,
      textTransform: "uppercase", fontWeight: "bold"
    }}>
      {label}
    </span>
  );
}

export function WarHistoryView({ warData, selectedTag, loading, language }: Props) {
  const t = (ru: string, en: string) => language === "ru" ? ru : en;

  const totalLosses = warData && typeof warData[warData.length - 1] === "number"
    ? (warData[warData.length - 1] as number)
    : 0;

  const wars = warData
    ? (warData.slice(0, -1) as any[]).filter(w => typeof w === "object")
    : [];

  const message = { color: TEXTDIM, fontStyle: FONT_STYLE, padding: 40, textAlign: "center" as const };

  if (loading) return <div style={message}>{t("Сводка формируется...", "Preparing the report...")}</div>;
  if (!selectedTag || !warData) return <div style={{ ...message, fontSize: 16 }}>{t("Выберите державу для детального анализа войн", "Select a country to analyze its wars")}</div>;

  const casualtiesLabel = t("Потери сторон:", "Combined losses:");
  const noLeader = t("Без лидера", "No leader");
  const panel = { background: PANEL, border: `1px solid ${BORDER}` };
  const th = { padding: "16px 0", borderBottom: `1px solid ${BORDER2}` };
  const big = { fontSize: 18, fontWeight: "bold", fontFamily: FONT_FAMILY };
  const caption = { fontSize: 9, color: TEXTDIM, letterSpacing: 0.5, textTransform: "uppercase" as const };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1200, margin: "0 auto", paddingBottom: 40 }}>
      <div style={{ background: "linear-gradient(180deg, #1a0505 0%, var(--panel) 100%)", border: `1px solid ${RED}`, padding: 24, textAlign: "center", boxShadow: "inset 0 0 30px rgba(255,0,0,0.05)" }}>
        <div style={{ color: RED, fontSize: 10, letterSpacing: 3, marginBottom: 8, textTransform: "uppercase" }}>
          {t("Суммарные людские потери в мировых конфликтах", "Total human losses in world conflicts")}
        </div>
        <div style={{ color: "#eee", fontSize: 42, fontFamily: FONT_FAMILY, fontWeight: "bold", textShadow: "0 0 10px rgba(255,0,0,0.3)" }}>
          {fmt(totalLosses)}
        </div>
        <div style={{ color: TEXTDIM, fontSize: 11, marginTop: 4, fontStyle: FONT_STYLE }}>
          "Bellum se ipsum alet"
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 16 }}>
        <div style={{ ...panel, padding: 20 }}>
          <div style={{ color: GOLD2, fontSize: 10, letterSpacing: 2, marginBottom: 20, textTransform: "uppercase" }}>
            {t("Масштабы крупнейших столкновений", "Scale of the largest wars")}
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={wars.slice(0, 6)}>
              <CartesianGrid stroke={BORDER2} vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="name" hide />
              <YAxis tick={{ fill: "#ccc", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={fmt} />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
                contentStyle={{ background: BG, border: `1px solid ${BORDER}`, fontSize: 12, color: "#fff" }}
                itemStyle={{ color: "#eee", fontWeight: "bold" }}
                labelStyle={{ color: GOLD, marginBottom: 4 }}
                formatter={(v: any) => [fmt(v), t("Потери", "Losses")]}
              />
              <Bar dataKey="total_losses" radius={[2, 2, 0, 0]}>
                {wars.slice(0, 6).map((_, i) => (
                  <Cell key={i} fill={i === 0 ? RED : "rgba(168, 58, 42, 0.6)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ ...panel, padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ color: TEXTDIM, fontSize: 9, letterSpacing: 1, marginBottom: 8 }}>{t("КРУПНЕЙШИЙ КОНФЛИКТ", "LARGEST CONFLICT")}</div>
            <div style={{ color: GOLD, fontSize: 20, fontFamily: FONT_FAMILY, lineHeight: 1.2 }}>{wars[0]?.name || "—"}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
            <div>
              <div style={{ color: TEXTDIM, fontSize: 10, marginBottom: 4 }}>{t("АГРЕССОРЫ", "ATTACKERS")}</div>
              <div style={{ color: RED, fontSize: 13, fontWeight: "bold", opacity: 0.9 }}>{wars[0]?.attackers.join(", ") || "—"}</div>
            </div>
            <div>
              <div style={{ color: TEXTDIM, fontSize: 10, marginBottom: 4 }}>{t("ОБОРОНЯЮЩИЕСЯ", "DEFENDERS")}</div>
              <div style={{ color: "#ff9547", fontSize: 13, fontWeight: "bold", opacity: 0.9 }}>{wars[0]?.defenders.join(", ") || "—"}</div>
            </div>
          </div>

          {wars[0]?.biggest_land_battle && (
            <div style={{ marginTop: 20, padding: 12, background: "rgba(255,255,255,0.02)", borderLeft: `2px solid ${RED}` }}>
              <div style={{ color: GOLD2, fontSize: 9, letterSpacing: 1 }}>{t("ГЕНЕРАЛЬНОЕ СРАЖЕНИЕ", "DECISIVE BATTLE")}</div>
              <div style={{ color: "#eee", fontSize: 14, marginTop: 2 }}>{wars[0].biggest_land_battle.name}</div>
              <div style={{ color: TEXTDIM, fontSize: 11, marginTop: 4 }}>
                {casualtiesLabel} <span style={{ color: RED }}>{fmt(wars[0].biggest_land_battle.attacker.losses + wars[0].biggest_land_battle.defender.losses)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ ...panel, padding: "8px 20px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", color: TEXT }}>
          <thead>
            <tr style={{ textAlign: "left", color: TEXTDIM, fontSize: 9, letterSpacing: 1.5 }}>
              <th style={th}>{t("ТЕАТР ВОЕННЫХ ДЕЙСТВИЙ", "THEATER OF WAR")}</th>
              <th style={{ ...th, textAlign: "center" }}>{t("ВАШ ВКЛАД", "YOUR LOSSES")}</th>
              <th style={{ ...th, textAlign: "right" }}>{t("ОБЩИЕ ПОТЕРИ", "TOTAL LOSSES")}</th>
            </tr>
          </thead>
          <tbody>
            {wars.map((war, idx) => {
              const myLosses = (war.casualites_atk[selectedTag] || 0) + (war.casualites_def[selectedTag] || 0);
              const isAtk = war.attackers.includes(selectedTag);
              const isParticipant = isAtk || war.defenders.includes(selectedTag);
              const land = war.biggest_land_battle;
              const sea = war.biggest_sea_battle;
              const totalShips = (war.fleet_casualites_atk || 0) + (war.fleet_casualites_def || 0);

              return (
                <tr key={idx} style={{ borderBottom: `1px solid ${BORDER2}` }}>
                  <td style={{ padding: "20px 0" }}>
                    <div style={{ display: "flex", marginBottom: 6 }}>
                      <div style={{ color: GOLD, fontSize: 16, fontFamily: FONT_FAMILY, fontWeight: 500 }}>{war.name}</div>
                      {isParticipant && <SideBadge isAtk={isAtk} label={isAtk ? t("Агрессор", "Attacker") : t("Оборона", "Defender")} />}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 8 }}>
                      {land && (
                        <div style={{ fontSize: 15, color: TEXTDIM, background: "rgba(255,255,255,0.03)", padding: "4px 8px", borderRadius: 2 }}>
                          <span style={{ marginRight: 6 }}>⚔️</span>
                          <span style={{ color: "#ccc" }}>{land.name}</span>
                          <div style={{ marginLeft: 18, fontSize: 13, opacity: 0.7 }}>
                            {land.attacker.leader || noLeader} vs {land.defender.leader || noLeader}
                          </div>
                          <div style={{ fontSize: 12, marginTop: 4 }}>
                            {casualtiesLabel} <span style={{ color: RED }}>{fmt(land.attacker.losses + land.defender.losses)}</span>
                          </div>
                        </div>
                      )}
                      {sea && (
                        <div style={{ fontSize: 15, color: BLUE, background: "rgba(71, 149, 255, 0.05)", padding: "4px 8px", borderRadius: 2 }}>
                          <span style={{ marginRight: 6 }}>⚓</span>
                          <span>{sea.name}</span>
                          <div style={{ marginLeft: 18, fontSize: 13, opacity: 0.8 }}>
                            {t("Результат:", "Result:")} {sea.result ? t("Победа атаки", "Attacker victory") : t("Победа защиты", "Defender victory")}
                          </div>
                          <div style={{ fontSize: 12, marginTop: 4 }}>
                            {casualtiesLabel} {fmt(sea.attacker.losses + sea.defender.losses)}
                          </div>
                        </div>
                      )}
                    </div>
                    <div style={{ color: TEXTDIM, fontSize: 14, marginTop: 8, opacity: 0.6 }}>{t("Период:", "Period:")} {war.start_date} — {war.end_date}</div>
                  </td>

                  <td style={{ padding: "20px 0" }}>
                    <div style={{ ...big, color: myLosses > 0 ? RED : TEXTDIM, textAlign: "center" }}>
                      {myLosses > 0 ? fmt(myLosses) : "—"}
                    </div>
                  </td>

                  <td style={{ padding: "20px 0", textAlign: "right" }}>
                    <div style={{ marginBottom: totalShips > 0 ? 12 : 0 }}>
                      <div style={{ ...big, color: "#eee" }}>{fmt(war.total_losses)}</div>
                      <div style={caption}>{t("Суммарные жертвы", "Total casualties")}</div>
                    </div>
                    {totalShips > 0 && (
                      <div>
                        <div style={{ ...big, color: BLUE }}>{totalShips}</div>
                        <div style={caption}>{t("Потоплено кораблей", "Ships sunk")}</div>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}