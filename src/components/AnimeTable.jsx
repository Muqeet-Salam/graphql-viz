export default function AnimeTable({ data }) {
    if (!data || data.length === 0) return null;
  
    return (
      <div className="table-wrap">
      <table>
        <thead>
            <tr>
                <th>Cover</th>
                <th>Title</th>
                <th>Format</th>
                <th>Episodes</th>
                <th>Progress</th>
                <th>User Score</th>
                <th>User Score (100)</th>
                <th>Community Avg</th>
                <th>Status</th>
            </tr>
            </thead>

            <tbody>
            {data.map((item, idx) => (
                <tr key={idx}>
                <td>
                    <img src={item.image} width="60" style={{ borderRadius: "6px" }} />
                </td>

                <td>{item.title}</td>
                <td>{item.format}</td>     {/* ⬅️ NEW */}
                <td>{item.episodes}</td>
                <td>{item.progress}</td>
                <td>{item.score}</td>
                <td>{item.userScore100}</td>
                <td>{item.averageScore}</td>
                <td>{item.status}</td>
                </tr>
            ))}
            </tbody>
      </table>
      </div>
    );
  }
  