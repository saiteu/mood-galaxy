# Mood Galaxy

Spotify APIと連携して、自分の音楽履歴やプレイリストを美しい銀河として可視化するアプリ。

## 目的

- 最近聴いた曲、トップ曲、プレイリストを星・星雲・軌道として表現する
- Spotify接続前でも、モックデータで世界観と操作感を判断できる
- 見た目が良ければ、Authorization Code with PKCEでSpotify認証とAPI接続へ進む

## 表現ルール

- 曲: 銀河内の星
- アーティスト: 星の色味やクラスタ
- プレイリスト: 銀河モードの切り替え
- 最近聴いた曲: 軌道の内側から外側へ流れる時間感
- トップ曲: 明るく大きい恒星
- アルバムアート: 詳細パネルのビジュアルと、星のテクスチャの元情報

## First Mock Scope

- Spotify未接続のモックデータで動く
- 画面全体に広がるインタラクティブな銀河ビュー
- 星のホバー、クリック、フォーカス表示
- 曲情報パネルを表示
- 表示モード切替: Recently Played / Top Tracks / Playlists
- ズーム、回転、密度の調整
- Spotify連携に進む前に、視覚的な期待値を確認する

## Spotify API Notes

- OAuthはAuthorization Code with PKCEを使う
- 最初に使う候補:
  - `GET /me/player/recently-played`
  - `GET /me/top/tracks`
  - `GET /me/playlists`
  - `GET /playlists/{playlist_id}/tracks`
- アルバムアートは原形を保ち、Spotifyリンクと帰属表示を入れる
- 再生制御は後回し。まずはメタデータの可視化に絞る

## 次の判断

1. モック銀河の見た目が「ワクワクする」か
2. 曲を探す/眺める/選ぶ操作が気持ちいいか
3. Spotify認証とAPI接続へ進むか
