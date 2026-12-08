import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function indexEventAudio() {
    const folder = fileURLToPath(new URL('../public/audio/sfx/', import.meta.url));
    const sounds = existsSync(folder) ? readdirSync(folder, {withFileTypes:true})
        .filter(file => file.isFile() && /^[a-z0-9-]+\.mp3$/.test(file.name))
        .map(file => file.name.slice(0,-4)).sort() : [];
    writeFileSync(new URL('../public/audio/event-index.json', import.meta.url), JSON.stringify(sounds)+'\n');
}
