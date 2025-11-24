import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { createPost, getAllPost } from "../services/post"
import { Loader2, ImagePlus } from "lucide-react"

type TagsProp = { tags?: string | string[] | null }

function TagChips({ tags }: TagsProp) {
  if (!tags) return null

  let arr: string[] = []
  if (Array.isArray(tags)) arr = tags
  else if (typeof tags === "string") arr = tags.split(",")

  const normalized = Array.from(
    new Set(
      arr
        .map((t) => t?.trim())
        .filter((t): t is string => typeof t === "string" && t.length > 0)
    )
  )

  if (normalized.length === 0) return null

  return (
    <>
      {normalized.map((tag, i) => (
        <span
          key={i}
          className="bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-sm"
        >
          #{tag}
        </span>
      ))}
    </>
  )
}

export default function Post() {
  const [post, setPost] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [totalPage, setTotalPage] = useState(1)

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [tags, setTags] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [loading, setLoading] = useState(false)

  const fetchData = async (pageNumber = 1) => {
    try {
      setLoading(true)
      const data = await getAllPost(pageNumber, 2)
      setPost(data?.data)
      setTotalPage(data?.totalPages)
      setPage(pageNumber)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("title", title)
      formData.append("content", content)
      formData.append("tags", tags)
      if (image) formData.append("image", image)

      await createPost(formData)
      setTitle("")
      setContent("")
      setTags("")
      setImage(null)
      setPreview("")
      await fetchData(1)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-white to-sky-200 p-6">
      {/* Post Form */}
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-8 mb-10">
        <h2 className="text-3xl font-semibold text-center mb-6 text-sky-800">
          Create New Post
        </h2>
        <form onSubmit={handleSavePost} className="space-y-5">
          <input
            type="text"
            placeholder="Post Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-400 outline-none"
            required
          />
          <textarea
            placeholder="Write your content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl h-28 focus:ring-2 focus:ring-sky-400 outline-none resize-none"
            required
          />
          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-400 outline-none"
          />

          {/* Image upload */}
          <div className="flex flex-col items-center">
            <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-sky-300 rounded-xl cursor-pointer hover:bg-sky-50 transition p-6">
              <ImagePlus className="text-sky-500 mb-2" size={30} />
              <span className="text-sky-600 font-medium">
                {image ? image.name : "Upload Image"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {preview && (
              <img
                src={preview}
                alt="preview"
                className="w-full h-56 object-cover mt-4 rounded-xl shadow-md"
              />
            )}
          </div>

          {/* Submit button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-sky-600 to-blue-600 text-white px-8 py-3 rounded-xl shadow-md hover:shadow-lg hover:scale-105 transition-all disabled:opacity-60 flex items-center gap-2"
            >
              {loading && <Loader2 className="animate-spin" size={20} />}
              {loading ? "Saving..." : "Save Post"}
            </button>
          </div>
        </form>
      </div>

      {/* All Posts */}
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-sky-800 text-center">
          All Posts
        </h2>

        {loading ? (
          <div className="text-center text-gray-500">Loading...</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {post.map((p: any, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition p-5"
              >
                <img
                  src={p?.imageUrl}
                  alt={p?.title}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h3 className="text-xl font-semibold text-sky-700 mb-2">
                  {p?.title}
                </h3>
                <p className="text-gray-600 mb-3">{p?.content}</p>
                <div className="flex flex-wrap gap-2">
                  <TagChips tags={p?.tags} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="flex justify-between items-center mt-8">
          <button
            onClick={() => fetchData(page - 1)}
            disabled={page === 1}
            className="px-6 py-2 rounded-xl bg-sky-300 text-white disabled:opacity-50 hover:bg-sky-400 transition"
          >
            Prev
          </button>
          <div className="text-sm text-gray-700">
            Page {page} of {totalPage}
          </div>
          <button
            onClick={() => fetchData(page + 1)}
            disabled={page === totalPage}
            className="px-6 py-2 rounded-xl bg-sky-300 text-white disabled:opacity-50 hover:bg-sky-400 transition"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
