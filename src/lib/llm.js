/**
 * Mock LLM service to simulate AI responses without needing API keys.
 * In a real-world scenario, this would call OpenAI or Anthropic.
 */

// Simulates the LLM processing a specific input using a given prompt.
export async function runMockLLM(prompt, input) {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Mock behavior based on common prompt improvements
  if (prompt.toLowerCase().includes("extract") || prompt.toLowerCase().includes("json")) {
    // Better prompts tend to get better simulated results
    if (input.includes("John Doe") || input.includes("Jane Smith")) {
      // Very basic mock logic to return somewhat realistic JSON if requested
      const nameMatch = input.match(/[A-Z][a-z]+ [A-Z][a-z]+/);
      const name = nameMatch ? nameMatch[0] : "Unknown";
      if (prompt.toLowerCase().includes("json")) {
        return `{"name": "${name}"}`;
      }
      return name;
    }
    return "Extracted Data";
  }

  // Generic fallback
  return `Processed: ${input} (using prompt: ${prompt.substring(0, 20)}...)`;
}

// Simulates an LLM "Critic" generating a new, better prompt.
export async function mockGenerateImprovedPrompt(task, previousPrompt, failures) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  if (!previousPrompt) {
    return `You are a helpful assistant. Your task is: ${task}. Please process the input.`;
  }

  // Simulate gradient-free text optimization by addressing failures
  const improvements = [
    "Make sure to output ONLY JSON format.",
    "Be more concise and omit conversational filler.",
    "Extract exact matches without adding punctuation.",
    "Think step-by-step before answering.",
    "Ensure the output exactly matches the expected format."
  ];

  // Pick a random improvement to append
  const randomImprovement = improvements[Math.floor(Math.random() * improvements.length)];
  
  return `${previousPrompt}\n\nCRITICAL INSTRUCTION: ${randomImprovement}`;
}
