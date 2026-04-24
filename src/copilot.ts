import { createOpenAI } from "@ai-sdk/openai";
import { generateText, streamText } from "ai";
import type { CoreMessage } from "ai";
import { createOAuthDeviceAuth } from "@octokit/auth-oauth-device";
import fs from "node:fs";
import path from "node:path";

export interface CopilotModel {
  id: string;
  name: string;
  version: string;
  type: string;
}

export interface CopilotModelsResponse {
  data: CopilotModel[];
}

const AUTH_FILE = path.join(process.cwd(), ".data", "auth.json");

type GenerateTextResponse = Awaited<ReturnType<typeof generateText>>;
type StreamTextResponse = Awaited<ReturnType<typeof streamText>>;

interface AuthCacheData {
  token: string;
}

interface DeviceVerification {
  verification_uri: string;
  user_code: string;
}

function isAuthCacheData(value: unknown): value is AuthCacheData {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { token?: unknown }).token === "string"
  );
}

export class CopilotService {
  private token: string;

  constructor(token: string) {
    this.token = token;
  }

  private static loadToken(): string | null {
    try {
      if (fs.existsSync(AUTH_FILE)) {
        const data: unknown = JSON.parse(fs.readFileSync(AUTH_FILE, "utf-8"));
        if (isAuthCacheData(data)) {
          return data.token;
        }
      }
    } catch (_error) {
      // Ignore read errors
    }
    return null;
  }

  private static saveToken(token: string): void {
    try {
      if (!fs.existsSync(path.dirname(AUTH_FILE))) {
        fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
      }
      fs.writeFileSync(
        AUTH_FILE,
        JSON.stringify({ token, updated_at: new Date().toISOString() }),
        { mode: 0o600 },
      );
    } catch (error) {
      console.error("Failed to cache token:", error);
    }
  }

  /**
   * Authenticate via Device Flow or use cached token.
   */
  static async login(): Promise<CopilotService> {
    const cachedToken = this.loadToken();
    if (cachedToken) {
      return new CopilotService(cachedToken);
    }

    // opencode Client ID
    const COPILOT_CLIENT_ID = "Ov23li8tweQw6odWQebz";

    const auth = createOAuthDeviceAuth({
      clientType: "oauth-app",
      clientId: COPILOT_CLIENT_ID,
      scopes: ["read:user"],
      onVerification(verification: DeviceVerification) {
        console.log("-----------------------------------------");
        console.log("PLEASE AUTHENTICATE TO USE COPILOT");
        console.log("URL: %s", verification.verification_uri);
        console.log("Code: %s", verification.user_code);
        console.log("-----------------------------------------");
      },
    });

    const tokenAuthentication = await auth({ type: "oauth" });
    this.saveToken(tokenAuthentication.token);
    return new CopilotService(tokenAuthentication.token);
  }

  async fetchModels(): Promise<CopilotModelsResponse> {
    const response = await fetch("https://api.githubcopilot.com/models", {
      headers: {
        Authorization: `Bearer ${this.token}`,
        "User-Agent": "opencode/1.0.0",
      },
    });
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error(
          "Authentication failed (401). Your cached token might be expired. Try deleting .data/auth.json manually if this persists.",
        );
      }
      throw new Error(
        `Failed to fetch Copilot models: ${response.status} ${response.statusText}`,
      );
    }
    return (await response.json()) as CopilotModelsResponse;
  }

  async chat(
    modelId: string,
    messages: CoreMessage[],
  ): Promise<GenerateTextResponse> {
    const copilot = createOpenAI({
      apiKey: this.token,
      baseURL: "https://api.githubcopilot.com",
      headers: {
        "x-initiator": "user",
        "Openai-Intent": "conversation-edits",
        "User-Agent": "opencode/1.0.0",
      },
    });

    return await generateText({
      model: copilot(modelId),
      messages,
    });
  }

  async stream(
    modelId: string,
    messages: CoreMessage[],
  ): Promise<StreamTextResponse> {
    const copilot = createOpenAI({
      apiKey: this.token,
      baseURL: "https://api.githubcopilot.com",
      headers: {
        "x-initiator": "user",
        "Openai-Intent": "conversation-edits",
        "User-Agent": "opencode/1.0.0",
      },
    });

    return await streamText({
      model: copilot(modelId),
      messages,
    });
  }
}
