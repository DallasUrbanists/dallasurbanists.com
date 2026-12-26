// Generated from the private Building Sync 005 survey reconciliation.
// Only the aggregate counts displayed by the game are needed for a public build.
import fs from 'node:fs'
export function guideIndex(){return JSON.parse(fs.readFileSync('model/guide-index.json','utf8'))}
