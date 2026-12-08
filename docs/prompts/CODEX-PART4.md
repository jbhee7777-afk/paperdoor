# 4편(16~20장) 그림 일괄 주문 (Codex용)

이 저장소(PAPERDOOR, 2D 포인트 앤 클릭 방탈출 게임) 4편 「멈춘 결말」 다섯 장에 쓸 그림을 **한 번에 모두** 만드는 작업입니다. 코드와 기존 그림(1~3편)은 절대 건드리지 않습니다.

## 해야 할 일

1. 아래 목록의 그림을 **전부** 이미지 생성 도구(gpt-image 등)로 만든다. 프롬프트는 영어 그대로 쓴다.
2. 프롬프트 안의 `[STYLE]`, `[SHEET]`, `[TAIL]`은 아래 문장으로 바꿔 넣는다.
   - `[STYLE]` = `Same art style as the reference image: detailed hand-drawn storybook illustration, ink line art with slightly wobbly pen strokes, cross-hatching in the shadows, warm watercolor washes on textured paper.`
   - `[SHEET]` = `on a fully transparent background (if transparency is impossible: plain flat pure white background with nothing else), objects far apart and not touching, same art style as the reference (ink line, cross-hatching, watercolor).`
   - `[TAIL]` = `Landscape. Keep important objects away from the top and bottom edges. No people, no text, no letters, no numbers.`
3. **참고 그림(화풍 맞추기)**
   - 각 장의 `-01-` 그림: 3편 화풍 그림 `ref/style-part4.png`(저장소에서는 `docs/prompts/ref/style-part4.png`, 원본 `assets/rooms/bindery/bg/north.webp`)을 참고 이미지로 넣는다. 저장소가 없으면 함께 첨부된 그 그림을 쓴다. `style-part4-more.png`는 3편 다른 방 네 장 모음(색감 참고).
   - 그 장의 나머지 그림: 같은 장의 `-01-` 그림을 참고 이미지로 넣는다 (예: 16장은 `16-01-north.png`).
4. **편집 그림**(`[입력 그림: …]`이 붙은 것)은 그 입력 그림을 넣고 '그대로 두고 일부만 바꾸기' 편집을 한다. 구도·물건 위치가 입력과 똑같아야 한다.
5. 크기: 배경·확대 그림은 **가로 16:9에 가깝게**(1536x1024 이상). 게임에서 1600x900으로 자르므로 중요한 물건은 위아래 가장자리에서 떨어뜨린다. 캐릭터·소품 시트는 투명 배경 PNG.
6. 파일 이름은 목록의 이름 **그대로** PNG로 저장한다. 저장소에 올릴 수 있으면 `art-incoming/`에 넣어 커밋·푸시하고, 아니면 파일 이름이 보이게 한꺼번에 내려받을 수 있게 준다.
7. 그림에 글자·숫자·사람이 들어가거나, 프롬프트의 물건이 빠지면 다시 뽑는다.
8. **확대 그림은 일부러 비어 있다**(진자·바늘·물 높이·빛줄기 같은 움직이는 부분은 게임 코드가 그린다). 빈 받침에 물건을 채워 넣지 않는다.

---

## 16장 울림 공방 (노을빛 다락 악기 공방: 호두나무 갈색, 녹슨 금관, 초록 펠트, 따뜻한 노을)

### `16-01-north.png` — 배경
```
[STYLE] A NEW ROOM: a cozy attic workshop of a tiny instrument maker at sunset, walnut brown wood, tarnished brass, green felt, warm orange evening light from a small round window. Front view of a long workbench: on it a long narrow wooden box with a single string stretched along its top and a small movable wooden bridge (a monochord), an open ledger book, a metal rasp file, and a small brass bell with a visible crack. Tools hanging on the wall above. A small wooden drawer under the bench. [TAIL]
```

### `16-02-east.png` — 배경
```
[STYLE] Another wall of the same instrument workshop as the reference: a long horizontal wooden beam mounted on the wall with SIX hanging pendulums of clearly different lengths (from very short to very long, in mixed order), each pendulum ending in a small closed wooden box with a tiny latch. In the middle of the beam one heavier brass pendulum with a sliding weight. Behind the pendulums the wall has a painted vertical ruler with twelve evenly spaced notches. A small brass hook on the wall next to each box. [TAIL]
```

### `16-03-south.png` — 배경
```
[STYLE] Another wall of the same instrument workshop as the reference: a window seat with a fat tabby cat sleeping curled up in a wicker basket on a cushion, a wooden metronome on the window sill, the orange sunset outside. On the wall to the left a small round mouse hole near the floor with three small brass hooks screwed into the wall at different heights above it, and a wooden post standing between the hooks and the window. [TAIL]
```

### `16-04-west.png` — 배경
```
[STYLE] Another wall of the same instrument workshop as the reference: a round-topped wooden door. Above the door a carved wooden relief panel with three empty arched niches in a row. Beside the door frame three empty iron hooks at the same height for hanging bells. A coat stand with a tiny scarf. The door is closed. [TAIL]
```

### `16-05-west-open.png` — 편집
```
[입력 그림: 16-04-west.png] Edit this image. Keep everything exactly the same. Change only this: three brass bells (large, medium, small, left to right) now hang on the three hooks, and the door stands open with warm golden light pouring out. No text.
```

### `16-06-south-moved.png` — 편집
```
[입력 그림: 16-03-south.png] Edit this image. Keep everything exactly the same. Change only this: the wicker basket with the still sleeping cat has been lifted and set down a little to the left, and the cushion where it was is now empty. No text.
```

### `16-07-ttor.png` — 캐릭터
```
Character sheet, [SHEET] a small gentle cricket instrument tuner named Ttor: slender green-brown cricket body, wings with violin-like wood grain, long thin antennae like violin bows, tiny round glasses, a measuring-tape scarf. Full body, three poses side by side with big gaps: (1) sad, hoarse, a paw at its throat, eyebrows raised at the inner ends, (2) surprised, antennae up, (3) happy, singing with its mouth open and eyes closed. No text.
```

### `16-08-props.png` — 소품
```
Game prop sheet, [SHEET] three brass bells of clearly different sizes (large, medium, small) without clappers visible; one small brass bell with a crack; a paper cup with a string tied through its bottom; a small open wooden box, empty; a little pile of spilled screws; a wooden metronome body seen from the front WITHOUT its swinging arm; a tiny mouse blacksmith wearing a leather apron, holding out a small bell. No text.
```

### `16-09-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps, simple readable silhouettes: a metal rasp file, a paper cup with string, a spool of thread, a large brass bell, a medium brass bell, a small brass bell. No text.
```

### `16-10-zoom-relief.png` — 확대
```
[STYLE] Close-up of a carved wooden relief panel above a door: three empty arched niches in a row, smooth flat wood under each niche (empty space for carving). Warm sunset light. [TAIL]
```

### `16-11-zoom-ledger.png` — 확대
```
[STYLE] Close-up of an old open ledger book lying on a workbench, both pages blank cream paper with faint ruled lines, a pencil beside it. [TAIL]
```

### `16-12-zoom-pendulum.png` — 확대
```
[STYLE] Close-up of a wooden wall with a long horizontal wooden beam across the top and a painted vertical ruler with twelve evenly spaced notches on the left side. NOTHING hangs from the beam (empty). Warm light. [TAIL]
```

### `16-13-zoom-vise.png` — 확대
```
[STYLE] Close-up of a workbench corner with a small iron bench vise in the center, its jaws open and empty, wood shavings and brass filings around, a rasp file lying beside. [TAIL]
```

### `16-14-zoom-cat.png` — 확대
```
[STYLE] Close-up of the window sill: a fat tabby cat sleeping curled up in a wicker basket on the left, and on the right an empty flat spot on the sill (for a metronome). Orange sunset through the window. [TAIL]
```

### `16-15-zoom-wall.png` — 확대
```
[STYLE] Close-up of a workshop wall near the floor: a small round mouse hole at the right, three small brass hooks screwed into the wall at different heights on the left, and a vertical wooden post standing in the middle between them. Nothing else. [TAIL]
```

---

## 17장 너구리 저울 상점 (무게를 잃은 잡화점: 올리브 초록, 놋쇠, 낡은 나무)

### `17-01-north.png` — 배경
```
[STYLE] A NEW ROOM: a cluttered old general store where things have lost their weight, olive green walls, brass, worn wood, soft lamp light. Front view of the shop counter: on it a large brass pan balance with two empty pans, a wooden weight box with four round holes of different sizes (the second largest hole is empty, the other three hold brass weights), and an hourglass. Shelves behind the counter are half empty. [TAIL]
```

### `17-02-east.png` — 배경
```
[STYLE] Another wall of the same general store as the reference: many shop goods are floating and stuck against the ceiling as if weightless — jars, a teapot, a pair of boots, books, a cabbage, and one small round brass weight. The shelves below are empty. A short wooden step ladder that clearly cannot reach the ceiling, and a fishing rod leaning in the corner. [TAIL]
```

### `17-03-south.png` — 배경
```
[STYLE] Another wall of the same general store as the reference: a large steelyard balance — a long horizontal brass beam hanging from a chain, with a hook on the short end and ten evenly spaced notches along the long end. Next to it a heavy iron safe with a round dial, closed. On the wall a framed painting of a seesaw with a big bear sitting near the middle and a tiny mouse sitting at the far end, perfectly balanced. A small drawer cabinet. [TAIL]
```

### `17-04-west.png` — 배경
```
[STYLE] Another wall of the same general store as the reference: a wooden door with a brass pan-balance lock mounted above it (two small pans on a beam; the left pan holds an empty wooden bucket). Beside the door a shelf with two copper water jugs, one big and one small, and a stone water tank full of water. The door is closed. [TAIL]
```

### `17-05-east-landed.png` — 편집
```
[입력 그림: 17-02-east.png] Edit this image. Keep everything exactly the same. Change only this: all the floating goods have come down and now sit neatly on the shelves; the ceiling is empty. No text.
```

### `17-06-south-open.png` — 편집
```
[입력 그림: 17-03-south.png] Edit this image. Keep everything exactly the same. Change only this: the iron safe door is wide open, and the inside is empty. No text.
```

### `17-07-west-open.png` — 편집
```
[입력 그림: 17-04-west.png] Edit this image. Keep everything exactly the same. Change only this: the balance lock above the door is level and the door stands open with warm light beyond. No text.
```

### `17-08-guru.png` — 캐릭터
```
Character sheet, [SHEET] a raccoon shopkeeper named Guru: round glasses, striped apron, a necklace of abacus beads, bushy ringed tail. Full body, three poses side by side with big gaps: (1) worried, paws on cheeks, eyebrows raised at the inner ends, (2) surprised, (3) happy, proudly holding up a brass weight. No text.
```

### `17-09-props.png` — 소품
```
Game prop sheet, [SHEET] two identical golden crowns; nine identical gold coins; a small silver box with a ring on top; four brass cylinder weights of increasing size (small, medium, large, extra large); a lead fishing sinker on a line; a big copper water jug and a small copper water jug; an empty wooden bucket; a glass measuring cup with tick marks but no numbers; a brass clock weight (a heavy cylinder with a hook). No text.
```

### `17-10-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: a fishing rod, a lead sinker, a brass weight, a gold coin, a golden crown, a coil of strong rope, a heavy brass clock weight. No text.
```

### `17-11-zoom-balance.png` — 확대
```
[STYLE] Close-up of a large brass pan balance on a wooden counter, both pans empty and level, polished brass. [TAIL]
```

### `17-12-zoom-steelyard.png` — 확대
```
[STYLE] Close-up of a long horizontal brass steelyard beam hanging from a chain at the top center, an empty hook hanging on the short left end, ten evenly spaced notches along the long right part, nothing hanging on the notches. [TAIL]
```

### `17-13-zoom-tank.png` — 확대
```
[STYLE] Close-up of a stone water tank filled to the very brim, with a small spout on its front edge, and an empty glass measuring cup with tick marks (no numbers) standing under the spout. [TAIL]
```

### `17-14-zoom-jugs.png` — 확대
```
[STYLE] Close-up of a wooden shelf by a stone water tank: a big copper jug and a small copper jug, both empty, standing side by side, and an empty wooden bucket. [TAIL]
```

### `17-15-zoom-safe.png` — 확대
```
[STYLE] Close-up of the front of a heavy iron safe with a large round dial in the center (plain dial without numbers) and a brass handle. [TAIL]
```

---

## 18장 해시계 정원 (해가 멈춘 늦은 오후 정원: 잔디 초록, 테라코타, 물빛)

### `18-01-north.png` — 배경
```
[STYLE] A NEW ROOM: a walled garden in the late afternoon where the sun has stopped in the sky, lush green grass, terracotta, soft blue water colors. In the center a round stone sundial on a pedestal WITHOUT its triangular pointer (just a slot), twelve evenly spaced carved tick marks around the dial edge. Behind it a wooden garden gate covered and blocked by thick ivy. The sun hangs in the upper left sky. [TAIL]
```

### `18-02-east.png` — 배경
```
[STYLE] Another side of the same garden as the reference: a round stone pond full of water with lily pads, and to the right a long empty stone planter trough standing LOWER than the pond's water level, a green garden hose coiled on the grass between them. [TAIL]
```

### `18-03-south.png` — 배경
```
[STYLE] Another side of the same garden as the reference: a small glass greenhouse shelf with two hourglasses (one tall, one short), a clay pot with a closed flower bud, an open garden journal, a watering can. [TAIL]
```

### `18-04-west.png` — 배경
```
[STYLE] Another side of the same garden as the reference: a stone fountain made of three vertical glass tubes of clearly different widths (thin, medium, thick) standing in a row and connected at the bottom by one stone basin pipe, all three tubes empty. Beside it a big old tree with a wooden swing hanging from a branch on two ropes. [TAIL]
```

### `18-05-east-drained.png` — 편집
```
[입력 그림: 18-02-east.png] Edit this image. Keep everything exactly the same. Change only this: the pond is drained, showing a wet muddy bottom with a brass triangular sundial pointer lying in the mud, and the planter trough is now full of water; the hose runs from the pond over the rim into the trough. No text.
```

### `18-06-north-evening.png` — 편집
```
[입력 그림: 18-01-north.png] Edit this image. Keep everything exactly the same. Change only this: a brass triangular pointer now stands in the sundial and casts a shadow, the sky turns to a warm sunset, and the ivy has drawn back from the garden gate, which stands open. No text.
```

### `18-07-neuru.png` — 캐릭터
```
Character sheet, [SHEET] an old gentle tortoise gardener named Neuru: straw hat, a shell patterned like a sundial dial, small watering can. Full body, three poses side by side with big gaps: (1) tired and sad, eyebrows raised at the inner ends, (2) surprised, (3) happy, raising the watering can. No text.
```

### `18-08-props.png` — 소품
```
Game prop sheet, [SHEET] a brass triangular sundial pointer; a round brass pendulum bob; a coiled pendulum cord; a fully bloomed flower in a clay pot; a closed flower bud in a clay pot; a wilted drooping flower in a clay pot; a green garden hose; a round stone lid. No text.
```

### `18-09-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: a brass triangular sundial pointer, a green garden hose, a round brass pendulum bob, a pendulum cord, a finished pendulum (bob on a cord). No text.
```

### `18-10-zoom-sundial.png` — 확대
```
[STYLE] Top-down close-up of a round stone sundial face with twelve evenly spaced carved tick marks around the edge and an empty slot in the middle for the pointer. Grass around. [TAIL]
```

### `18-11-zoom-pond.png` — 확대
```
[STYLE] Side view close-up: a stone pond on the left full of water, and a lower empty stone trough on the right, a stretch of grass between them. No hose. [TAIL]
```

### `18-12-zoom-fountain.png` — 확대
```
[STYLE] Close-up of three empty vertical glass tubes of different widths (thin, medium, thick) standing on a stone base, connected at the bottom by a stone channel. A small carved flower mark on the stone frame beside the thin tube, a little below its top. [TAIL]
```

### `18-13-zoom-swing.png` — 확대
```
[STYLE] Close-up of a big tree branch at the top of the picture with an empty wooden beam bracket hanging from it, grass below, open sky. Nothing hangs from the bracket. [TAIL]
```

### `18-14-zoom-journal.png` — 확대
```
[STYLE] Close-up of an open garden journal on a wooden shelf, both pages blank cream paper, a pressed leaf in the gutter. [TAIL]
```

### `18-15-zoom-hourglass.png` — 확대
```
[STYLE] Close-up of a wooden greenhouse shelf with two empty round wooden hourglass stands side by side and a clay pot spot in the middle, soft green light through glass. [TAIL]
```

---

## 19장 색유리 공방 (색이 빠져 잿빛이 된 유리 공방: 회색 바탕, 빨간 새 포스터만 색이 남음)

### `19-01-north.png` — 배경
```
[STYLE] A NEW ROOM: a stained-glass workshop where all color has drained away — everything in soft grey tones like a pencil drawing with grey washes. Front view: a big arched window, and in front of it a large round empty stained-glass clock dial frame made of lead lines, with seven empty wedge-shaped segments in a ring. A glass prism sits on the window sill catching the light. [TAIL]
```

### `19-02-east.png` — 배경
```
[STYLE] Another wall of the same grey stained-glass workshop as the reference: a shelf of empty paint jars except three small pots (they look grey too), a wooden painter's palette, and a small brick glass furnace with a glowing grey mouth. Everything grey. [TAIL]
```

### `19-03-south.png` — 배경
```
[STYLE] Another wall of the same grey stained-glass workshop as the reference: a table with three flashlights, a large blank white wall used as a screen, and on the side wall a small framed poster of a bird that is the ONLY colored thing in the room: bright red. Everything else grey. [TAIL]
```

### `19-04-west.png` — 배경
```
[STYLE] Another wall of the same grey stained-glass workshop as the reference: a white door with a round clear crystal set in its center, a small simple heart shape painted on the door in cyan, and a long wooden rail on the floor in front of it holding three small mirrors on stands. Everything else grey. [TAIL]
```

### `19-05-north-color.png` — 편집
```
[입력 그림: 19-01-north.png] Edit this image. Keep everything exactly the same. Change only this: color returns to the whole room in warm vivid hues, and the round clock dial is now complete with seven glowing stained-glass segments in rainbow order (red, orange, yellow, green, blue, indigo, violet) going clockwise from the top. No text, no numbers.
```

### `19-06-west-open.png` — 편집
```
[입력 그림: 19-04-west.png] Edit this image. Keep everything exactly the same. Change only this: the crystal glows red and the door stands open with warm colorful light beyond. No text.
```

### `19-07-muji.png` — 캐릭터
```
Character sheet, [SHEET] a chameleon glass artist named Muji with a curled tail, a leather apron and tiny goggles on the head. Full body, three poses side by side with big gaps: (1) completely grey and sad, eyebrows raised at the inner ends, tail curled tight, (2) surprised, with only a few patches of color returning, (3) happy, full of bright rainbow colors, tail uncurled. No text.
```

### `19-08-props.png` — 소품
```
Game prop sheet, [SHEET] seven wedge-shaped stained-glass segments, one each in red, orange, yellow, green, blue, indigo and violet; the same seven wedges in plain grey; a glass triangular prism; three flashlights with red, green and blue glass lenses; a small round mirror on a wooden stand; three small paint pots of red, yellow and blue. No text.
```

### `19-09-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: a glass prism, a red flashlight, a green flashlight, a blue flashlight, a paintbrush, a grey glass wedge, a finished round stained-glass clock dial. No text.
```

### `19-10-zoom-dial.png` — 확대
```
[STYLE] Close-up of a large round empty lead-came frame for a stained-glass clock dial, seven empty wedge-shaped openings in a ring around a small center, grey tones, window light behind. [TAIL]
```

### `19-11-zoom-palette.png` — 확대
```
[STYLE] Close-up of a wooden painter's palette with six empty round wells, lying on a grey workbench next to a brush. Grey tones. [TAIL]
```

### `19-12-zoom-screen.png` — 확대
```
[STYLE] Close-up of a large blank white wall in a dim grey room, a wooden table edge along the bottom of the picture. The wall is empty and evenly lit. [TAIL]
```

### `19-13-zoom-rail.png` — 확대
```
[STYLE] Top-down close-up of a wooden floor board with a grid of faint square tiles (five columns, four rows), a window light patch entering from the left edge and a white door with a round crystal at the right edge. No mirrors on the board. Grey tones. [TAIL]
```

### `19-14-zoom-poster.png` — 확대
```
[STYLE] Close-up of a small framed poster on a grey wall showing one simple bright red bird in the middle of plain white paper. [TAIL]
```

---

## 20장 멈춘 시계탑 (책 한가운데의 오래된 시계탑 안: 남색 밤 → 새벽 분홍, 놋쇠 톱니)

### `20-01-north.png` — 배경
```
[STYLE] A NEW ROOM: the inside of an old clock tower at night, deep navy blue, brass and dark wood, starlight. Front view of the BACK of a huge round translucent clock face seen from inside the tower, with the big central axle of the hands; the clock face glass is empty and dark (no numbers, no colored glass). Wooden beams and a narrow stair. [TAIL]
```

### `20-02-east.png` — 배경
```
[STYLE] Another wall of the same clock tower as the reference: a gear room with large brass gears mounted on a wall board, two empty axle pegs where gears are missing, a crank wheel on the left and the clock-hand axle on the right, several loose brass gears of different sizes lying on the floor. [TAIL]
```

### `20-03-south.png` — 배경
```
[STYLE] Another wall of the same clock tower as the reference: an empty wooden bell frame with three empty hooks one above another, a thick rope hanging down beside two iron pulleys (one fixed to the ceiling beam, one loose on the floor), a big winding crank. [TAIL]
```

### `20-04-west.png` — 배경
```
[STYLE] Another wall of the same clock tower as the reference: a tall empty pendulum case with a glass door, and a small writing desk under a round window with a big old book lying open on its last page, which is blank. A candle on the desk. [TAIL]
```

### `20-05-north-dawn.png` — 편집
```
[입력 그림: 20-01-north.png] Edit this image. Keep everything exactly the same. Change only this: the clock face is now filled with glowing stained glass in rainbow colors seen from behind, soft pink dawn light streams through it. No text, no numbers.
```

### `20-06-west-dawn.png` — 편집
```
[입력 그림: 20-04-west.png] Edit this image. Keep everything exactly the same. Change only this: a brass pendulum now swings inside the case, pink dawn light fills the round window, and the open last page of the book is covered with neat handwritten lines (illegible scribble lines, not real letters). No real text.
```

### `20-07-ending.png` — 엔딩 그림
```
[STYLE] A wide warm scene at dawn: the outside of a tall storybook clock tower with its rainbow stained-glass clock face glowing, pink and gold sky, and at the tower's big window a happy crowd of small animal friends waving: a cricket with tiny glasses, a raccoon in an apron, a tortoise in a straw hat, a rainbow chameleon, a small mouse in a waistcoat, and a white paper crane flying above. [TAIL]
```

### `20-08-jjaekkak.png` — 캐릭터
```
Character sheet, [SHEET] a small mouse clock-tower keeper named Jjaekkak: a navy waistcoat with brass buttons, a pocket watch on a chain, a little brass key on its belt. Full body, three poses side by side with big gaps: (1) worried, eyebrows raised at the inner ends, holding a stopped pocket watch, (2) surprised, (3) happy, waving. No text.
```

### `20-09-props.png` — 소품
```
Game prop sheet, [SHEET] five brass gears: two small, two medium, one large, all with clearly visible teeth; an iron pulley wheel with a hook; a brass pendulum with a long rod; the three brass bells hanging on short leather straps; a heavy brass clock weight on a rope. No text.
```

### `20-10-zoom-gears.png` — 확대
```
[STYLE] Close-up of a wooden wall board in a clock tower with a crank gear on the left, the clock-hand gear on the right, and two empty brass axle pegs between them. Nothing on the pegs. [TAIL]
```

### `20-11-zoom-pulley.png` — 확대
```
[STYLE] Close-up of a ceiling beam with an empty iron hook, a winding crank on the right wall, and an empty floor area below. No rope, no pulleys. [TAIL]
```

### `20-12-zoom-lastpage.png` — 확대
```
[STYLE] Close-up of a big old book open on a desk, the right page is its last page and it is blank cream paper with a decorative border of small empty frames around the edge; candle light. [TAIL]
```

### `20-13-zoom-clockback.png` — 확대
```
[STYLE] Close-up from inside a clock tower of the back of a huge round translucent clock face, empty dark glass with twelve faint frame ribs, and the central axle without any hands. [TAIL]
```

---

## 참고
- 게임 설계: `docs/PART4_DESIGN.md`
- 올라온 그림은 Claude가 자르기·배경 지우기·배치를 한다. 1~3편 파일은 바꾸지 않는다.
- 모두 합쳐 72장: 16장 15 · 17장 15 · 18장 15 · 19장 14 · 20장 13.
