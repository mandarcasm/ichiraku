import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // legacy asset host from the old zyrosite build — remove once assets are migrated to Payload Media
      { protocol: 'https', hostname: 'assets.zyrosite.com' },
    ],
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
