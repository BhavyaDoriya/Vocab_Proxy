export default async function handler(req, res) {
  // 1. CORS Headers (Updated to explicitly allow the Authorization header)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); // <-- CRITICAL ADDITION

  // Handle pre-flight checks from mobile devices
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Reject anything that isn't a POST request
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // === NEW: THE GATEKEEPER (SECURITY CHECK) ===
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing security badge.' });
  }

  // Extract the token
  const token = authHeader.split(' ')[1];
  
  // Pull Supabase keys from the Vercel vault
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

  try {
    // Ping Supabase to verify if this user's token is actually valid and logged in
    const authCheck = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': SUPABASE_ANON_KEY
      }
    });

    if (!authCheck.ok) {
      console.warn("Gatekeeper blocked an unauthorized request.");
      return res.status(401).json({ error: 'Unauthorized: Fake or expired token.' });
    }

    // === IF THE CODE REACHES HERE, THE USER IS LEGITIMATE ===

    // 2. Securely pull your master key from the Vercel Vault
    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    // 3. Forward the exact payload from the phone directly to Groq
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify(req.body),
    });

    // 4. Send the final AI data back to the Flutter app
    const data = await groqResponse.json();
    return res.status(200).json(data);

  } catch (error) {
    console.error("Proxy Error:", error);
    return res.status(500).json({ error: 'Server error during execution' });
  }
}