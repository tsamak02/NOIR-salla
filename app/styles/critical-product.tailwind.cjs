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
    './app/components/{layout,product,common}/**/*.{ts,tsx}',
    `${engine}/components/{layout,product}/**/*`,
    `${engine}/components/common/BreadcrumbTrail.*`,
    './node_modules/@salla.sa/twilight-components-react/dist/skeletons/**/*.js',
    '!./app/components/product/ProductList*.tsx',
    `!${engine}/components/product/{ProductCard,ProductList*}.*`,
  ],
};
