// Offline usage: node scripts/forge-profile-check-go220.js /path/to/private-save.json
// No network, file writes, identifying information or player values in output.
const fs=require("node:fs"),check=require("../forge-profile-check-go220.js");
try{
 if(process.argv.length!==3)throw Error("one local file required");
 const raw=fs.readFileSync(process.argv[2],"utf8"),result=check.prepare(raw);
 console.log(JSON.stringify({ok:result.ok,reason:result.ok?undefined:result.reason,conversionRequired:result.ok?result.changed:undefined}));
 if(!result.ok)process.exitCode=1;
}catch(_){console.error("Local profile check failed");process.exitCode=1;}
