export async function callAI(
  systemPrompt: string,
  userMessage: string,
  jsonMode: boolean = false
): Promise<string> {
  const baseUrl = process.env.AI_BASE_URL || 'http://localhost:1234/v1'
  
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.AI_API_KEY || 'lm-studio'}`
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || 'local-model',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      temperature: 0.7,
      stream: false,
      ...(jsonMode && { response_format: { type: 'json_object' } })
    })
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`AI API error: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}
