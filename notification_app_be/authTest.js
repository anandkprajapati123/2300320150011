const axios = require('axios');

const url = 'http://4.224.186.213/evaluation-service/notifications';
const clientId = '122c80-a63d-4a00-b619-73ec858e3146';
const clientSecret = 'qYqgfawUvwngpGtq';
const auths = [
  { name: 'none', headers: { Accept: 'application/json' } },
  { name: 'basic', headers: { Accept: 'application/json', Authorization: 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64') } },
  { name: 'bearerSecret', headers: { Accept: 'application/json', Authorization: 'Bearer ' + clientSecret } },
  { name: 'bearerIdSecret', headers: { Accept: 'application/json', Authorization: 'Bearer ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64') } },
  { name: 'bearerId', headers: { Accept: 'application/json', Authorization: 'Bearer ' + clientId } },
  { name: 'clientid', headers: { Accept: 'application/json', 'Client-Id': clientId, 'Client-Secret': clientSecret } },
  { name: 'apikey', headers: { Accept: 'application/json', 'Authorization': clientId + ':' + clientSecret } },
];

(async () => {
  for (const auth of auths) {
    try {
      const res = await axios.get(url, { headers: auth.headers, timeout: 10000 });
      console.log(`success ${auth.name}`, res.status, res.data);
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      console.log(`fail ${auth.name}`, status, data);
    }
  }
})();
