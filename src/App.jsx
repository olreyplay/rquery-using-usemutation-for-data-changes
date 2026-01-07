import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

function fetchPosts() {
  return fetch("https://jsonplaceholder.typicode.com/posts?_limit=5").then(
    (res) => {
      if (!res.ok) {
        throw new Error("Failed to fetch posts");
      }
      return res.json();
    }
  );
}

function createPost(newPost) {
  return fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newPost),
  }).then((res) => {
    if (!res.ok) {
      throw new Error("Failed to create post");
    }
    return res.json();
  });
}

export default function App() {
  const queryClient = useQueryClient();

  const {
    data: posts,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  });

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      // Refetch posts after successful creation
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  function handleAddPost() {
    mutation.mutate({
      title: "New Post",
      body: "This post was created using React Query",
    });
  }

  if (isLoading) {
    return <p>Loading posts...</p>;
  }

  if (isError) {
    return <p>Error: {error.message}</p>;
  }

  return (
    <div>
      <h2>Posts</h2>

      <button onClick={handleAddPost} disabled={mutation.isLoading}>
        {mutation.isLoading ? "Adding..." : "Add Post"}
      </button>

      {mutation.isError && <p>Error creating post</p>}
      {mutation.isSuccess && <p>Post created successfully</p>}

      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </div>
  );
}
