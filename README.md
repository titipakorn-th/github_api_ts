# GitHub Copilot LLM Client (TypeScript)

A minimal, high-performance TypeScript client for the GitHub Copilot LLM API, extracted and optimized from the OpenCode project.

GitHub CopilotのLLM APIを利用するための、シンプルで高性能なTypeScriptクライアントです。OpenCodeプロジェクトから抽出・最適化されています。

## Features / 特徴

- **Zero-Config Auth**: Uses GitHub Device Flow. No need for manual PAT (Personal Access Token) creation.
- **Authentication Caching**: Automatically saves and reuses your session in `.data/auth.json`.
- **Vercel AI SDK Ready**: Fully compatible with the `ai` and `@ai-sdk/openai` packages.
- **Optimized for Gemini**: Configured to work with `gemini-3-flash-preview` and other Copilot models.

- **設定不要の認証**: GitHubデバイスフローを使用。手動でのPAT（個人アクセストークン）作成は不要です。
- **認証キャッシュ**: セッションを `.data/auth.json` に自動保存し、再利用します。
- **Vercel AI SDK対応**: `ai` および `@ai-sdk/openai` パッケージと完全に互換性があります。
- **Gemini最適化**: `gemini-3-flash-preview` やその他のCopilotモデルで動作するように設定されています。

## Getting Started / 始め方

### 1. Install / インストール

```bash
cd github_api_ts
npm install
```

### 2. Run / 実行

```bash
npm start
```

*The first time you run it, you will see a URL and a code. Visit the URL and enter the code to authorize your account.*
*初回実行時にURLとコードが表示されます。URLにアクセスしてコードを入力し、アカウントを認証してください。*

## Usage / 使い方

```typescript
import { CopilotService } from "./copilot.js";

// Initialize and login / 初期化とログイン
const copilot = await CopilotService.login();

// Chat with a model / チャットの実行
const response = await copilot.chat("github-copilot/gemini-3-flash-preview", [
  { role: "user", content: "Hello!" }
]);

console.log(response.text);
```

## Structure / 構成

- `src/copilot.ts`: Core service logic and authentication / コアサービス論理と認証
- `src/example.ts`: Simple implementation example / 簡単な実装例
- `.data/auth.json`: Local cache for authentication tokens / 認証トークンのローカルキャッシュ

## License / ライセンス

MIT
