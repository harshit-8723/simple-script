const BASE_URL = 'http://localhost:8080';

export async function compileCode(code) {
  const response = await fetch(`${BASE_URL}/compile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Server error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return data;
}
