import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          catalogue: path.resolve(__dirname, 'catalogue.html'),
          produit: path.resolve(__dirname, 'produit.html'),
          connexion: path.resolve(__dirname, 'connexion.html'),
          inscription: path.resolve(__dirname, 'inscription.html'),
          profil: path.resolve(__dirname, 'profil.html'),
          motDePasseOublie: path.resolve(__dirname, 'mot-de-passe-oublie.html'),
          client: path.resolve(__dirname, 'client.html'),
          fournisseur: path.resolve(__dirname, 'fournisseur.html'),
          fournisseurProfil: path.resolve(__dirname, 'fournisseur-profil.html'),
          fournisseurPublier: path.resolve(__dirname, 'fournisseur-publier.html'),
          livreur: path.resolve(__dirname, 'livreur.html'),
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
