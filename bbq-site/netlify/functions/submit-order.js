// Cette fonction tourne côté serveur Netlify.
// Le token Airtable n'est JAMAIS envoyé au navigateur du visiteur.
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID, AIRTABLE_TABLE_ID } = process.env;
  if (!AIRTABLE_TOKEN || !AIRTABLE_BASE_ID || !AIRTABLE_TABLE_ID) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Configuration serveur manquante (variables d\'environnement).' }) };
  }

  let fields;
  try {
    const body = JSON.parse(event.body);
    fields = body.fields;
    if (!fields || typeof fields !== 'object') throw new Error('fields manquant');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Corps de requête invalide.' }) };
  }

  try {
    const res = await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + AIRTABLE_TOKEN,
      },
      body: JSON.stringify({ records: [{ fields }] }),
    });

    const data = await res.json();
    if (!res.ok) {
      return { statusCode: res.status, body: JSON.stringify({ error: data.error || 'Erreur Airtable' }) };
    }
    return { statusCode: 200, body: JSON.stringify(data) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
