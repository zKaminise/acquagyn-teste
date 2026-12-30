import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.acquagyn.com.br',
  output: 'static',
  trailingSlash: 'never',
  devToolbar: { enabled: false },
});
