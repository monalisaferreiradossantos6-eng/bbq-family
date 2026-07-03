// Cette fonction tourne côté serveur Netlify.
// Elle vérifie le code admin ET détient seule le token Airtable.
exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID, AIRTABLE_TABLE_ID, ADMIN_CODE } = process.env;
  if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID || !AIRTABLE_TABLE_ID || !ADMIN_CODE) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Configuration serveur manquante (variables d\'environnement).' }) };
  }

  const providedCode = event.headers['x-admin-code'];
  if (providedCode !== ADMIN_CODE) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Code admin invalide.' }) };
  }

  try {
    let records = [];
    let offset = null;
    do {
      const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}` + (offset ? '?offset=' + offset : '');
      const res = await fetch(url, { headers: { 'Authorization': 'Bearer ' + AIRTABLE_TOKEN } });
      const data = await res.json();
      if (!res.ok) {
        return { statusCode: res.status, body: JSON.stringify({ error: data.error || 'Erreur Airtable' }) };
      }
      records = records.concat(data.records || []);
      offset = data.offset || null;
    } while (offset);

    return { statusCode: 200, body: JSON.stringify({ records }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
