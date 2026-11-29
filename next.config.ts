import type { NextConfig } from 'next';
const config: NextConfig = {outputFileTracingIncludes:{'/api/private-rng':['./private-rng/game.html'],'/api/rng':['./private-rng/game.html','./private-rng/public-game.html']}};
export default config;
