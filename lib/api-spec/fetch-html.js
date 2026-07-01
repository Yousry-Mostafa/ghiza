const bundleUrl = 'http://localhost:8081/index.bundle?platform=web&dev=true&hot=false&lazy=true&transform.engine=hermes&transform.routerRoot=app';
fetch(bundleUrl)
  .then(res => res.text())
  .then(text => {
    try {
      const parsed = JSON.parse(text);
      console.log('Status: Error');
      console.log('Type:', parsed.type || parsed.originModulePath);
      console.log('Target:', parsed.targetModuleName);
      console.log('Message:', parsed.message?.substring(0, 300));
    } catch(_) {
      console.log('Bundle compiled OK, length:', text.length);
    }
  })
  .catch(err => console.error('Fetch error:', err.message));
