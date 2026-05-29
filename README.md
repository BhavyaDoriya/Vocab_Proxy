# 🛡️ Daily Vocab: Secure Edge Proxy

This repository serves as the secure middleware backend for the **[Daily Vocab Application](https://github.com/BhavyaDoriya/VocabApp)**. 

It is a serverless function designed to be deployed on Vercel. Its primary purpose is to protect the LLaMA 3.3 API keys from client-side extraction and authorize requests using Supabase JWT verification.

## 🏗️ Architecture Flow

1. The Flutter client sends a JSON request containing a vocabulary word, attaching the user's Supabase Session Token (JWT) in the Authorization header.
2. This Edge Proxy intercepts the request.
3. The Proxy validates the JWT against the `SUPABASE_JWT_SECRET` to guarantee the request is coming from a legitimately logged-in user.
4. If valid, the Proxy securely injects the hidden `LLAMA_API_KEY` and forwards the payload to the LLM provider.
5. The Proxy receives the JSON response and pipes it back to the client.

## 🚀 Deployment (Vercel)

This proxy is designed for zero-config deployment on Vercel.

1. Fork or Clone this repository.
2. Import the project into your [Vercel Dashboard](https://vercel.com).
3. Add the following **Environment Variables** in Vercel before deploying:

| Variable Name | Description |
| :--- | :--- |
| `SUPABASE_JWT_SECRET` | Found in Supabase -> Project Settings -> API. Used to verify the signature of incoming tokens. |
| `LLAMA_API_KEY` | Your private API key for your LLM provider (e.g., Groq, Together AI). |

4. Hit **Deploy**. 
5. Copy your new Vercel domain URL and update the Flutter client's `http.post` request to point to your new secure endpoint.

## 🔒 Security Posture
By utilizing this proxy, the main client application is completely decoupled from the AI billing architecture. Malicious actors cannot spam the API or steal credentials, as every single request requires a mathematically verified, active Supabase session.