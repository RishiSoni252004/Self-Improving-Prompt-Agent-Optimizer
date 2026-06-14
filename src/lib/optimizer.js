import { runMockLLM, mockGenerateImprovedPrompt } from "./llm";

/**
 * Evaluates a given prompt against a set of test cases.
 * Returns the fitness score (0 to 100) and detailed failure reasons.
 */
async function evaluateFitness(prompt, testCases) {
  let passed = 0;
  let failures = [];

  for (const tc of testCases) {
    const output = await runMockLLM(prompt, tc.input);
    
    // Very simple evaluation: exact match or contains
    const isPass = output.trim() === tc.expected.trim() || 
                   output.toLowerCase().includes(tc.expected.toLowerCase());

    if (isPass) {
      passed++;
    } else {
      failures.push({
        input: tc.input,
        expected: tc.expected,
        actual: output
      });
    }
  }

  const score = (passed / testCases.length) * 100;
  return { score, failures };
}

/**
 * Runs the self-improving loop to optimize the prompt.
 * Yields progress updates for each generation.
 */
export async function* optimizePrompt(task, testCases, maxGenerations = 5) {
  let currentPrompt = "";
  let bestPrompt = "";
  let bestScore = -1;

  for (let gen = 1; gen <= maxGenerations; gen++) {
    // 1. Generate new prompt configuration (Mutation/Crossover)
    yield { type: "info", message: `Generation ${gen}: Generating new prompt...` };
    
    // We pass the previous prompt and its failures to the "Critic" LLM to evolve it
    const failures = gen > 1 ? `Failures from previous prompt: ...` : "None"; 
    currentPrompt = await mockGenerateImprovedPrompt(task, currentPrompt, failures);

    // 2. Evaluate fitness against test cases
    yield { type: "info", message: `Generation ${gen}: Evaluating fitness...` };
    const { score, failures: currentFailures } = await evaluateFitness(currentPrompt, testCases);

    if (score > bestScore) {
      bestScore = score;
      bestPrompt = currentPrompt;
    }

    // 3. Yield the result of this generation
    yield {
      type: "generation_result",
      generation: gen,
      prompt: currentPrompt,
      score: score,
      bestScore: bestScore,
      failures: currentFailures.length
    };

    // Early stopping if perfect score
    if (score === 100) {
      yield { type: "info", message: "Perfect score achieved. Stopping early." };
      break;
    }
  }

  yield {
    type: "complete",
    bestPrompt,
    bestScore
  };
}
