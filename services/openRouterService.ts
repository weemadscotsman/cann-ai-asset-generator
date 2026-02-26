// specialized service for OpenRouter interactions

interface OpenRouterOptions {
    prompt: string;
    apiKey: string;
    model: string;
    sourceImage?: string; // base64
}

export const generateOpenRouterVideo = async ({
    prompt,
    apiKey,
    model,
    sourceImage
}: OpenRouterOptions): Promise<string> => {
    
    // NOTE: This assumes a standard Chat Completion interface which some video models on OR support,
    // or a specific generation endpoint. Since OpenRouter standardizes around OpenAI's API:
    
    const headers = {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": window.location.href, // Required by OpenRouter
        "X-Title": "CANN.ON.AI",
        "Content-Type": "application/json"
    };

    const messages: any[] = [
        {
            role: "user",
            content: [
                { type: "text", text: prompt }
            ]
        }
    ];

    if (sourceImage) {
        messages[0].content.push({
            type: "image_url",
            image_url: {
                url: sourceImage // data:image/...
            }
        });
    }

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: headers,
            body: JSON.stringify({
                model: model,
                messages: messages,
            })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error?.message || "OpenRouter API Failed");
        }

        const data = await response.json();
        
        // Parsing logic: Try to find a URL in the content
        const content = data.choices?.[0]?.message?.content;
        
        if (!content) throw new Error("No content returned from OpenRouter");

        // Regex to find a video URL if the model returns it in markdown
        const urlRegex = /(https?:\/\/[^\s)]+\.(?:mp4|mov|webm))/i;
        const match = content.match(urlRegex);

        if (match) {
            return match[1];
        } else {
            // Some models might return the URL as the text content itself
            if (content.startsWith("http")) return content;
            
            // Fallback: If it returns text describing the video (simulated), we throw
            // because we need a video file for this app.
            throw new Error("Model returned text instead of a video URL. Try a specific video model ID.");
        }

    } catch (error) {
        console.error("OpenRouter Error:", error);
        throw error;
    }
};