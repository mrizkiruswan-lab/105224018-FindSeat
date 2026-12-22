const target = process.env.TARGET ?? "http://localhost:3000/";
const response = await fetch(target);
const requiredHeaders = [
  "content-security-policy",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
];

let failures = 0;

for (const header of requiredHeaders) {
  const present = response.headers.has(header);
  console.log(`${present ? "OK" : "MISSING"} ${header}`);
  if (!present) {
    failures++;
  }
}

if (response.headers.has("x-powered-by")) {
  console.log(`LEAK x-powered-by: ${response.headers.get("x-powered-by")}`);
  failures++;
} else {
  console.log("OK x-powered-by disabled");
}

process.exitCode = failures === 0 ? 0 : 1;
