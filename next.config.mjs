/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ["localhost", "festasamiaisdebaixo.vm"],
};

export default nextConfig;
