import React from "react";
import { motion } from "framer-motion";

const BlogSection = () => {
  const postVariants = {
    hover: {
      y: -8,
      transition: {
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  };

  const popularPosts = [
    {
      postImageSrc: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      authorImageSrc: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=3.25&w=512&h=512&q=80",
      title: "Essential Safety Tips for International Travel",
      description: "Learn how to navigate foreign countries safely with these expert-approved travel tips and cultural awareness strategies.",
      authorName: "Charlotte Delos",
      authorProfile: "Travel Advocate",
      category: "Travel",
      url: "#"
    },
    {
      postImageSrc: "https://images.unsplash.com/photo-1563784462041-5f97ac9523dd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
      authorImageSrc: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2.25&w=512&h=512&q=80",
      title: "Sustainable Beach Vacations: A Complete Guide",
      description: "Maximize relaxation while minimizing your environmental impact with these sustainable beach travel practices.",
      authorName: "Adam Cuppy",
      authorProfile: "Sustainability Expert",
      category: "Lifestyle",
      url: "#"
    }
  ];

  const recentPosts = [
    {
      postImageSrc: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
      title: "Optimizing Your Vacation Experience",
      authorName: "Aaron Patterson",
      url: "#"
    },
    {
      postImageSrc: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
      title: "The Ultimate Guide to African Safaris",
      authorName: "Sam Phipphen",
      url: "#"
    },
    {
      postImageSrc: "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
      title: "Monsoon Hiking in Asia: What You Need to Know",
      authorName: "Tony Hawk",
      url: "#"
    },
    {
      postImageSrc: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80",
      title: "Optimizing Your Vacation Experience",
      authorName: "Aaron Patterson",
      url: "#"
    },
  ];

  return (
    <div className="py-0 px-4 sm:px-6 lg:px-8">
      <div className="max-w-screen-xl mx-auto py-20 lg:py-24">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Popular Posts Section */}
          <div className="lg:w-2/3">
            <h2 className="text-left text-3xl lg:text-4xl font-bold tracking-tight text-orange-500"><span className="text-gray-700">Featured</span> Articles</h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {popularPosts.map((post, index) => (
                <motion.a 
                  key={index} 
                  href={post.url}
                  className="block cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-solid border-orange-100 hover:trangray-y-[-8px] hover:shadow-[0_12px_30px_rgba(249,115,22,0.1)]"
                  variants={postVariants}
                >
                  <div 
                    className="h-64 bg-cover bg-center w-full relative" 
                    style={{ backgroundImage: `url("${post.postImageSrc}")` }}
                  >
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-6">
                    <h5 className="text-xl font-bold text-gray-800 mb-3 leading-snug group-hover:text-orange-600">{post.title}</h5>
                    <p className="text-gray-600 text-sm mb-4 leading-relaxed">{post.description}</p>
                    <div className="flex items-center">
                      <img 
                        src={post.authorImageSrc} 
                        className="w-10 h-10 rounded-full object-cover border-2 border-orange-100 shadow-md" 
                        alt={post.authorName}
                      />
                      <div className="ml-3">
                        <h6 className="font-medium text-gray-800 text-sm">{post.authorName}</h6>
                        <p className="text-orange-600 text-xs">{post.authorProfile}</p>
                      </div>
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
          
          {/* Recent Posts Section */}
          <div className="lg:w-1/3">
            <h2 className="text-left text-3xl lg:text-4xl font-bold tracking-tight text-orange-500">Latest <span className="text-gray-700">Stories</span></h2>
            <div className="mt-8">
              {recentPosts.map((post, index) => (
                <motion.a 
                  key={index} 
                  href={post.url}
                  className="flex items-center gap-4 mb-6 p-4 rounded-xl transition-all duration-300 bg-white shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-solid border-orange-100 hover:trangray-x-[4px] hover:shadow-[0_8px_25px_rgba(249,115,22,0.08)] last:mb-0 group"
                  whileHover={{ x: 4 }}
                >
                  <div 
                    className="flex-shrink-0 h-16 w-16 rounded-lg bg-cover bg-center shadow-inner border border-orange-50" 
                    style={{ backgroundImage: `url("${post.postImageSrc}")` }}
                  ></div>
                  <div>
                    <h5 className="text-gray-800 font-medium text-sm mb-1 group-hover:text-orange-600">{post.title}</h5>
                    <p className="text-orange-700 text-xs">By {post.authorName}</p>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogSection;