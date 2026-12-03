# LUMIA SPIRE 에셋과 참고 자료

이터널 리턴 세계관을 바탕으로 한 비공식 비상업용 팬게임입니다. Eternal Return 관련 캐릭터와 원본 아이콘은 © Nimble Neuron 및 각 권리자에 귀속됩니다. [공식 팬키트](https://playeternalreturn.com/fankit), [Nimble Neuron IP 사용 정책](https://support.playeternalreturn.com/hc/ko/articles/63456926675865).

## 공개 배포 확인

- 공개 배포 파일은 로컬 개발본과 별도로 검수합니다. 이번에 복구한 원본 에셋은 로컬 개발본에 적용했으며, 공개 이력에 포함할 때 파일별 재배포 범위를 확인해야 합니다. [공개 저장소](https://github.com/OZNONO/lumia-spire)

- 2026년 10월 29일 시행 정책은 팬키트를 제한적·비독점적으로 사용할 수 있도록 하며, 자체 창작과 비공식 표기를 요구합니다. 정책의 플랫폼 항목은 열거되지 않은 플랫폼의 사용 범위를 회사와 확인하도록 안내합니다. GitHub Pages에서 비상업 팬게임과 팬키트 아이콘을 제공할 수 있는 범위는 확인이 필요합니다. [최신 IP 사용 정책](https://support.playeternalreturn.com/hc/en-us/articles/63456926675865-Nimble-Neuron-IP-Usage-Policy-October-22nd-2026)
- 로컬 기준 태그 `v0.3.0`에는 DAK.GG 경유의 원본 전투 결과 초상 4종과 공식 패치노트에서 가져온 소비품 PNG 2종이 들어 있습니다. 현재 소비품은 팬키트의 이미지에 연결되어 있습니다. 배포 파일과 공개 Git 이력에 들어갈 자료를 함께 확인합니다.
- 공식 팬키트, 패치노트, 도감의 접근 범위와 재배포 범위는 각각 확인합니다. 글꼴은 `art/fonts/`의 SIL OFL 1.1 사본을 함께 제공합니다. 모든 런타임 이미지는 로컬 파일을 사용합니다.

## 실험체와 적 원본

- 재키, 카티야, 현우, 유키는 `v0.3.0`에서 쓰던 전투 결과 초상을 그대로 복구했습니다. 같은 파일을 `eternal-ascent/art`에서도 확인할 수 있습니다. [재키](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Jackie_S000.png) · [카티야](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Katja_S000.png) · [현우](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Hyunwoo_S000.png) · [유키](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Yuki_S000.png)
- `art/omega.webp`와 `art/wick.webp`는 공식 팬키트 `01. Character / 9997. Alpha & Omega / Omega.png`와 `01. Character / 9999. Dr. Wickeline / Wickeline.png`입니다. 투명 여백을 정리하고 비율을 유지해 WebP로 저장했습니다. [공식 팬키트](https://playeternalreturn.com/fankit)
- 일반 야생동물 6종과 변이체 4종은 공식 팬키트 `01. Character / 9996. Wild Animal`의 단독 투명 초상입니다. 닭 002, 박쥐 004, 들개 006, 멧돼지 008, 늑대 010, 곰 012, 변이 박쥐 016, 변이 멧돼지 020, 변이 늑대 022, 변이 곰 024를 사용합니다. [공식 팬키트](https://playeternalreturn.com/fankit)
- 공장 경비 드론과 정찰 로봇에는 팬키트 `02. Ingame_Image / 04. Summon`의 `002. Recon Drone.png`와 `003. EMP Drone.png`를 각각 사용합니다. 경계·보조 포탑에는 공식 시즌 7 로드맵의 방어 터렛 장면 `01-06.gif`에서 터렛과 원형 받침을 잘라 사용합니다. [공식 팬키트](https://playeternalreturn.com/fankit) · [시즌 7 로드맵](https://event.playeternalreturn.com/2025/ER/S7___RoadMap?hl=ko-KR)

## 아이템과 카드 삽화

- `src/items.js`는 원작 13.2.0 공개 도감에서 확인한 46개 고유 아이템 코드, 한국어·영어 이름, 등급, 분류, 주요 능력치, 확인한 고유 효과와 직접 조합 재료의 스냅샷입니다. 카드 게임의 효과와 유물 등급은 게임 데이터에 따로 정의했습니다. 대표 예는 `203503` 오토-암즈, `301305` 성수, `301324` 구급상자, `401403` 포스 코어입니다. 공식 패치노트와 개발자 자료를 함께 대조했습니다. [공식 아이템 데이터 모델](https://developer.eternalreturn.io/static/media/OpenAPI_EN_20261119.html), [공식 소비품 패치노트](https://playeternalreturn.com/posts/news/2132?hl=ko-KR), [공식 조합 패치노트](https://playeternalreturn.com/posts/news/2364?hl=ko-KR), [공개 도감의 성수 항목](https://dak.gg/er/items/301305)
- `art/icons/er-{코드}.png` 46개는 원작 아이콘입니다. 전술 강화 모듈을 포함한 42개는 공식 팬키트의 `02. Ingame_Image`에서 가져왔습니다. 바브드 블로섬 `203305`, 호크 아이 `205307`, 문스톤 `401301`, 가시 발판 `502201`은 DAK.GG 공개 도감이 제공하는 13.2.0 원본 파일입니다. [공식 팬키트](https://playeternalreturn.com/fankit) · [공개 아이템 도감](https://dak.gg/er/items)
- 카드 일러스트는 재키와 공용 카드의 `art/cards/jackie/<카드 ID>.webp`, 카티야 전용 카드의 `art/cards/katja/<카드 ID>.webp`에 저장합니다. 파일 이름은 대소문자를 포함해 카드 ID와 일치하며 기본 카드와 강화 카드가 같은 그림을 사용합니다. 기존 32장의 공용 그림은 이전 커밋에서 확인할 수 있습니다.
- 새 합성에는 기존 전장과 카드 삽화, 기본 초상, 팬키트의 기술·장비·아이템 이미지를 사용했습니다. 카티야의 기술 소재 5종은 기존 `eternal-ascent/art/icons/katja-{e,q,r,t,w}.png`의 공식 팬키트 파일입니다. 연참, 전기톱 살인마, 조준 사격, 접근 금지 등은 원작의 무기와 동작을 참고했습니다. [공식 팬키트](https://playeternalreturn.com/fankit) · [재키 패치노트](https://playeternalreturn.com/posts/news/2828?hl=ko-KR) · [카티야 출시 패치노트](https://playeternalreturn.com/posts/news/1765?hl=ko-KR)
- 공식 에셋을 넣은 카드는 91장입니다. 톱니 상처, 신호탄, 실험 후유증, 도탄, 불발탄은 기존 일러스트나 전장에 직접 그린 궤적, 신호, 표식 등을 더했습니다. 합성본에도 위 공개 배포 확인 항목의 사용 조건이 적용됩니다.

## 기존 eternal-ascent에서 재사용

- `art/icons/`의 재키 스킬, 무기군, 특수 재료 아이콘. 기존 기록에 명시된 공식 팬키트 파일입니다. [기존 에셋 기록](art/credits.txt).
- `art/school.webp`, `hospital.webp`, `alley.webp`, `factory.webp`, `forest.webp`, `port.webp`. 기존 프로젝트의 ImageGen 배경 아틀라스를 지역별로 분리했습니다.
- 기존 전투 UI의 문맥 툴팁 배치 방식을 가져와 새 카드, 상태 효과, 대상 지정 UI에 맞게 적용했습니다.

## 새 일러스트

모두 내장 ImageGen으로 생성하고, 아틀라스를 개별 WebP로 분리했습니다. 생성의 입력으로 다른 게임의 일러스트를 사용하지 않았습니다.

| 파일 | 게임에서의 용도 |
| --- | --- |
| `art/island.webp` | 루미아섬 탐사 지도 배경 |
| 초기 카드 아틀라스 | 기존 카드 일러스트 합성에 사용한 계열별 소재 8종 |
| `art/hotel.webp`, `church.webp`, `archery.webp`, `pond.webp`, `warehouse.webp`, `uptown.webp` | 추가 지역 배경 6종 |

### 생성 프롬프트

**섬 지도**

> A single raster game UI background, landscape 3:2. An unlabeled orthographic survey map of an imaginary rugged Korean island in a dark ocean, with one principal forested island that fills the image and a few offshore rocks. Fine cartographic contour lines, muted dark desaturated evergreen and dusty jade water, scattered pale roads and little settlements, and woodcut-print texture. Nighttime explorer's survey map, richly illustrated but subdued to support bright clickable game controls over it. Absolutely no typography, lettering, symbols, labels, pins, grid or borders. Centered composition. Original design, no existing geographic layout or game map.

**카드**

> Original raster illustration atlas for a Korean dark tactical deckbuilder. One image, strict edge-to-edge 4 columns × 2 rows equal rectangular panels, clear straight cell boundaries, every panel is separate artwork. No margins, no grid lines, no text, symbols, UI or borders. Painterly hand-illustrated graphic novel style with brush texture and crisp focal silhouettes, realistic materials, very legible thumbnail compositions, dark desaturated colors with lively light accents. Top row left to right: close-up steel knife mid slash with amber sparks; layered crossed steel blades and two crimson arc trails; heavy impact-resistant forearm gauntlet raised to guard with blue sparks; yellow-lit open rugged tactical supply case and paper bandages. Bottom row left to right: rust-red industrial chainsaw toothed bar moving through sparks; fragile glass vial of ruby liquid with floating red liquid droplets, symbolic and non-gory; gloved hand clutching a green-tinted adrenaline vial with yellow diagonal kinetic streak; dynamic dark boot stepping off a concrete ledge in teal rain with debris and orange rim light. All eight subjects large and centered in their own panel, distinct accents and no clipping of focal object at the cell boundary.

**추가 전장**

> A single original raster environment atlas for an atmospheric Korean survival tactics game. Exactly six square panels, strict 3 columns by 2 rows with equal edge-to-edge cells and no borders, text, logos, figures, figures' silhouettes, or monsters. Each separate scene has readable unobstructed bottom foreground for a 2D combat overlay, eye-level perspective, natural slate green/blue atmosphere, overcast dusk, realistic textures and fine painterly environmental storytelling. Top row: Left abandoned coastal resort hotel lobby with a broad circular reception and atrium stairs, dusty teal slate and warm pockets of light. Middle derelict stone church nave with broken stained glass and dark pews flanking open floor. Right forest-edge archery practice field with distant mossy targets and empty grassy foreground. Bottom row: Left sheltered dark green freshwater pond and wooden boardwalk with water lilies, rain-damp and misty. Middle abandoned warehouse with stacks of rough wooden crates flanking a spacious concrete aisle and cold lights. Right hillside Korean residential district with an empty cobblestone cul-de-sac and neglected fenced gardens, distant rocky shore. All six are original settings. Consistent understated color grade, realism and sense of depth.

## 설계 참고

- 에너지와 카드 순환, 전투 보상, 분기 경로는 Slay the Spire 1의 장르 문법을 참고했습니다. [Mega Crit 공식 자료와 출시 트레일러](https://www.megacrit.com/press-kits/slay-the-spire/), [공식 Steam 페이지](https://store.steampowered.com/app/646570/Slay_the_Spire/).
- 전장 위 상태 아이콘 표현은 Darkest Dungeon II의 토큰 표시를 참고했습니다. [Red Hook Studios 공식 Steam 페이지](https://store.steampowered.com/app/1940340/Darkest_Dungeon_II/).
- 재키의 피의 축제와 연참, 아드레날린, 습격, 전기톱 살인마를 카드와 전투 자원으로 재해석했습니다. [이터널 리턴 1.0 실험체 패치노트](https://playeternalreturn.com/posts/news/1280?hl=ko-KR), [재키 개편 패치노트](https://playeternalreturn.com/posts/news/2828?hl=ko-KR).
- 야생동물, 위클라인의 패턴 변화, 미스릴 장비 등은 공식 자료를 참고하고 카드 전투에 맞춰 판정을 새로 설계했습니다. [야생동물과 지역 목표](https://playeternalreturn.com/posts/news/1281?hl=en-US), [위클라인 8.1 패치노트](https://playeternalreturn.com/posts/news/2852?hl=ko-KR), [장비 및 고유 장착 효과](https://playeternalreturn.com/posts/news/2867?hl=ko-KR).

## UI 개편

- v0.4.1은 Mega Crit의 출시 트레일러와 Steam 스크린샷에서 적 머리 위 행동 예고, 체력 아래 상태 표시, 양쪽 카드 더미, 부채꼴 손패, 보상 카드·상점·지도 배치를 참고했습니다. 게임의 화면과 아이콘은 기존 루미아 스파이어의 자산과 스타일을 사용합니다. [출시 트레일러](https://www.youtube.com/watch?v=9SZUtyYSOjQ) · [공식 Steam 스크린샷](https://store.steampowered.com/app/646570/Slay_the_Spire/)
- 전장과 손패의 시선 배치, 캐릭터에 붙는 상태 HUD, 카드 삽화와 효과의 위계, 장비 슬롯, 입력 피드백을 검토했습니다. [Slay the Spire](https://www.megacrit.com/press-kits/slay-the-spire/), [Darkest Dungeon II](https://www.darkestdungeon.com/darkest-dungeon-2/), [Hearthstone](https://hearthstone.blizzard.com/en-us/news/24244424), [Eternal Return](https://playeternalreturn.com/posts/news/2948), [Balatro](https://www.playbalatro.com/press-kit/).
- [카드 바탕 질감](art/cardstock.webp)은 내장 ImageGen으로 생성했습니다.

> A flat overhead macro material photograph, single perfectly square uniformly lit swatch of pale warm ivory pressboard card stock for a premium board game card. Subtle short paper fibers and a finely crosshatched hand-pressed texture, tiny irregular speckles, warm ivory and pale flax color, constant almost white midtones across the entire image. Matte flat surface, understated texture quiet enough to typeset small black rules on top, no props, no folds, no symbols, no type, no card outline, no borders, no vignette, no directional shading. Cardstock fills the entire frame edge to edge.

## 2장 확장

- 재키 카드 제목에는 Gmarket Sans Bold, 본문과 메뉴에는 Pretendard Variable, 전투 수치에는 Rajdhani Bold를 사용합니다. 글꼴과 SIL OFL 1.1 사본은 `art/fonts/`에 동봉했습니다. [Gmarket 서체](https://corp.gmarket.com/fonts/), [Pretendard 1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9), [Rajdhani](https://github.com/google/fonts/tree/main/ofl/rajdhani).
- `v0.3.0`은 구급상자와 컴뱃 에피네프린의 패치노트 아이콘을 사용했습니다. 특수 재료 아이콘은 기존 프로젝트에서 옮겨 온 팬키트 자산입니다. [이터널 리턴 1.29 패치노트](https://playeternalreturn.com/posts/news/2132?hl=ko-KR), [이터널 리턴 공식 팬키트](https://playeternalreturn.com/fankit).
- 오메가, 특수 재료, 제작 장비는 공식 자료를 참고해 카드 전투에 맞게 재설계했습니다. [이터널 리턴 8.0 패치노트](https://playeternalreturn.com/posts/news/2827?hl=ko-KR), [이터널 리턴 1.15 아이템 패치노트](https://playeternalreturn.com/posts/news/1728?hl=ko-KR), [이터널 리턴 10.0 아이템 패치노트](https://playeternalreturn.com/posts/news/3306?hl=ko-KR).

### 2장 생성 에셋

내장 ImageGen으로 생성한 아틀라스를 WebP로 분리했습니다.

- 당시 카드 삽화 12종 중 소멸 칼날, 신호탄, 봉합, 철선, 차폐판, 작업대, 갈고리, 주사기, 장갑, 회수 물자, 큰 칼날, 실험 기록을 카드 합성 소재로 재사용했습니다.
- 중앙 통제실, 격리 연구동과 지하 전력망은 `art/control.webp`, `art/research.webp`, `art/tunnel.webp`에 있습니다.

**카드 프롬프트**

> Original tactical roguelike game card illustrations, strictly 4 columns by 3 rows of twelve equal square cells, edge-to-edge grid with zero margins and no gutters or text, each cell entirely independent. Painterly realistic graphic novel, gritty materials, strong dark backgrounds and warm directional light, highly legible focused silhouette at thumbnail size, luminous highlights but not neon. Top row left to right: discarded chipped blade surrounded by ashes; a flare dart streaking away from an open gloved hand under crimson light; medical bench with bandage and steel needle, no gore; a single mechanical wire loop taut around jagged tree bark. Row two: orange sparks behind a heavy crossed steel riot shield; a bronze clamp wrench bracing a toothed cutter on a workshop bench; a gloved hand dragging a stained sharp hook through red light; two green ampoules in an injector chamber with kinetic streak. Row three: starkly lit scarred combat glove clenching a dark tendonless fist; pale feathers and a battered charcoal ration tin being salvaged; a broad sword edge arcing downward in an indigo stairwell; a wax seal and black clinical observation report scattered on a wet desk with absolutely no writing. No people, no graphics, no typography, no UI.

**전장 프롬프트**

> A single game environment atlas, three equal square illustrated scenes horizontally edge-to-edge, no borders or text or people. Dark atmospheric photoreal painterly style, believable Korean survival research complex, soft cool green-blue lights and amber emergency lights, stage-like horizontal ground where game sprites can stand. Left: underground central security control room with inactive monitors and a circular steel observation window, amber emergency lights, black teal machinery; center: a concrete Aglaia biomedical containment laboratory with empty glass pods and foggy cool green lights; right: an industrial power tunnel with black rail track, thick pipes and orange warning lamps across a broad flat concrete foreground. Each square independent. No trademarks or existing videogame visuals.
