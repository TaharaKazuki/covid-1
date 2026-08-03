# News Summary

自分好みの口調で毎朝ニュースを読んで・聴けるサイト。要件定義は [Issue #2](https://github.com/TaharaKazuki/covid-1/issues/2) を参照。

## コマンド

```sh
bun install           # 依存インストール(ルートで1回。postinstallで .env とgit hooksを用意)
bun run dev           # API + Web を同時起動(Ctrl-Cで両方停止)
bun run dev:api       # API単体(http://localhost:3000)
bun run dev:web       # Web単体(http://localhost:5173)
bun run lint          # oxlint
bun run format        # oxfmt(format:check で検査のみ)
bun run typecheck     # tsc --noEmit(全ワークスペース + e2e)
bun run test          # vitest(apps/api + apps/web)
bun run test:e2e      # Playwright(サーバーは自動起動。要 bunx playwright install chromium)
bun run build         # webの本番ビルド(SSR含む)
bun run db:studio     # Drizzle StudioでDBを見る(要: bun run dev を停止)
bun run ingest        # ニュースの手動取得(本番はWorkerのCronが毎朝6時JSTに実行)

```

`bun run dev` は `scripts/dev.ts` が両アプリの `dev` を並行実行する。`bun run --filter '*' dev` は使えない(`--filter` がワークスペースの依存順を守るため、`apps/web` が `apps/api` のwatchプロセスの終了を待ち続ける)。

## アーキテクチャ

Bunモノレポ(workspaces)。パッケージマネージャ・ランタイムともにBunを使う(npm/yarnは使わない)。

- `apps/web` — TanStack Start(SSR)+ TanStack Query。ルートは `src/routes/` のファイルベース。`src/routeTree.gen.ts` は自動生成(手で編集しない。oxfmtの対象外)。404とエラー画面は `src/components/ErrorStates.tsx` を `router.tsx` の `defaultNotFoundComponent` / `defaultErrorComponent` に登録している(ルートルートの `errorComponent` はroot自身のエラーしか捕まえないため)。セッションはSSR時に `src/lib/session.ts` で解決してルートルートの `context.user` に載せる。認証必須ルートは `src/routes/_layout/_authed/route.tsx` に `beforeLoad` のガードを1箇所だけ置き、保護ページは同じフォルダに置く(新しい保護ページでガードを書き忘れる事故を防ぐ)
- `apps/api` — ElysiaJS。`src/app.ts` がアプリ本体で、`export type App` をEden Treatyがwebから型として参照する(`apps/web/src/lib/api.ts`)。APIの変更は自動的にwebの型に反映される。ローカルは `src/dev.ts`(Bun)、Cloudflare Workersは `src/worker.ts` がエントリ。ニュース取得は `src/news/ingest.ts`(RSS→articles、URLのunique indexで重複排除)で、Workerの `scheduled`(Cron)とローカルの `bun run ingest` が同じ関数を呼ぶ。ソース追加はsourcesテーブルに行を足すだけ(スクレイピングはしない、RSSのみ)
- `packages/db` — Drizzleスキーマ(`src/schema.ts`)と接続ファクトリ。`DATABASE_URL` があればNeon、無ければPGlite(WASM Postgres)にフォールバックし、PGlite時は起動時に `migrations/` を自動適用する。スキーマ変更時は `bun run --cwd packages/db db:generate` でマイグレーションを生成してコミットする(DB接続不要)。Neonへの適用は `db:migrate`(要 `DATABASE_URL`)。**PGliteは単一プロセス**なので、`bun run dev` が `.pglite` を掴んでいる間は `ingest` も `db:studio` も待たされて返らない(エラーも出ないので固まったように見える)。DBを直接触る前にdevを止める
- 認証はBetter Auth。`apps/api/src/auth.ts` でDrizzleアダプタと共に生成し、`src/routes/auth.ts` が `auth.handler` に委譲する(プレフィックスを剥がさずRequestをそのまま渡すこと)。フォームから叩く2本だけ明示ルートで宣言し、残りは `.all('/api/auth/*')` で丸ごと委譲する。認証必須エンドポイントはルート定義に `{ requireSession: true }` を付けると `user` / `session` がコンテキストに入り、未ログインなら401で止まる(`app.ts` の `requireSession` マクロ。例: `/me`)。web側は `better-auth/react` の `authClient`(`apps/web/src/lib/auth.ts`)
- APIのエンドポイントにはスキーマを付ける(Eden Treaty経由でweb側の型精度に直結する)。レスポンスは `t.Object`、**リクエストボディはフォームと共有する `packages/contracts` の valibot スキーマ**(下の規約を参照)。エラー形式は `apps/api/src/errors.ts` の `errors` プラグインが `{ error, message? }` に統一する(プラグイン内のライフサイクルはデフォルトでlocalなので `as: 'global'` が必要)。ただし catch-all 経由でBetter Authが直接返す本文は統一対象外。OpenAPIは `/openapi`(UI)と `/openapi/json`
- `packages/contracts` — APIとフォームが共有するスキーマ(valibot)。ルートエントリ(`@app/contracts`)は**ブラウザバンドルに入るので valibot 以外を import しない**。`@app/contracts/news` はサーバー専用のサブパスで、`drizzle-valibot` でDrizzleスキーマからレスポンススキーマを**派生**させる(webはEden経由で型だけを受け取る)。派生時は必ず pick/omit で公開フィールドを明示し、DBの内部カラム(sourceId / fetchedAt等)をAPIに漏らさない。日時はISO文字列で運ぶ
- `packages/llm` — LLMアダプタ層。`summarize(input)` インターフェースにプロバイダ(Gemini / Workers AI / Ollama / fake)を差し込む設計。実装は `LLM_PROVIDER` 環境変数で切り替え

## 規約・進め方

- Lint/Formatはoxlintとoxfmtのみ(ESLint/Prettierは導入しない)。ルールは `.oxlintrc.json`、スタイルは `.oxfmtrc.json` に従う。`react-perf` プラグインは意図的に無効(インライン `style` とインラインハンドラを大量に警告するため)
- スタイルはTailwind CSS v4。インライン `style` 属性とCSS Modulesは使わない。設定はJSではなくCSSで、`apps/web/src/styles/global.css` の `@theme` にデザイントークンを置く。**`max-w-*` は `--container-*` 名前空間を読む**(`--width-*` では認識されない)。素の値を直接書かずトークン由来のユーティリティ(`text-ink-muted` / `max-w-page` など)を使う。プリフライトで足りない要素既定だけ `@layer base` で補う。グローバルCSSは `__root.tsx` で `?url` importして `head.links` に載せる(SSRのheadに `<link>` を出すため)
- デザインは Claude Design の[プロジェクト](https://claude.ai/design/p/38d8288b-a997-4250-9dbb-6ba13d4169ed)(`News Summary Designs.dc.html`)が正。色・余白・書体は必ず `@theme` のトークン経由で参照する
- ライト/ダークは `.dark` クラス駆動(`@custom-variant dark`)。**セマンティックなトークン名**(`bg-canvas` / `text-ink` / `border-hairline`)を使い、`.dark` 側で同じ変数を再定義しているので`dark:` バリアントは基本不要。認証画面のダークパネルだけはテーマに依らず固定なので `panel-*` を使う
- テーマの初期適用は `__root.tsx` のインラインscript(`THEME_INIT_SCRIPT`)で行う。選択値はlocalStorageにあり**サーバーが知り得ない**ため、Reactで当てると初回描画が一瞬ライトになる
- **ルートはディレクトリ形式で書く**。囲む側は `_layout/route.tsx` のように**フォルダの中**の `route.tsx`(Next の `layout.tsx` と同じ位置)。`_layout.tsx` と `_layout/` を並べる書き方もできるが、包む側がフォルダの外に居て分かりにくいので使わない。対応は Next の `layout.tsx`→`route.tsx`、`page.tsx`→`index.tsx`、`(group)/`→`_prefix/`
- 先頭が `_` のフォルダはURLに現れない。`_layout/_authed/mypage.tsx` は `/mypage`
- アプリのヘッダーは `src/routes/_layout/route.tsx` が持つ。認証画面はデザイン上ヘッダーを持たず自前でブランドを表示するため、`_layout/` の外に置いている
- 複数箇所で使う共通レイアウトのクラスは `apps/web/src/styles/page.ts` のような定数に切り出す(`@apply` はv4では非推奨)。それ以外はコンポーネントを抽出して `className` の羅列を閉じ込める
- **リクエストのバリデーションは `packages/contracts` の valibot スキーマ1個を、APIとフォームが共有する**。Elysia は `body` に Standard Schema をそのまま取れる(`t.Object` でなくてよい)ので、同じオブジェクトがサーバーの検証になり、RHFのresolverにも渡せる。エラーメッセージもスキーマに書いた日本語がElysiaの422にそのまま出る。このパッケージはブラウザバンドルに入るので valibot 以外を import しない
- **スキーマの流れは一方通行**: Drizzle →(drizzle-valibotで派生)→ contracts → Elysia / Eden / RHF / OpenAPI。フォームスキーマはcontractsから派生させ(UI専用フィールドはweb層でspread拡張)、ルールの手書きコピーは禁止。per-statusの `response` は同一ルート内でバリデータを揃える(200がvalibotなら404もvalibot。TypeBoxと混ぜるとElysiaの型推論が破綻する)
- **スキーマが源、OpenAPIは派生物**。`app.ts` の openapi プラグインに `mapJsonSchema: { valibot: toJsonSchema }` を渡すと制約が文書に載る(渡さないとvalibotのルートは文書から丸ごと消える)。**OpenAPIからフォーム用スキーマを生成しない** — 既に手元にあるオブジェクトを作り直すだけになる
- OpenAPIのUIは `provider: 'swagger-ui'`(既定は `'scalar'`、`null` でUI無し)。`/openapi` で見る。ホスティングはしていない — リポジトリをprivateにするとFreeプランではGitHub Pagesが使えず、かつPro/Teamで公開できてもサイト自体は誰でも見られる(鍵をかけられるのはEnterprise Cloudのみ)ため
- Better Auth のうちフォームから叩く2本(`sign-up/email` / `sign-in/email`)は `apps/api/src/routes/auth.ts` で明示的に宣言し、残りはcatch-allで委譲する。宣言した側はElysiaがボディを読んでしまうので、`auth.handler` へは `new Request` で詰め直す(`content-length` は消す)。catch-allはリクエストボディを記述できないため、OpenAPIには宣言した2本しか出ない
- フォームは React Hook Form。制御コンポーネントにせず `register` の非制御で書く。**`useForm` に `defaultValues` を渡さない**(RHFはマウント時に default を DOM へ書き戻すため、ハイドレーション前に入力された値が消える。未指定なら逆に DOM から読む)。送信ボタンは `useHydrated()` が true になるまで disabled にする — Reactが繋がる前のクリックとEnterはネイティブGET送信になり、`register` が付ける `name` によって**パスワードがクエリ文字列に載る**
- **ハイドレーション待ちは自作しない。`@tanstack/react-router` の `useHydrated()` と `ClientOnly` を使う**(`useSyncExternalStore` で同じものを書けてしまうが車輪の再発明)。localStorageのようにサーバーが知り得ない値を読むコンポーネントは `ClientOnly` で包む。包んだ内側はハイドレーション後にしかマウントされないので、`useState(readStoredTheme)` のように描画中に読んでよい(`useTheme` がこれ)
- Reactに依存するフックは `apps/web/src/hooks/`、それ以外(外部との接続・純粋関数)は `apps/web/src/lib/`
- zodではなくvalibotなのは、better-authがzodに依存していてもクライアントバンドルには入らず純増になるため(gzip実測: zod 18.8KB / zod-mini 4.7KB / valibot 1.9KB / TypeBox 18.4KB)
- oxfmtは1回で「コード整形 + Tailwindクラスの並び替え(`sortTailwindcss`) + import整列(`sortImports`)」を行う。**`sortTailwindcss.stylesheet` にエントリCSSを指定しないと `@theme` のカスタムトークンが未知クラス扱いになり先頭に寄る**ので `.oxfmtrc.json` で指定している
- エディタは保存時にoxfmtで整形する(`.vscode/settings.json`)。`oxc.oxc-vscode` 拡張が必要で、これは推奨拡張として `.vscode/extensions.json` に入れてある(拡張自体はツールを同梱せず、プロジェクトのoxfmtを呼ぶ)。Prettier / Biome を既定フォーマッタにすると同じファイルが別ルールで整形されるため `unwantedRecommendations` に入れている。言語ごとの `editor.defaultFormatter` も明示している(グローバル設定に負けないようにするため)
- Tailwind v4は設定がCSS側にあるので、IntelliSenseに `tailwindCSS.experimental.configFile` でエントリCSSを教える。これが無いと `@theme` のトークンが補完・ホバーで認識されない
- commit前に `.githooks/pre-commit` が lint と format:check を実行する(`core.hooksPath` はpostinstallで設定。緊急時は `--no-verify`)
- 環境変数はリポジトリ直下の `.env` 1ファイルに集約する。`apps/api` は cwd が異なるため `--env-file=../../.env` で明示的に読み、`apps/web` は `vite.config.ts` の `envDir` で参照する。`.env` の空値は「未設定」として扱う(`??` ではなく `||` を使う)
- featureブランチ(例: `feature/1-monorepo-foundation`)で作業し、PR本文に `Refs #2` でIssueと紐付ける
- フェーズ順(基盤 → 認証 → ニュース取得 → サマライズ → 音声化)はIssue #2を正とする
- Neon / Cloudflare / Geminiの認証情報は未設定でもローカル起動とCIが通ることを維持する
- テストは `apps/api/test`(Vitest)、`apps/web/test`(Vitest + Testing Library、jsdom)、`e2e/`(Playwright)の3層。CIはジョブを分割して並列実行する(`.github/workflows/ci.yml`、共通セットアップは `.github/actions/setup`)
- E2Eのフォーム操作は素の `page.goto()` でよい(非制御 + 送信ボタンのdisabledで、Playwrightの待機だけで足りる)。`e2e/helpers.ts` の `gotoHydrated()` が要るのは、ReactのonClickのように**ハイドレーション前に等価な挙動が無く、Playwrightが待てる属性も無い**操作だけ(テーマ切替など)
