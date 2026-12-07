const [packageName, ...fingerprints] = process.argv.slice(2);
if (!packageName || !/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+$/.test(packageName) ||
    !fingerprints.length || fingerprints.some(hash => !/^(?:[a-f0-9]{2}:){31}[a-f0-9]{2}$/i.test(hash))) {
  throw new Error('Usage: npm run --silent asset-links -- <Android application ID> <Play App Signing SHA-256 fingerprint>');
}
console.log(JSON.stringify([{
  relation: ['delegate_permission/common.handle_all_urls'],
  target: {
    namespace: 'android_app',
    package_name: packageName,
    sha256_cert_fingerprints: [...new Set(fingerprints.map(fingerprint => fingerprint.toUpperCase()))]
  }
}], null, 2));
