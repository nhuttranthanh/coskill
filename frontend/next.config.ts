import type { NextConfig } from "next";

// NEXT_PUBLIC_* được nhúng vào bundle lúc build, nên thiếu giá trị thì dừng ngay tại đây.
if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("Thiếu NEXT_PUBLIC_API_URL. Copy .env.example thành .env.local rồi chạy lại.");
}

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
