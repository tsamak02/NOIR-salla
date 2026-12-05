const fs = require('fs');
const path = require('path');
const base = require('../../tailwind.config.cjs');

const engineSrc = path.join(__dirname, '../../../theme-engine/src');
const engine = fs.existsSync(engineSrc)
  ? engineSrc
  : path.join(__dirname, '../../node_modules/@salla.sa/twilight-theme-engine/tailwind');

module.exports = {
  ...base,
  content: [
    './app/routes/__root.tsx',
    './app/components/{layout,home,common}/**/*.{ts,tsx}',
    './app/components/product/NoirProductCard.tsx',
    `${engine}/components/{layout,home}/**/*`,
    `${engine}/routes/home/**/*`,
    './node_modules/@salla.sa/twilight-components-react/dist/skeletons/**/*.js',
  ],
};
