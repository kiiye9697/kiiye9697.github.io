import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const builder=fileURLToPath(new URL('../scripts/build-ntc-page.mjs',import.meta.url));
function build(mutate=()=>{}) {
  const root=mkdtempSync(path.join(tmpdir(),'ntc-data-'));
  try {
    mkdirSync(path.join(root,'media'));
    const channel={name:'Color',input:'in.webp',output:'out.webp',inputPreview:'in-small.webp',outputPreview:'out-small.webp',sourceSize:[4,4],outputSize:[4,4]};
    const report={modelIdentitySource:'decode',materials:[{name:'Floor',stableId:'id',ntcSha256:'a'.repeat(64),channels:[channel],latentImages:[],weights:'weights.png'}]};
    const inventory=[{material:'Floor',stableId:'id',sha256:'a'.repeat(64),fileBytes:10}];
    const correspondence=[{material:'Floor',stableId:'id',ntcSha256:'a'.repeat(64),channel:'Color',mip:0,original:channel.input,ntc:channel.output,originalPreview:channel.inputPreview,ntcPreview:channel.outputPreview,sourceSize:[4,4],comparisonSize:[4,4],curve:'curve.svg'}];
    mutate({report,inventory,correspondence});
    for(const [name,value] of Object.entries({'review-data':report,'material-inventory':inventory,'sampling-correspondence':correspondence}))writeFileSync(path.join(root,'media',name+'.json'),JSON.stringify(value));
    writeFileSync(path.join(root,'template.html'),'<style></style><main>__REVIEW_DATA__<footer></footer></main>');
    return spawnSync(process.execPath,[builder,path.join(root,'media'),path.join(root,'template.html')],{cwd:root,env:{...process.env,NTC_PREVIEW_MEDIA:'https://example.com/'},encoding:'utf8'});
  } finally {rmSync(root,{recursive:true,force:true});}
}
test('consistent model/image/curve set builds',()=>assert.equal(build().status,0));
for(const [label,mutate] of [
  ['model hash',({report})=>report.materials[0].ntcSha256='b'.repeat(64)],
  ['binding',({inventory})=>inventory[0].stableId='different'],
  ['image reference',({correspondence})=>correspondence[0].ntc='old.webp'],
  ['dimensions',({correspondence})=>correspondence[0].comparisonSize=[8,8]],
  ['missing curve',({correspondence})=>correspondence.length=0],
  ['duplicate material',({correspondence})=>correspondence.push(correspondence[0])],
  ['legacy identity',({report})=>delete report.modelIdentitySource],
])test(`rejects mismatched ${label}`,()=>assert.notEqual(build(mutate).status,0));
