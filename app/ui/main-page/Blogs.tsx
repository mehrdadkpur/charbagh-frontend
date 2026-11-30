import Link from "next/link"
import { fetchBlogs } from "@/lib/requests"
import BlogCard from "@/app/ui/components/BlogCard"
import type { CmsBlog } from "@/lib/contentTypes"


const Blogs = async () => {
  const { blogs } = await fetchBlogs();  
  
  return (
    <section className="bg-[#F6F4EE] dark:bg-[#25403c]">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center gap-16">
          {/* Header */}
          <div className="text-center">
            <h4 className="text-xs md:text-lg font-DanaMedium text-elf">
              خبرنامه
            </h4>
            <h2 className="text-3xl md:text-5xl font-MorabbaBold text-content-primary dark:text-content-primary leading-[60px] md:leading-20">
              خبرنامه آموزشگاه موسیقی ما و رویدادهای مهم
            </h2>
          </div>

          {/* Blog Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
            {blogs?.slice(0,2).map((blog: CmsBlog) => {
              return (
                <BlogCard
                  key={blog.id}
                  blog={blog}
                />
              )
            })}
          </div>

          {/* CTA Button */}
          <Link
            href="/blogs"
            className="font-DanaMedium bg-mango dark:bg-elf md:text-2xl text-content-primary dark:text-content-primary text-sm p-3 mb-4 rounded-3xl hover:bg-elf dark:hover:bg-mango hover:scale-105 ease-in-out transition-all duration-700"
          >
            بیشتر
          </Link>
        </div>
      </div>
    </section>
  )
}

export default Blogs
