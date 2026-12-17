import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import holds from '../src/lib/publication-holds.json' with { type: 'json' };

// Keep source files for traceability. The public artifact must not serve them.
for (const { files } of Object.values(holds)) {
  for (const name of files) {
    rmSync(fileURLToPath(new URL('../dist/data/' + name, import.meta.url)), { force:true });
  }
}
