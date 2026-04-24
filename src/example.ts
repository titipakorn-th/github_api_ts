import { CopilotService } from "./copilot.js";

async function main() {
  try {
    // 1. Authenticate (Interactively or via cache)
    const copilot = await CopilotService.login();

    // 2. Define model
    const modelId = "gemini-3-flash-preview";

    // 3. Chat
    console.log(
      `\nAsking Copilot (${modelId}): 'What is the meaning of life?'`,
    );
    const response = await copilot.chat(modelId, [
      { role: "user", content: "What is the meaning of life?" },
    ]);

    console.log("\nResponse:", response.text);
  } catch (error) {
    console.error("Error:", error);
  }
}

main();
