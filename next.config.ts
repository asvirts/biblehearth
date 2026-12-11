import type { NextConfig } from 'next';
const config: NextConfig = {
	poweredByHeader: false,
	trailingSlash: false,
	outputFileTracingIncludes: {
		'/*': ['./src/content/**/*.md', './public/editorial/**/*', './src/assets/editorial/**/*'],
	},
	async headers() {
		return [
			{
				source: '/:path*',
				headers: [
					{ key: 'X-Content-Type-Options', value: 'nosniff' },
					{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
					{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },
					{
						key: 'Permissions-Policy',
						value: 'camera=(), microphone=(), geolocation=()',
					},
				],
			},
		];
	},
};
export default config;
