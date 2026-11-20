const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
    throw new Error("Groq API key is missing.");
}

console.log("Connecting to GroqCloud...");

const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
        method: "POST",

        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",

            messages: [
                {
                    role: "system",
                    content:
                        "You are an AI programming tutor for SkillBridge. " +
                        "Provide concise, accurate explanations."
                },
                {
                    role: "user",
                    content:
                        "Explain binary search in one sentence."
                }
            ],

            reasoning_effort: "low",
            max_completion_tokens: 300
        })
    }
);

const data = await response.json();

if (!response.ok) {
    throw new Error(
        `Groq API error ${response.status}: ` +
        (data.error?.message || "Unknown error")
    );
}

console.log("\nAI Response:");
console.log(data.choices?.[0]?.message?.content || "No text returned.");