import { saveAs } from "file-saver";

export default function DownloadCSV({ data }) {
  const download = () => {
    const header = "Title,Format,Episodes,Progress,Score,UserScore100,CommunityAverageScore,Status,CoverImage\n";

    const rows = data
    .map((a) =>
        [
        `"${a.title}"`,
        a.format,   // <-- new
        a.episodes,
        a.progress,
        a.score,
        a.userScore100,
        a.averageScore,
        a.status,
        a.image
        ].join(",")
    )
    .join("\n");


    const csv = header + rows;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    saveAs(blob, "anime_list.csv");
  };

  if (!data || data.length === 0) return null;

  return <button onClick={download}>Download CSV</button>;
}
