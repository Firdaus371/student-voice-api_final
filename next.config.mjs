/** @type {import('next').NextConfig} */
const nextConfig = {
  // Izinkan akses dari IP Laptop Anda
  experimental: {
    allowedDevOrigins: ["192.168.18.127:3000"],
  },
};

export default nextConfig;