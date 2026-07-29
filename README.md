# News Summary

自分好みの口調で毎朝ニュースを読んで・聴けるサイト。

毎日、一般ニュース(RSS)を自動取得し、ユーザーの設定(簡潔に / 丁寧に / カジュアルに / 可愛く)に沿ってLLMでサマライズして届けます。サマリーは音声でも聴けます。

要件定義: [Issue #2](https://github.com/TaharaKazuki/covid-1/issues/2)

## 技術スタック

| レイヤー       | 技術                                        |
| -------------- | ------------------------------------------- |
| フロントエンド | TanStack Start(SSR)+ React + TanStack Query |
| API            | ElysiaJS(Eden Treatyで型共有)               |
| DB             | Neon + Drizzle ORM                          |
| 認証           | Better Auth(Phase 2)                        |
| サマライズ     | LLMアダプタ層(初手Gemini、差し替え可能)     |
| Lint / Format  | oxlint + oxfmt                              |
| ランタイム     | Bun(モノレポ workspaces)                    |
| デプロイ       | Cloudflare Workers                          |

## リポジトリ構成

```
├── apps/
│   ├── web/    # TanStack Start
│   └── api/    # ElysiaJS(+ Cronハンドラ)
├── packages/
│   ├── db/     # Drizzle スキーマ・マイグレーション
│   └── llm/    # LLMアダプタ層
└── .github/workflows/
```

## 開発

```sh
bun install

# API(http://localhost:3000)
bun run dev:api

# Web(http://localhost:5173)
bun run dev:web
```

## チェック

```sh
bun run lint          # oxlint
bun run format        # oxfmt(format:check で検査のみ)
bun run typecheck     # tsc --noEmit(全ワークスペース)
bun run test          # vitest(apps/api)
bun run build         # webの本番ビルド
```

## 環境変数

`.env.example` を参照。Neon(`DATABASE_URL`)とCloudflare、Gemini(`GEMINI_API_KEY`)の認証情報は未設定でもローカル起動とCIは動作します。`DATABASE_URL` が未設定の場合、DBはPGlite(WASM版Postgres)にフォールバックします(開発時は `apps/api/.pglite/` に永続化、テストはインメモリ)。
