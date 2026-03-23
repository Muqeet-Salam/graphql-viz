export function computeDensity(data, mediaType = "MANGA") {
  const typeSpecificField = mediaType === "ANIME" ? "episodes" : "chapters";
  const fields = [
    "title",
    "format",
    typeSpecificField,
    "progress",
    "score",
    "userScore100",
    "averageScore",
    "status",
    "image",
  ];
  const total = data.length;

  if (total === 0) {
    return fields.map((field) => ({ field, density: 0 }));
  }

  return fields.map((field) => {
    const filled = data.filter((item) => {
      const value = item[field];
      return value !== null && value !== undefined && value !== "-" && value !== 0;
    }).length;

    return {
      field,
      density: Math.round((filled / total) * 100)
    };
  });
}

function normalizeScoreTo100(score) {
  if (score === null || score === undefined || Number.isNaN(score)) return 0;
  if (score <= 0) return 0;
  if (score <= 10) return Math.round(score * 10);
  return Math.max(0, Math.min(100, Math.round(score)));
}

async function fetchUserMedia(username, mediaType) {
  const query = `
    query ($name: String, $type: MediaType) {
      MediaListCollection(userName: $name, type: $type) {
        lists {
          name
          entries {
            score
            progress
            status
            media {
              id
              format
              meanScore
              title {
                romaji
                english
              }
              episodes
              chapters
              coverImage {
                large
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({ query, variables: { name: username, type: mediaType } })
  });

  const json = await res.json();

  if (!res.ok || json.errors) {
    const message = json.errors?.[0]?.message || "AniList request failed";
    throw new Error(message);
  }

  const lists = json.data?.MediaListCollection?.lists || [];

  // Flatten media data for the visual layer.
  const flattened = lists.flatMap((list) =>
    list.entries.map((entry) => ({
      title: entry.media.title.english || entry.media.title.romaji,
      format: entry.media.format,
      episodes: entry.media.episodes ?? "-",
      chapters: entry.media.chapters ?? "-",
      progress: entry.progress ?? 0,
      score: entry.score ?? 0,
      userScore100: normalizeScoreTo100(entry.score ?? 0),
      averageScore: entry.media.meanScore ?? 0,
      status: entry.status,
      image: entry.media.coverImage.large,
    }))
  );

  return flattened;
}

export async function fetchUserManga(username) {
  return fetchUserMedia(username, "MANGA");
}

export async function fetchUserAnime(username) {
  return fetchUserMedia(username, "ANIME");
}
