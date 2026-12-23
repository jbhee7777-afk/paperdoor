# 5편(21~25장) 그림 일괄 주문 (Codex용)

이 저장소(PAPERDOOR, 2D 포인트 앤 클릭 방탈출 게임) 5편 「지워진 이름」 다섯 장에 쓸 그림을 **한 번에 모두** 만드는 작업입니다. 코드와 기존 그림(1~4편)은 절대 건드리지 않습니다.

## 해야 할 일

1. 아래 목록의 그림을 **전부** 이미지 생성 도구(gpt-image 등)로 만든다. 프롬프트는 영어 그대로 쓴다.
2. 프롬프트 안의 `[STYLE]`, `[SHEET]`, `[TAIL]`은 아래 문장으로 바꿔 넣는다.
   - `[STYLE]` = `Same art style as the reference image: detailed hand-drawn storybook illustration, ink line art with slightly wobbly pen strokes, cross-hatching in the shadows, warm watercolor washes on textured paper.`
   - `[SHEET]` = `on a fully transparent background (if transparency is impossible: plain flat pure white background with nothing else), objects far apart and not touching, same art style as the reference (ink line, cross-hatching, watercolor).`
   - `[TAIL]` = `Landscape. Keep important objects away from the top and bottom edges. No people, no text, no letters, no numbers.`
3. **참고 그림(화풍 맞추기)**
   - 각 장의 `-01-` 그림: 기준 화풍 그림 `ref/style-part4.png`(저장소에서는 `docs/prompts/ref/style-part4.png`, 원본 `assets/rooms/bindery/bg/north.webp`)을 참고 이미지로 넣는다. 저장소가 없으면 함께 첨부된 그 그림을 쓴다. `style-part4-more.png`는 3편 다른 방 네 장 모음(색감 참고).
   - 그 장의 나머지 그림: 같은 장의 `-01-` 그림을 참고 이미지로 넣는다 (예: 21장은 `21-01-north-summer.png`).
4. **편집 그림**(`[입력 그림: …]`이 붙은 것)은 그 입력 그림을 넣고 '그대로 두고 일부만 바꾸기' 편집을 한다. 구도·물건 위치가 입력과 똑같아야 한다.
5. 크기: 배경·확대 그림은 **가로 16:9에 가깝게**(1536x1024 이상). 게임에서 1600x900으로 자르므로 중요한 물건은 위아래 가장자리에서 떨어뜨린다. 캐릭터·소품 시트는 투명 배경 PNG.
6. 파일 이름은 목록의 이름 **그대로** PNG로 저장한다. 저장소에 올릴 수 있으면 `art-part5` 브랜치의 `art-incoming/` 폴더에 넣어 커밋·푸시하고, 아니면 파일 이름이 보이게 한꺼번에 내려받을 수 있게 준다.
7. 그림에 글자·숫자·사람이 들어가거나, 프롬프트의 물건이 빠지면 다시 뽑는다.
8. **확대 그림은 일부러 비어 있다**(진자·바늘·물 높이·빛줄기 같은 움직이는 부분은 게임 코드가 그린다). 빈 받침에 물건을 채워 넣지 않는다.

---

## 21장 두 계절 오두막 (같은 오두막의 옛날 여름 / 지금 겨울. 여름은 꿀빛·풀빛, 겨울은 푸른 눈빛과 난로 불빛)

### `21-01-north-summer.png` — 배경
```
[STYLE] A NEW ROOM: inside a small log cabin in a forest, SUMMER, decades ago when everything is new. A large window with open wooden shutters in the middle, bright honey sunlight falling on a square patch of bare earth in the wooden floor under the window, a high ceiling with a closed attic hatch above it, fresh pale wood, wild flowers in a jar, a cup standing on the window sill. [TAIL]
```

### `21-02-east-summer.png` — 배경
```
[STYLE] Another wall of the same summer cabin as the reference: an open back door under deep eaves, rainwater dripping from the edge of the eaves onto the flat ground, a slim young oak sapling in a wooden tub beside the door with a blank wall of evenly spaced horizontal planks behind it, garden tools. [TAIL]
```

### `21-03-south-summer.png` — 배경
```
[STYLE] Another wall of the same summer cabin as the reference: a clean stone fireplace without fire, a kitchen shelf with a loaf of bread, a jug of milk and a honey jar, a glass bottle of oil, a sheet of wrapping paper, an empty wooden chest with its lid open on the floor beside the fireplace. [TAIL]
```

### `21-04-west-summer.png` — 배경
```
[STYLE] Another wall of the same summer cabin as the reference: a heavy round-topped STONE door with three empty sockets (one round, one long and thin, one keyhole), a new workbench with carpentry tools, a stone box with a thin crack on the floor. The dark corner beside the door is damp and shady. [TAIL]
```

### `21-05-north-winter.png` — 편집
```
[입력 그림: 21-01-north-summer.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: it is now WINTER many decades later: the wood is old, grey and worn, snow lies outside the window, cold blue daylight, the flowers are dry stalks, cobwebs in the corners. The patch of earth is bare. The attic hatch is still closed. No text.
```

### `21-06-east-winter.png` — 편집
```
[입력 그림: 21-02-east-summer.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: it is now WINTER many decades later: old grey wood, deep snow outside, icicles on the eaves, the sapling has become a thick old oak trunk in the same spot, a few planks of the wall are loose. No text.
```

### `21-07-south-winter.png` — 편집
```
[입력 그림: 21-03-south-summer.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: it is now WINTER many decades later: old worn wood, a warm fire burns in the fireplace, the shelf is empty and dusty, the wooden chest is old and closed, a stack of cut firewood with one large log end facing us stands beside the fireplace, a wall calendar box with a lock hangs on the wall. No text.
```

### `21-08-west-winter.png` — 편집
```
[입력 그림: 21-04-west-summer.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: it is now WINTER many decades later: moss and frost on the stone door, an old worn workbench with an armchair and a blanket beside it, the cracked stone box is still closed. No text.
```

### `21-09-north-winter-tree.png` — 편집
```
[입력 그림: 21-05-north-winter.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: a big old oak tree now grows out of the patch of earth under the window, its strong bare branches forming a natural ladder up to the attic hatch, which is open with warm light inside. No text.
```

### `21-10-west-winter-open.png` — 편집
```
[입력 그림: 21-08-west-winter.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the stone door stands open and warm golden summer light pours out. No text.
```

### `21-11-dodam.png` — 캐릭터
```
Character sheet, [SHEET] a hedgehog carpenter named Dodam, in two ages. Top row, a CHILD hedgehog with short soft spines, straw hat and small dungarees, two poses: (1) curious, (2) laughing. Bottom row, the SAME hedgehog as a gentle OLD grandfather with long white beard, knitted cardigan and round glasses, three poses: (1) puzzled, scratching his head, (2) surprised, (3) moved and smiling with happy tears. Full body, big gaps. No text.
```

### `21-12-props.png` — 소품
```
Game prop sheet, [SHEET] a flat round stepping stone; the same stone with a smooth hole worn through its middle; an iron key, shiny; the same key covered in rust; a glass bottle filled with golden oil with a key inside; a glass bottle filled with water with a rusty key inside; a small paper parcel; a loaf of bread; the same bread mouldy and dry; a jar of honey; a cracked stone box; the same stone box split open. No text.
```

### `21-13-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: an acorn, a flat round stone, a ring-shaped stone, a shiny iron key, a jar of honey, a long wooden rod with a brass tip, a small water jug, a childlike pencil drawing of two children under a tree (seen as a slightly crumpled paper). No text.
```

### `21-14-zoom-rings.png` — 확대
```
[STYLE] Close-up of the cut end of a large log lying in a cabin: a wide pale round surface that is completely SMOOTH and blank, without any growth rings drawn, with rough bark all around it. [TAIL]
```

### `21-15-zoom-floor.png` — 확대
```
[STYLE] Top-down close-up of an old wooden cabin floor plan like a little stage: four empty round spots, one in sunlight below a window, one under dripping eaves, one beside a fireplace, one in a dark damp corner beside a stone door. The spots are empty. [TAIL]
```

### `21-16-zoom-attic.png` — 확대
```
[STYLE] Close-up of a small dusty attic with a round window, old toys, an empty hook on a beam, winter light. [TAIL]
```

---

## 22장 말이 다른 장터 (해 질 녘 부둣가, 등불의 주황과 저녁 바다의 청록)

### `22-01-north.png` — 배경
```
[STYLE] A NEW ROOM: a small harbour night market at dusk, orange paper lanterns and teal evening sea. Front view of a stone square with a tall old standing stone in the middle whose face is smooth and BLANK, a round stone well on the left, a cooking fire on the right, a wooden perch for a bird. All signs are blank. [TAIL]
```

### `22-02-east.png` — 배경
```
[STYLE] Another side of the same harbour market as the reference: four wooden market stalls in a row with four large completely BLANK hanging sign boards and an empty hook under each sign, striped awnings, baskets, lanterns. [TAIL]
```

### `22-03-south.png` — 배경
```
[STYLE] Another side of the same harbour market as the reference: a squirrel's nut shop with a big wooden counting frame that has rods but NO beads, jars of nuts, beside it a small empty wooden stage-like counter where two traders can stand, a large hanging bell. [TAIL]
```

### `22-04-west.png` — 배경
```
[STYLE] Another side of the same harbour market as the reference: a closed wooden harbour gate with a small gatekeeper's hut, three identical closed boxes on a table with three empty stools behind it, a large blank map board on the wall, boats behind. [TAIL]
```

### `22-05-east-hung.png` — 편집
```
[입력 그림: 22-02-east.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: on the four hooks now hang, from left to right, a water bucket, a frying pan, a bundle of pine branches and a fishing net; the stalls are brightly lit. The sign boards stay blank. No text.
```

### `22-06-west-open.png` — 편집
```
[입력 그림: 22-04-west.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the harbour gate stands wide open, a lantern-lit pier leads out over the calm evening sea. No text.
```

### `22-07-jaejal.png` — 캐릭터
```
Character sheet, [SHEET] a small Java sparrow interpreter bird named Jaejal: grey-blue feathers, pink beak, a tiny satchel full of blank paper scrolls and a silk scarf. Full body, four poses with big gaps: (1) worried, beak closed, eyebrows raised at the inner ends, (2) pointing to the side with one wing, (3) surprised, (4) singing happily with open wings. No text.
```

### `22-08-traders.png` — 캐릭터
```
Character sheet, [SHEET] six small market traders, each full body and clearly separate: a crab with a salt sack, a goat with a round cheese, a cat with an oil lamp, a mouse with a little bell, a mole with a coil of rope, an otter gatekeeper with a paper boat. Friendly faces. No text.
```

### `22-09-masks.png` — 캐릭터
```
Character sheet, [SHEET] three fox merchants in matching robes sitting on stools, seen from the front, each wearing a plain white paper mask over the face, with slightly different robe colours (red, green, blue); and the same three foxes again without masks, smiling. Big gaps. No text.
```

### `22-10-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: a spiral seashell, a small sack of salt, a wheel of cheese, a little brass bell, an oil lamp, a coil of rope, a folded paper boat, a water bucket, a frying pan, a bundle of pine branches, a fishing net, a childlike crayon paper with empty boxes. No text.
```

### `22-11-zoom-notebook.png` — 확대
```
[STYLE] Close-up of an open travel notebook on a wooden table under lantern light, both pages show only empty hand-drawn boxes in a neat grid, a pencil beside it. [TAIL]
```

### `22-12-zoom-abacus.png` — 확대
```
[STYLE] Close-up of a wooden counting frame with three horizontal empty rods and NO beads, on a nut shop counter with walnuts around it. [TAIL]
```

### `22-13-zoom-map.png` — 확대
```
[STYLE] Close-up of a hand-painted map board of a little harbour town seen from above: a river, a big tree, small houses, one house with a chimney fire, a net of empty streets with crossings, a pier. No labels, no route drawn. [TAIL]
```

### `22-14-zoom-stone.png` — 확대
```
[STYLE] Close-up of an old standing stone in lantern light, its smooth face completely blank with three slightly worn hollow squares. [TAIL]
```

### `22-15-zoom-gate.png` — 확대
```
[STYLE] Close-up of a wooden harbour gate with five empty square frames in a row at its centre, sea light shining through the cracks. [TAIL]
```

---

## 23장 담비 마술사의 상자 (벨벳 자두색, 별무늬 벽지, 금빛 장식)

### `23-01-north.png` — 배경
```
[STYLE] A NEW ROOM: a magician's private parlour, deep plum velvet curtains, star-patterned wallpaper, gold trim, warm stage lamps. Front view of a huge ornate wooden puzzle cabinet standing in the middle like a treasure chest on legs, closed, with six wooden front panels of visible wood grain, brass corners. [TAIL]
```

### `23-02-east.png` — 배경
```
[STYLE] Another wall of the same magician's parlour as the reference: an experiment table with a shallow plate of purple coloured water, a candle, an empty drinking glass, and next to it a large upright pane of clear glass with an unlit candle standing behind it and a closed flower bud in a pot. [TAIL]
```

### `23-03-south.png` — 배경
```
[STYLE] Another wall of the same magician's parlour as the reference: a round table with a big sheet of paper covered by a smeared, stretched curved ring-shaped colourful drawing around an empty circle in the middle, a dressing table with a square mirror, a shelf with top hats and juggling balls. [TAIL]
```

### `23-04-west.png` — 배경
```
[STYLE] Another wall of the same magician's parlour as the reference: a very tall wooden door with a GIGANTIC brass keyhole as big as a head at its centre, velvet curtains tied back on both sides, posters without any writing. [TAIL]
```

### `23-05-north-stage2.png` — 편집
```
[입력 그림: 23-01-north.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the front panels of the cabinet have slid apart and folded outwards, revealing a second, darker inner box with brass rings. No text.
```

### `23-06-north-stage3.png` — 편집
```
[입력 그림: 23-05-north-stage2.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the inner box has unfolded like a flower and in its centre is a tiny perfect model of this same room, softly glowing. No text.
```

### `23-07-west-open.png` — 편집
```
[입력 그림: 23-04-west.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: a gigantic brass key sticks in the huge keyhole and the tall door stands open with golden light behind it. No text.
```

### `23-08-yori.png` — 캐릭터
```
Character sheet, [SHEET] a slender pine marten magician named Yori: glossy brown fur, cream throat, plum tailcoat, bow tie, white gloves, NO hat. Full body, four poses with big gaps: (1) embarrassed, covering the bare top of the head, (2) showing something with a flourish, (3) astonished, (4) bowing happily, now wearing a top hat. No text.
```

### `23-09-props.png` — 소품
```
Game prop sheet, [SHEET] a gigantic brass key; a mirror-polished metal cylinder standing upright; a clear glass bottle; a small square mirror; a lit candle; an unlit candle; an upside-down drinking glass; a gold coin; a potted flower in full bloom; the same flower as a closed bud; a black top hat. No text.
```

### `23-10-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: an ordinary small brass key, a polished metal cylinder, a gold coin, a candle, a drinking glass, a black top hat, a tiny armchair, a childlike pencil drawing of a gift box. No text.
```

### `23-11-zoom-panels.png` — 확대
```
[STYLE] Straight-on close-up of the front of an ornate wooden cabinet: a two by three grid of SIX equal wooden panels, the wood grain flows continuously across all panels except one panel where the grain runs in a clearly different direction. [TAIL]
```

### `23-12-zoom-maze.png` — 확대
```
[STYLE] Straight-on close-up of a square shallow wooden tray framed in brass, smooth empty felt floor, small round hole in one corner, no walls inside, no ball. [TAIL]
```

### `23-13-zoom-rings.png` — 확대
```
[STYLE] Straight-on close-up of a dark wooden box lid with a long horizontal empty brass bar held at both ends, plenty of empty space above and below the bar. No rings. [TAIL]
```

### `23-14-zoom-slide.png` — 확대
```
[STYLE] Straight-on close-up of a square wooden sliding puzzle tray with a completely empty flat floor and a small opening in the middle of its right side, brass corners. No blocks. [TAIL]
```

### `23-15-zoom-glass.png` — 확대
```
[STYLE] Side view close-up of a long table with an upright pane of clear glass exactly in the middle, seen edge-on at a slight angle, the table top in front of and behind the glass is empty. [TAIL]
```

### `23-16-zoom-miniroom.png` — 확대
```
[STYLE] Close-up looking into an open jewel-like box that contains a tiny perfect model of the magician's parlour with plum curtains, star wallpaper, a tall door and a tiny closed cabinet. [TAIL]
```

---

## 24장 안개 여관 (안개 낀 산속 밤, 청회색과 호박색 등불)

### `24-01-north.png` — 배경
```
[STYLE] A NEW ROOM: the lobby of a small old mountain inn on a foggy night, blue-grey mist outside, amber lamps. Front view of a wooden reception desk with an open blank guest book, a pencil, an ink blotter and a hand mirror; behind it a key board with six hooks in two rows of three, a row of six small brass bells with cords. [TAIL]
```

### `24-02-east.png` — 배경
```
[STYLE] Another side of the same inn as the reference, a cut-away view like a doll's house: a staircase on the left and two floors with THREE closed room doors on each floor, exactly above each other, six doors in total, small lamps, a coat hook beside every door, one of the hooks is much lower. [TAIL]
```

### `24-03-south.png` — 배경
```
[STYLE] Another side of the same inn as the reference: a cosy dining room with a long table, six candle holders WITHOUT candles in a row, a wall clock with an EMPTY face without hands, six chairs, a paint-stained cloth. [TAIL]
```

### `24-04-west.png` — 배경
```
[STYLE] Another side of the same inn as the reference: the entrance hall with a closed front door, an umbrella stand with nothing in it, a tall grandfather clock with an EMPTY face without hands, a window with thick fog, a muddy doormat. [TAIL]
```

### `24-05-west-morning.png` — 편집
```
[입력 그림: 24-04-west.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: it is early morning, the fog has cleared, golden light over green mountains, the front door stands open. No text.
```

### `24-06-pogeun.png` — 캐릭터
```
Character sheet, [SHEET] a round gentle mole innkeeper named Pogeun: soft dark velvet fur, tiny squinting eyes, quilted waistcoat, nightcap, a lantern. Full body, three poses with big gaps: (1) worried, squinting, WITHOUT glasses, (2) surprised, (3) happy, wearing small round glasses. No text.
```

### `24-07-guests.png` — 캐릭터
```
Character sheet, [SHEET] six inn guests, full body, clearly separate, big gaps, none of them carrying any luggage: a cat painter with a beret and paint on the LEFT front paw, a goose in a travelling shawl, a goat with a waistcoat, a toad in a raincoat, a small squirrel with a big scarf, a fox with a fisherman's vest. Friendly faces. No text.
```

### `24-08-luggage.png` — 소품
```
Game prop sheet, [SHEET] a wooden paint box with a strap; a violin case; a walking stick with a carved handle; a fishing rod with a dripping line; a wet closed umbrella; a round hat box with a ribbon; six candles of clearly different lengths. No text.
```

### `24-09-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: a soft pencil, a hand mirror, a sheet of ink blotting paper, a pair of small round glasses, an old sealed envelope, a brass room key, a childlike drawing of a night train of moving carts with a waving child. No text.
```

### `24-10-zoom-guestbook.png` — 확대
```
[STYLE] Straight-on close-up of a big open guest book on a desk in lamp light, both pages completely blank cream paper with a decorative border, an ink pot beside it. [TAIL]
```

### `24-11-zoom-bells.png` — 확대
```
[STYLE] Straight-on close-up of a wooden board with a row of six small brass bells along the top and six empty small brass plates along the bottom, a wide empty space between them. No cords. [TAIL]
```

### `24-12-zoom-candles.png` — 확대
```
[STYLE] Straight-on close-up of a long dining table with six empty brass candle holders in a row, dark warm background. No candles. [TAIL]
```

### `24-13-zoom-ceiling.png` — 확대
```
[STYLE] Looking up at the wooden ceiling of a small inn room with a brown water stain in the middle, a lamp, the top of a wardrobe. [TAIL]
```

### `24-14-zoom-board.png` — 확대
```
[STYLE] Straight-on close-up of a large cork board on an inn wall with six empty rows made of thin wooden strips and four columns, all empty. [TAIL]
```

---

## 25장 여름의 화랑 (연필 밑그림뿐인 흰 방에 여름빛 색이 번진다)

### `25-01-north.png` — 배경
```
[STYLE] A NEW ROOM: a quiet white picture gallery that looks UNFINISHED, drawn only in pencil lines and pale grey wash on cream paper with almost no colour. Front view of a wide wall with a large empty square wooden frame divided into nine equal empty square spaces (three by three), a skylight above, a long bench. [TAIL]
```

### `25-02-east.png` — 배경
```
[STYLE] Another wall of the same unfinished pencil-drawn gallery as the reference: four empty picture frames of the same size hanging side by side in a row, touching each other, one more small frame high above, a ladder rail without a ladder. [TAIL]
```

### `25-03-south.png` — 배경
```
[STYLE] Another wall of the same unfinished pencil-drawn gallery as the reference: two easels standing side by side with blank canvases, a tall window with a pale summer garden outside, a table with paint tubes and an eraser. [TAIL]
```

### `25-04-west.png` — 배경
```
[STYLE] Another wall of the same unfinished pencil-drawn gallery as the reference: a large double door shaped exactly like a closed envelope with a round wax seal in the middle, an empty square for a stamp in its upper corner, a small writing desk with a pen in front. [TAIL]
```

### `25-05-north-color.png` — 편집
```
[입력 그림: 25-01-north.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the pencil drawing is now fully painted in bright warm summer watercolours, sunflower yellow, leaf green, sky blue, sunlight streaming in. The nine spaces stay empty. No text.
```

### `25-06-east-color.png` — 편집
```
[입력 그림: 25-02-east.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the pencil drawing is now fully painted in bright warm summer watercolours. The frames stay empty. No text.
```

### `25-07-south-color.png` — 편집
```
[입력 그림: 25-03-south.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the pencil drawing is now fully painted in bright warm summer watercolours, the garden is in full bloom. No text.
```

### `25-08-west-open.png` — 편집
```
[입력 그림: 25-04-west.png] Edit this image. Keep everything exactly the same: same camera, same composition, same object positions. Change only this: the pencil drawing is fully painted in warm summer watercolours and the envelope door is open like an opened letter with bright sunlight behind it. No text.
```

### `25-09-ending.png` — 배경
```
[STYLE] Ending picture: the sunny front door of a grandmother's cottage in early summer, seen from inside the hall. On the doorstep a paper boat lies on an open old letter, two teacups wait on a small table, a paper crane sits on the door handle, sunflowers outside, the long shadows of two people about to hug fall across the floor (only the shadows, no people visible). No text, no letters.
```

### `25-10-neuji.png` — 캐릭터
```
Character sheet, [SHEET] a slow kind sloth gallery director named Neuji: shaggy fur with a little moss, beret, long scarf, reading glasses on a chain. Full body, three poses with big gaps: (1) sleepy and a little sad, (2) surprised with wide eyes, (3) smiling warmly with open arms. No text.
```

### `25-11-nine-paintings.png` — 소품
```
Nine separate square paintings arranged in a clean three by three grid with wide white gaps between them, [SHEET] each a complete little landscape in the same style, WITHOUT any roads, rivers or walls: a hill, a farmhouse, a forest, a village square, a mill, an orchard, a lighthouse, a beach, a seaside village. No text.
```

### `25-12-four-drawings.png` — 소품
```
Four separate landscape-format childlike but beautiful coloured pencil drawings with wide gaps, [SHEET] (1) two children seen from behind under a big oak tree, (2) a market with lanterns and a bird, (3) an open gift box with a tiny room inside, (4) a foggy night with an inn and a moving cart. The children are only seen from behind, no faces. No text.
```

### `25-13-items.png` — 아이템
```
Game item icon sheet, [SHEET] each icon centered with big gaps: a small paper boat, a red ball, a glowing crescent moon, a tiny postage stamp with a sunflower, a pencil, an old envelope, an open letter with wavy unreadable lines, an eraser. No text.
```

### `25-14-zoom-easels.png` — 확대
```
[STYLE] Straight-on close-up of two large blank canvases standing side by side with their edges touching, in a pencil-drawn gallery. [TAIL]
```

### `25-15-zoom-cover.png` — 확대
```
[STYLE] Straight-on close-up of the cover of an old handmade children's book, worn cream cardboard with a pressed-flower border, a large empty title area and below it an empty line where something was rubbed out, faint eraser smudges. No text, no letters. [TAIL]
```

---

## 참고
- 게임 설계: `docs/PART5_DESIGN.md`
- 올라온 그림은 Claude가 자르기·배경 지우기·배치를 한다. 1~4편 파일은 바꾸지 않는다.
- 편집 그림은 입력 그림이 먼저 있어야 하니 번호 순서대로 만든다. (예: `21-09`는 `21-05`가 입력)
- 모두 합쳐 76장: 21장 16 · 22장 15 · 23장 16 · 24장 14 · 25장 15.
