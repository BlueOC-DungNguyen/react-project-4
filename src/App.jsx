import { useEffect, useMemo, useState } from "react";

const API_URL = "https://jsonplaceholder.typicode.com/posts";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userFilter, setUserFilter] = useState("all");

  useEffect(() => {
    let isMounted = true;
    const fetchPosts = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const data = await response.json();
        if (isMounted) {
          setPosts(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPosts();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredPosts = useMemo(() => {
    if (userFilter === "all") return posts;
    const userId = Number(userFilter);
    return posts.filter((post) => post.userId === userId);
  }, [posts, userFilter]);

  const uniqueUserIds = useMemo(() => {
    const ids = new Set(posts.map((post) => post.userId));
    return Array.from(ids).sort((a, b) => a - b);
  }, [posts]);

  return (
    <main className="page">
      <header className="header">
        <div className="controls">
          <label className="control">
            <span>Filter by userId:</span>
            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
            >
              <option value="all">All</option>
              {uniqueUserIds.map((id) => (
                <option key={id} value={id}>
                  User {id}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <section className="status">
        {loading && <p>Loading...</p>}
        {error && (
          <div className="error">
            <p>Error: {error}</p>
            <p>Reload page to fetch again.</p>
          </div>
        )}
        {!loading && !error && (
          <p>
            Show {filteredPosts.length} pages
            {userFilter !== "all" ? ` của user ${userFilter}` : ""}.
          </p>
        )}
      </section>

      {!loading && !error && (
        <ul className="post-list">
          {filteredPosts.map((post) => (
            <li key={post.id} className="post">
              <div className="post-meta">
                <span className="pill">User {post.userId}</span>
                <span className="pill pill-light">#{post.id}</span>
              </div>
              <h2>{post.title}</h2>
              <p>{post.body}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
