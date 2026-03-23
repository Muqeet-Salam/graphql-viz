import { useMemo } from "react";

const SCORE_BINS = [
  { label: "0-19", min: 0, max: 19 },
  { label: "20-39", min: 20, max: 39 },
  { label: "40-59", min: 40, max: 59 },
  { label: "60-79", min: 60, max: 79 },
  { label: "80-100", min: 80, max: 100 },
];

function getBinIndex(score) {
  const safe = Math.max(0, Math.min(100, Math.round(score)));
  return Math.min(Math.floor(safe / 20), SCORE_BINS.length - 1);
}

export default function ScoreInsights({ data }) {
  const insights = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        summary: null,
        topDiffRows: [],
        distribution: [],
        matrix: Array.from({ length: SCORE_BINS.length }, () =>
          Array.from({ length: SCORE_BINS.length }, () => 0)
        ),
        matrixMax: 0,
      };
    }

    const comparable = data.filter(
      (item) => item.userScore100 > 0 && item.averageScore > 0
    );

    const summary =
      comparable.length === 0
        ? null
        : comparable.reduce(
            (acc, item) => {
              acc.userTotal += item.userScore100;
              acc.averageTotal += item.averageScore;
              acc.deltaTotal += item.userScore100 - item.averageScore;
              return acc;
            },
            {
              count: comparable.length,
              userTotal: 0,
              averageTotal: 0,
              deltaTotal: 0,
            }
          );

    const topDiffRows = [...comparable]
      .sort(
        (a, b) =>
          Math.abs(b.userScore100 - b.averageScore) -
          Math.abs(a.userScore100 - a.averageScore)
      )
      .slice(0, 10);

    const distribution = SCORE_BINS.map((bin) => {
      const userCount = data.filter(
        (item) => item.userScore100 >= bin.min && item.userScore100 <= bin.max
      ).length;

      const averageCount = data.filter(
        (item) => item.averageScore >= bin.min && item.averageScore <= bin.max
      ).length;

      return {
        label: bin.label,
        userCount,
        averageCount,
      };
    });

    const matrix = Array.from({ length: SCORE_BINS.length }, () =>
      Array.from({ length: SCORE_BINS.length }, () => 0)
    );

    comparable.forEach((item) => {
      const userIndex = getBinIndex(item.userScore100);
      const averageIndex = getBinIndex(item.averageScore);
      matrix[userIndex][averageIndex] += 1;
    });

    const matrixMax = matrix.flat().reduce((max, value) => Math.max(max, value), 0);

    return {
      summary,
      topDiffRows,
      distribution,
      matrix,
      matrixMax,
    };
  }, [data]);

  if (!data || data.length === 0) return null;

  return (
    <section className="insights-section">
      <h2>Score Insights</h2>

      {insights.summary ? (
        <div className="summary-grid">
          <div className="metric-card">
            <p className="metric-label">Avg User Score</p>
            <p className="metric-value">
              {(insights.summary.userTotal / insights.summary.count).toFixed(1)}
            </p>
          </div>
          <div className="metric-card">
            <p className="metric-label">Avg Community Score</p>
            <p className="metric-value">
              {(insights.summary.averageTotal / insights.summary.count).toFixed(1)}
            </p>
          </div>
          <div className="metric-card">
            <p className="metric-label">Mean Delta</p>
            <p className="metric-value">
              {(insights.summary.deltaTotal / insights.summary.count).toFixed(1)}
            </p>
          </div>
        </div>
      ) : (
        <p className="muted-note">
          No comparable scores yet. AniList hides some community averages or your list has unrated entries.
        </p>
      )}

      <div className="chart-card">
        <h3>Top User vs Community Gaps</h3>
        <div className="bar-compare-list">
          {insights.topDiffRows.map((item) => (
            <div className="compare-row" key={`${item.title}-${item.image}`}>
              <div className="compare-title">{item.title}</div>
              <div className="bar-pair">
                <div className="bar-track">
                  <span
                    className="bar-fill user-bar"
                    style={{ width: `${item.userScore100}%` }}
                  />
                </div>
                <div className="bar-track">
                  <span
                    className="bar-fill average-bar"
                    style={{ width: `${item.averageScore}%` }}
                  />
                </div>
              </div>
              <div className="compare-score">
                <span>{item.userScore100}</span>
                <span>{item.averageScore}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="legend">
          <span className="legend-user">User</span>
          <span className="legend-average">Community</span>
        </p>
      </div>

      <div className="chart-grid">
        <article className="chart-card">
          <h3>Score Distribution Bars</h3>
          {insights.distribution.map((row) => (
            <div key={row.label} className="dist-row">
              <div className="dist-label">{row.label}</div>
              <div className="dist-bars">
                <div
                  className="dist-bar user-bar"
                  style={{
                    width: `${(row.userCount / Math.max(data.length, 1)) * 100}%`,
                  }}
                />
                <div
                  className="dist-bar average-bar"
                  style={{
                    width: `${(row.averageCount / Math.max(data.length, 1)) * 100}%`,
                  }}
                />
              </div>
              <div className="dist-values">
                <span>{row.userCount}</span>
                <span>{row.averageCount}</span>
              </div>
            </div>
          ))}
        </article>

        <article className="chart-card">
          <h3>Heatmap: User Score vs Community</h3>
          <p className="axis-title">Rows = your score bins, columns = community bins</p>
          <div className="heatmap-grid">
            {insights.matrix.map((row, rowIndex) =>
              row.map((value, colIndex) => {
                const intensity =
                  insights.matrixMax === 0 ? 0 : Math.max(0.12, value / insights.matrixMax);
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className="heatmap-cell"
                    style={{ background: `rgba(22, 163, 74, ${intensity})` }}
                    title={`User ${SCORE_BINS[rowIndex].label} / Community ${SCORE_BINS[colIndex].label}: ${value}`}
                  >
                    {value}
                  </div>
                );
              })
            )}
          </div>
          <div className="heatmap-labels">
            {SCORE_BINS.map((bin) => (
              <span key={bin.label}>{bin.label}</span>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
