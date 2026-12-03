# LUMIA SPIRE 에셋과 참고 자료

이터널 리턴 세계관을 바탕으로 한 비공식 비상업용 팬게임입니다. Eternal Return 관련 캐릭터와 원본 아이콘은 © Nimble Neuron 및 각 권리자에 귀속됩니다. [공식 팬키트](https://playeternalreturn.com/fankit), [Nimble Neuron IP 사용 정책](https://support.playeternalreturn.com/hc/ko/articles/63456926675865).

## 공개 배포 확인

- GitHub Pages 공개 트리에는 이 프로젝트에서 제작한 초상·배경·카드 삽화와 라이선스를 동봉한 글꼴을 사용합니다. 로컬판의 팬키트 PNG, 이전 원본 초상 및 과거 Git 이력은 공개 트리에서 제외하고, 아이템은 게임의 자체 기호로 표시합니다. [공개 저장소](https://github.com/OZNONO/lumia-spire)

- 2026년 10월 29일 시행 정책은 팬키트를 제한적·비독점적으로 사용할 수 있도록 하며, 자체 창작과 비공식 표기를 요구합니다. 정책의 플랫폼 항목은 열거되지 않은 플랫폼의 사용 범위를 회사와 확인하도록 안내합니다. GitHub Pages에서 비상업 팬게임과 팬키트 아이콘을 제공할 수 있는 범위는 확인이 필요합니다. [최신 IP 사용 정책](https://support.playeternalreturn.com/hc/en-us/articles/63456926675865-Nimble-Neuron-IP-Usage-Policy-October-22nd-2026)
- 로컬 기준 태그 `v0.3.0`에는 DAK.GG 경유의 원본 전투 결과 초상 4종과 공식 패치노트에서 가져온 소비품 PNG 2종이 들어 있습니다. v0.4.0은 그 초상과 사용 중인 소비품 PNG를 교체했습니다. 첫 공개 시점의 파일뿐 아니라 공개 Git 이력에 남는 이전 버전도 검토합니다. 팬키트와 별개인 과거 원본의 재배포가 확인되지 않으면 로컬 기준 태그를 보존한 상태에서 공개용 기록을 준비합니다.
- 공식 팬키트, 패치노트, 도감의 접근 범위와 재배포 범위는 각각 확인합니다. 글꼴은 `art/fonts/`의 SIL OFL 1.1 사본을 함께 제공합니다. 모든 런타임 이미지는 로컬 파일을 사용합니다.

## v0.4.0 아이템과 삽화

- `src/items.js`는 원작 13.2.0 공개 도감에서 확인한 46개 고유 아이템 코드, 한국어·영어 이름, 등급, 분류, 주요 능력치, 확인한 고유 효과와 직접 조합 재료의 스냅샷입니다. 카드 게임의 효과와 유물 등급은 게임 데이터에 따로 정의했습니다. 대표 예는 `203503` 오토-암즈, `301305` 성수, `301324` 구급상자, `401403` 포스 코어입니다. 공식 패치노트와 개발자 자료를 함께 대조했습니다. [공식 아이템 데이터 모델](https://developer.eternalreturn.io/static/media/OpenAPI_EN_20261119.html), [공식 소비품 패치노트](https://playeternalreturn.com/posts/news/2132?hl=ko-KR), [공식 조합 패치노트](https://playeternalreturn.com/posts/news/2364?hl=ko-KR), [공개 도감의 성수 항목](https://dak.gg/er/items/301305)
- `art/icons/er-{코드}.png` 41개는 공식 팬키트의 `02. Ingame_Image` 아래 장비·무기·소비품·재료 폴더에서 이름을 확인해 가져왔습니다. 원작 도감에서는 이름과 아이템 정보를 대조했습니다. 바브드 블로섬, 호크 아이, 문스톤, 가시 발판, 전술 강화 모듈은 해당 아이콘을 확인하지 못해 게임 내 도형 기호를 사용합니다. [공식 팬키트](https://playeternalreturn.com/fankit)
- `art/jackie.webp`, `art/katja.webp`, `art/hyunwoo.webp`, `art/yuki.webp`는 게임용으로 새로 제작한 전신 일러스트입니다. 재키의 작업복, 카티야의 겨울 코트, 현우의 후드, 유키의 남색 겉옷을 묘사한 2×2 투명 아틀라스에서 분리했습니다. 다른 게임의 이미지를 생성 입력으로 사용하지 않았습니다.
- `art/cards/k-*.webp` 12종은 렌즈, 코트, 조준 위치, 장비와 조명 등을 소재로 한 별도 생성 아틀라스에서 분리했습니다. 카티야의 잿빛 사신, 조준 사격, 접근 금지, 정밀 조준은 원작에서 출발해 선택 버리기, 사격 준비와 관통을 쓰는 카드 규칙으로 재해석했습니다. [카티야 공식 출시 패치노트](https://playeternalreturn.com/posts/news/1765?hl=ko-KR)

## 기존 eternal-ascent에서 재사용

- `v0.3.0`의 `art/jackie.webp`와 `art/hyunwoo.webp` 출처는 DAK.GG가 제공한 13.2.0 전투 결과 초상입니다. [재키 원본](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Jackie_S000.png), [현우 원본](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Hyunwoo_S000.png).
- `art/icons/`의 재키 스킬, 무기군, 특수 재료 아이콘. 기존 기록에 명시된 공식 팬키트 파일입니다. 이 버전의 일부 장비와 소비품에는 공용 기호나 무기군 아이콘을 사용했습니다. [기존 에셋 기록](art/credits.txt).
- `art/school.webp`, `hospital.webp`, `alley.webp`, `factory.webp`, `forest.webp`, `port.webp`. 기존 프로젝트의 ImageGen 배경 아틀라스를 지역별로 분리했습니다.
- 기존 전투 UI의 문맥 툴팁 배치 방식을 가져와 새 카드, 상태 효과, 대상 지정 UI에 맞게 적용했습니다.

## 새 일러스트

모두 내장 ImageGen으로 생성하고, 아틀라스를 개별 WebP로 분리했습니다. 생성의 입력으로 다른 게임의 일러스트를 사용하지 않았습니다.

| 파일 | 게임에서의 용도 |
| --- | --- |
| `art/hen.webp`, `bat.webp`, `boar.webp`, `dog.webp`, `wolf.webp`, `bear.webp`, `mutant.webp`, `drone.webp`, `wick.webp` | 적과 보스 전장 일러스트 |
| `art/island.webp` | 루미아섬 탐사 지도 배경 |
| `art/cards/*.webp` | 카드의 계열별 일러스트 8종 |
| `art/hotel.webp`, `church.webp`, `archery.webp`, `pond.webp`, `warehouse.webp`, `uptown.webp` | 추가 지역 배경 6종 |

### 생성 프롬프트

**적과 보스**

> Original stylized-concept game asset for a Korean tactical roguelike, a single 3 columns by 3 rows sprite atlas on true transparent background. Nine separate sprites centered in equal square cells strictly with generous transparent space separating cells and surrounding each subject, never touching other cells. No ground or drop shadow, no backgrounds, no squares, letters, text, labels, borders, symbols or grid lines. Crisp painterly dark fantasy/anime hybrid rendering with readable silhouettes and neutral dusk lighting, organic unexaggerated anatomy. Subjects face left in three-quarter side view, full bodies and feet in frame. Top row: left wild dark red rooster with tail, middle airborne charcoal bat with spread wings, right heavy bristly brown wild boar with ivory tusks. Middle row: left wary rusty stray dog, middle grey wolf ready to pounce, right massive dark brown upright bear. Bottom row: left mutated pale wolf with muted violet veins, middle industrial guard drone on low four legs with amber sensor, right original fictional sinister gray-haired pale woman scientist with long charcoal and ivory lab coat and a violet sample flask in one hand, at rest, no gore. Stable centered 3 x 3 composition with margins around each. Each sprite independent.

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

- 전장과 손패의 시선 배치, 캐릭터에 붙는 상태 HUD, 카드 삽화와 효과의 위계, 장비 슬롯, 입력 피드백을 검토했습니다. [Slay the Spire](https://www.megacrit.com/press-kits/slay-the-spire/), [Darkest Dungeon II](https://www.darkestdungeon.com/darkest-dungeon-2/), [Hearthstone](https://hearthstone.blizzard.com/en-us/news/24244424), [Eternal Return](https://playeternalreturn.com/posts/news/2948), [Balatro](https://www.playbalatro.com/press-kit/).
- [카드 바탕 질감](art/cardstock.webp)은 내장 ImageGen으로 생성했습니다.

> A flat overhead macro material photograph, single perfectly square uniformly lit swatch of pale warm ivory pressboard card stock for a premium board game card. Subtle short paper fibers and a finely crosshatched hand-pressed texture, tiny irregular speckles, warm ivory and pale flax color, constant almost white midtones across the entire image. Matte flat surface, understated texture quiet enough to typeset small black rules on top, no props, no folds, no symbols, no type, no card outline, no borders, no vignette, no directional shading. Cardstock fills the entire frame edge to edge.

## 2장 확장

- 재키 카드 제목에는 Gmarket Sans Bold, 본문과 메뉴에는 Pretendard Variable, 전투 수치에는 Rajdhani Bold를 사용합니다. 글꼴과 SIL OFL 1.1 사본은 `art/fonts/`에 동봉했습니다. [Gmarket 서체](https://corp.gmarket.com/fonts/), [Pretendard 1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9), [Rajdhani](https://github.com/google/fonts/tree/main/ofl/rajdhani).
- `v0.3.0`은 구급상자와 컴뱃 에피네프린의 패치노트 아이콘을 사용했습니다. 특수 재료 아이콘은 기존 프로젝트에서 옮겨 온 팬키트 자산입니다. [이터널 리턴 1.29 패치노트](https://playeternalreturn.com/posts/news/2132?hl=ko-KR), [이터널 리턴 공식 팬키트](https://playeternalreturn.com/fankit).
- 오메가, 특수 재료, 제작 장비는 공식 자료를 참고해 카드 전투에 맞게 재설계했습니다. [이터널 리턴 8.0 패치노트](https://playeternalreturn.com/posts/news/2827?hl=ko-KR), [이터널 리턴 1.15 아이템 패치노트](https://playeternalreturn.com/posts/news/1728?hl=ko-KR), [이터널 리턴 10.0 아이템 패치노트](https://playeternalreturn.com/posts/news/3306?hl=ko-KR).
- `v0.3.0`의 카티야와 유키 초상은 기존 eternal-ascent 프로젝트에서 사용한 DAK.GG 경유 자산입니다. [카티야 원본](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Katja_S000.png), [유키 원본](https://cdn.dak.gg/assets/er/game-assets/13.2.0/CharResult_Yuki_S000.png).

### 2장 생성 에셋

내장 ImageGen으로 생성한 아틀라스를 WebP로 분리했습니다.

- 카드 삽화 12종은 `art/cards/`에 있습니다. 대상은 소멸 칼날, 신호탄, 봉합, 철선, 차폐판, 작업대, 갈고리, 주사기, 장갑, 회수 물자, 큰 칼날, 실험 기록입니다.
- 변이 멧돼지, 변이 박쥐, 정찰 로봇, 오메가, 경계 포탑과 변이 곰은 `art/mutboar.webp`, `art/mutbat.webp`, `art/sentry.webp`, `art/omega.webp`, `art/turret.webp`, `art/mutbear.webp`에 있습니다.
- 중앙 통제실, 격리 연구동과 지하 전력망은 `art/control.webp`, `art/research.webp`, `art/tunnel.webp`에 있습니다.

**카드 프롬프트**

> Original tactical roguelike game card illustrations, strictly 4 columns by 3 rows of twelve equal square cells, edge-to-edge grid with zero margins and no gutters or text, each cell entirely independent. Painterly realistic graphic novel, gritty materials, strong dark backgrounds and warm directional light, highly legible focused silhouette at thumbnail size, luminous highlights but not neon. Top row left to right: discarded chipped blade surrounded by ashes; a flare dart streaking away from an open gloved hand under crimson light; medical bench with bandage and steel needle, no gore; a single mechanical wire loop taut around jagged tree bark. Row two: orange sparks behind a heavy crossed steel riot shield; a bronze clamp wrench bracing a toothed cutter on a workshop bench; a gloved hand dragging a stained sharp hook through red light; two green ampoules in an injector chamber with kinetic streak. Row three: starkly lit scarred combat glove clenching a dark tendonless fist; pale feathers and a battered charcoal ration tin being salvaged; a broad sword edge arcing downward in an indigo stairwell; a wax seal and black clinical observation report scattered on a wet desk with absolutely no writing. No people, no graphics, no typography, no UI.

**적 프롬프트**

> Original dark tactical survival RPG transparent sprite atlas used as enemy sprites for a Korean island deckbuilder. Exactly 3 columns by 2 rows, six isolated full-body waist-and-feet character sprites, each safely insulated with generous transparent space from neighbors. All face left, neutral action-ready three-quarter view. Top row: mutated scarlet-brown wild boar with armor plates and tusks; agile pale gray mutant bat with dusty teal wings and angry face; tall dark metallic tripod scout robot with a single amber lamp. Bottom row: silhouette of an imposing horned white and dark alloy heavy autonomous field security robot with violet central sensor, boss enemy; rusted orange maintenance turret on metal insect legs; upright heavy mutant bear with black fur and split pale shoulder armor. Hand-painted realistic graphic-novel rendering, crisp faces and silhouettes, subtle muted cool rim light, no blood or gore, no floors or shadows, no backgrounds, no text, no panel lines. Genuine transparent background.

**전장 프롬프트**

> A single game environment atlas, three equal square illustrated scenes horizontally edge-to-edge, no borders or text or people. Dark atmospheric photoreal painterly style, believable Korean survival research complex, soft cool green-blue lights and amber emergency lights, stage-like horizontal ground where game sprites can stand. Left: underground central security control room with inactive monitors and a circular steel observation window, amber emergency lights, black teal machinery; center: a concrete Aglaia biomedical containment laboratory with empty glass pods and foggy cool green lights; right: an industrial power tunnel with black rail track, thick pipes and orange warning lamps across a broad flat concrete foreground. Each square independent. No trademarks or existing videogame visuals.
