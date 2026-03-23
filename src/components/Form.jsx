import { useState } from "react";

export default function Form({ onSubmit }) {
  const [username, setUsername] = useState("NaWB");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(username);
  };

  return (
    <form onSubmit={handleSubmit} className="user-form">
      <input
        placeholder="Enter AniList username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <button type="submit">Fetch</button>
    </form>
  );
}
