# Mood Galaxy Handoff

## 現在の状態

- `/Users/koukisaitou/Documents/Codex/2026-06-03/spotify-api/mood-galaxy` から、このプロジェクトへ移行済み
- Spotify未接続のモック版を実装済み
- フルスクリーンCanvasで銀河ビューを描画
- `Recent / Top / Playlists` の表示モード切替あり
- 星をクリックすると曲情報パネルが更新される
- `Zoom / Rotation / Glow` の調整UIあり
- Browserで `http://127.0.0.1:4173/` を表示確認済み
- 移行後、このプロジェクトでは `http://127.0.0.1:4175/` で表示確認済み
- プレビュー画像を `outputs/mood-galaxy-preview.png` に保存済み

## 今回の確認

- `4173` は既存のPythonサーバーが使用中だったため触らず、`4175` で確認
- 初期表示で `Mood Galaxy`、`Recently Played`、`Midnight Transit` が表示されることを確認
- `Top` に切り替えると `Solar Mode` / `18 top tracks` へ更新されることを確認
- `Playlists` に切り替えると `Night Drive` / `9 playlist constellations` へ更新されることを確認
- Canvasは `1280x720` 表示、内部解像度 `2560x1440` で生成されることを確認

## 実装ファイル

- `index.html`: アプリのHTML
- `src/mockData.js`: Spotify未接続用モックデータ
- `src/main.js`: Canvas描画、星選択、UI操作
- `src/styles.css`: フルスクリーンUIとレスポンシブスタイル
- `PROJECT_BRIEF.md`: 要件整理

## 次に進むなら

1. 見た目と操作感を確認する
2. 良ければSpotify Developer Dashboardでアプリを作成する
3. Redirect URIを決める
4. Authorization Code with PKCEを実装する
5. モックデータをSpotify APIレスポンスへ差し替える

## Spotify API候補

- `GET /me/player/recently-played`
- `GET /me/top/tracks`
- `GET /me/playlists`
- `GET /playlists/{playlist_id}/tracks`

## 注意

- まずはメタデータ可視化に絞る
- 再生制御は後回し
- アルバムアートを使う場合は原形を保ち、Spotifyリンクと帰属表示を入れる
