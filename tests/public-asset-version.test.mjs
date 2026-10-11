import test from 'node:test';
import assert from 'node:assert/strict';
import {assetVersion,versionAssetUrls} from '../scripts/lib/public-asset-version.mjs';

test('content changes produce a new, order-independent public asset version',()=>{
 const files=[['js/advisor.js','current'],['index.html','page']];
 assert.equal(assetVersion(files),assetVersion([...files].reverse()));
 assert.notEqual(assetVersion(files),assetVersion([['js/advisor.js','changed'],['index.html','page']]));
});
test('local markup and dynamic advisor URLs are versioned without changing external URLs',()=>{
 const source=`<script src="js/site-governance.js?v=old"></script><script src="./support.js"></script><link href="/css/main.css?v=old"><script src="https://vendor.example/js/sdk.js?v=foreign"></script>\nagentScript.src='/js/de-sales-agent.js?v=old';agentStyle.href='/css/de-sales-agent.css?v=old';intake.src=base+'de-intake-form.js?v=old';`;
 const result=versionAssetUrls(source,'release123');
 assert.match(result,/site-governance\.js\?v=release123/);
 assert.match(result,/support\.js\?v=release123/);
 assert.match(result,/main\.css\?v=release123/);
 assert.match(result,/de-sales-agent\.js\?v=release123/);
 assert.match(result,/de-sales-agent\.css\?v=release123/);
 assert.match(result,/de-intake-form\.js\?v=release123/);
 assert.match(result,/https:\/\/vendor\.example\/js\/sdk\.js\?v=foreign/);
 assert.equal(versionAssetUrls(result,'release123'),result);
});
