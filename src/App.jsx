import { useCallback, useEffect, useState } from "react";
import "./App.css";
import Form from "./components/Form";
import AnimeTable from "./components/AnimeTable";
import MangaTable from "./components/MangaTable";
import DownloadCSV from "./components/DownloadCSV";
import DownloadMangaCSV from "./components/DownloadMangaCSV";
import ScoreInsights from "./components/ScoreInsights";

import { computeDensity, fetchUserAnime, fetchUserManga } from "./api/anilist";

function Heatmap({ densityData }) {
  if (!densityData || densityData.length === 0) return null;

  return (
    <div style={{ maxWidth: "500px", margin: "40px auto" }}>
      <h2 style={{ textAlign: "center" }}>Data Density Heatmap</h2>

      {densityData.map((item) => (
        <div key={item.field} style={{ marginBottom: "10px" }}>
          <div style={{ marginBottom: "4px" }}>
            {item.field} ({item.density}%)
          </div>

          <div
            style={{
              height: "20px",
              width: "100%",
              background: "#eee",
              borderRadius: "5px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${item.density}%`,
                background: `rgba(0, 128, 255, ${item.density / 100})`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("MANGA");
  const [animeList, setAnimeList] = useState([]);
  const [mangaList, setMangaList] = useState([]);
  const [density, setDensity] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUser, setLastUser] = useState("");

  const handleFetch = useCallback(async (username) => {
    if (!username || username.trim().length === 0) {
      setError("Enter an AniList username first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const cleanedUser = username.trim();
      const data =
        activeTab === "ANIME"
          ? await fetchUserAnime(cleanedUser)
          : await fetchUserManga(cleanedUser);

      setLastUser(cleanedUser);
      if (activeTab === "ANIME") {
        setAnimeList(data);
      } else {
        setMangaList(data);
      }
      setDensity(computeDensity(data, activeTab));
    } catch (fetchError) {
      setError(fetchError.message || "Could not fetch this AniList profile.");
      if (activeTab === "ANIME") {
        setAnimeList([]);
      } else {
        setMangaList([]);
      }
      setDensity([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    const hasData = activeTab === "ANIME" ? animeList.length > 0 : mangaList.length > 0;

    if (hasData || loading) {
      return;
    }

    const timer = setTimeout(() => {
      handleFetch("NaWB");
    }, 0);

    return () => clearTimeout(timer);
  }, [activeTab, animeList.length, handleFetch, loading, mangaList.length]);

  const activeData = activeTab === "ANIME" ? animeList : mangaList;

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError("");
    setDensity(computeDensity(tab === "ANIME" ? animeList : mangaList, tab));
  };

  return (
    <div className="dashboard-shell">
      <header className="hero">
        <h1>AniList Score Lens</h1>
        <p>
          Compare your anime and manga ratings with community averages using score bars,
          distribution bands, and a score-to-score heatmap.
        </p>
      </header>

      <section className="controls-panel">
        <div className="tab-row" role="tablist" aria-label="Media type">
          <button
            type="button"
            className={`tab-btn ${activeTab === "MANGA" ? "active" : ""}`}
            onClick={() => switchTab("MANGA")}
          >
            Manga
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "ANIME" ? "active" : ""}`}
            onClick={() => switchTab("ANIME")}
          >
            Anime
          </button>
        </div>

        <h2>{activeTab === "ANIME" ? "Anime" : "Manga"}</h2>
        <Form onSubmit={handleFetch} />
        {loading ? <p className="muted-note">Fetching list...</p> : null}
        {error ? <p className="error-note">{error}</p> : null}
        {lastUser ? (
          <p className="muted-note">
            Loaded profile: {lastUser} ({activeTab.toLowerCase()})
          </p>
        ) : null}
        {activeTab === "ANIME" ? (
          <DownloadCSV data={activeData} />
        ) : (
          <DownloadMangaCSV data={activeData} />
        )}
      </section>

      <ScoreInsights data={activeData} />
      <Heatmap densityData={density} />
      {activeTab === "ANIME" ? (
        <AnimeTable data={activeData} />
      ) : (
        <MangaTable data={activeData} />
      )}
    </div>
  );
}

export default App;
