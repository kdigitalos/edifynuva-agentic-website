import {createHash} from 'node:crypto';

export function assetVersion(files) {
  const hash=createHash('sha256');
  for(const [path,content] of [...files].sort(([a],[b])=>a.localeCompare(b))) {
    hash.update(path);hash.update('\0');hash.update(content);hash.update('\0');
  }
  return hash.digest('hex').slice(0,16);
}

export function versionAssetUrls(text,version) {
  const local=(url)=>!url.startsWith('//')&&!/^[a-z][a-z\d+.-]*:/i.test(url);
  const stamp=(url)=>`${url.split('?')[0]}?v=${version}`;
  // Version local stylesheet/script attributes, including inline HTML templates.
  text=text.replace(/(\b(?:src|href)\s*=\s*["'])([^"']+\.(?:js|css)(?:\?[^"']*)?)(["'])/gi,
    (all,start,url,end)=>local(url)?start+stamp(url)+end:all);
  // Also cover the governance script's dynamically inserted public assets.
  return text.replace(/(["'])((?:(?:\/{1}|\.{1,2}\/)*(?:js|css)\/[^"'\s]+\.(?:js|css)|de-intake-form\.js)(?:\?[^"'\s]*)?)\1/g,
    (all,quote,url)=>quote+stamp(url)+quote);
}
