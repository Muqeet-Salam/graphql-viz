import { saveAs } from "file-saver";

export default function DownloadMangaCSV({ data }) {
  const download = () => {
    const header = "Title,Format,Chapters,Progress,Score,UserScore100,CommunityAverageScore,Status,CoverImage\n";

    const rows = data
      .map(m => [
        `"${m.title}"`,
        m.format,
        m.chapters,
        m.progress,
        m.score,
        m.userScore100,
        m.averageScore,
        m.status,
        m.image
      ].join(","))
      .join("\n");

    const csv = header + rows;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    saveAs(blob, "manga_list.csv");
  };

  if (!data || data.length === 0) return null;

  return <button onClick={download}>Download Manga CSV</button>;
}
