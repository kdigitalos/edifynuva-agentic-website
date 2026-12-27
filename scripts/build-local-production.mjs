// Build the actual Production templates for offline review; no host, secrets or deployment.
import './build-production.mjs';
import {buildReviewedSite} from './lib/build-reviewed-site.mjs';
await buildReviewedSite(process.cwd(),{production:true});
