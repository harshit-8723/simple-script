const API_URL = 'http://localhost:8080';

export async function compileCode(code) {
  const response = await fetch(`${API_URL}/compile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!response.ok) throw new Error(`Server Error: ${response.status}`);
  return await response.json();
}