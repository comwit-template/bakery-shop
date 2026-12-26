# 버터아워 사진 기록

사진은 모두 Codex의 내장 이미지 생성으로 만들었습니다. 실제 상품이 아니며, 손만 나오는 사람도 실제로 없는 성인입니다. 판매를 시작하기 전에 내 과자 사진으로 바꿔 주세요.

파일은 `public/sample/`에 있습니다. 상품 사진 이름은 `{상품 id}{-종류}.webp`입니다.

| 종류 | 크기 | 쓰는 곳 |
| --- | --- | --- |
| `{id}` (cut) | 1000×1000 | 목록과 상세 첫 사진. 낱개와 파운드는 종이, 식힘망, 나무 작업대 위에서 창빛으로, 상자와 답례품은 버터색 천 위에서 찍습니다 |
| `{id}-section` | 1200×900 | 단면 |
| `{id}-touch` | 1200×900 | 식감, 만드는 장면 |
| `{id}-cell` | 480×480 | 선물 상자 한 칸. 위에서 똑바로 찍고 네 벽이 사진 가장자리에 닿아야 칸이 이어집니다 |
| `banner-*` | 1800×600 | 홈 배너. 왼쪽 45%는 글자 자리로 비웁니다 |
| `season-*` | 1000×1250 | 계절 진열 |
| `pack-*` | 1200×900 | 포장 |
| `event-*`, `story-*` | 1200×900, 휴대폰(`-m`)은 1000×1250 | 이벤트와 매거진 |

## 새 사진을 만들 때

- 빈 접시, 빈 칸, 상자 사진을 먼저 만들고 모든 작업에 참고로 붙입니다. 그래야 접시와 천, 칸의 크기와 빛이 같습니다.
- 칸 사진은 빈 칸 사진을 고치는 방식으로 만듭니다. 벽이 잘리거나 기울면 상자 그림이 어긋납니다.
- `real-*`, `event`, `story`는 창 하나에서 들어온 낮은 빛으로 찍고, 과자는 노란색이 아니라 갈색입니다. 새로 만들 때는 이 문장([REAL])을 씁니다.
- 손가락, 포장에 생긴 글자, 얼굴처럼 보이는 무늬가 없는지 한 장씩 열어 봅니다.

## 여러 번 쓰는 문장

- **[STYLE]** Photorealistic food photograph for a small Korean bake shop, 70mm lens, bright and airy high-key exposure, clear soft afternoon window light from the upper left with one gentle light shadow, clean whites that stay white, fresh appetising golden colour, never brown, grey, dim or sepia, natural crumb and crust texture, sharp focus on the pastry. No text, no letters, no logo, no watermark, no border, no illustration look.
- **[SET]** Same set as the attached reference plate photo: glossy milk-white ceramic plate with a softly scalloped rim, washed linen tablecloth in clear pale butter yellow (#fbe7a2), the same bright light direction.
- **[HAND]** Only the hands and wrists of a fictional adult are visible, natural skin, short clean nails, five correct fingers per hand.
- **[PACK]** The packaging: a shallow square rigid gift box covered in matte butter yellow paper (#f6d981), tied once around with a 2.5 cm satin ribbon in soft cornflower blue (#7f9fd4) with a simple flat bow. All packaging is completely blank.
- **[REAL]** It must look like a frame from an ordinary shoot in a small Seoul bake shop, not a render or an illustration. Full-frame camera, one low morning window from the left, no fill light and no flash. Shadows are long and soft, the brightest crumbs may clip slightly and the dark side stays dark. Neutral white balance, slightly muted colour, fine sensor grain, real lens falloff. Baked goods are BROWN, not yellow: edges and ridges are deep brown, only the centre is a little lighter. Every piece differs in size and colour, with crumbs, small air holes, uneven edges and marks from the tin. Nothing symmetrical, nothing glossy like plastic. No text, no letters, no logo, no label, no watermark, no border.
- **[HANDS]** Only the hands and forearms of a fictional adult are visible: short nails, ordinary skin with visible knuckles, five correct fingers per hand, plain cotton sleeve or apron.
- **[BOX]** The box is the same as in the attached photo: shallow square rigid box covered in matte butter yellow paper (#f6d981) with a visible paper seam at the corners, one 2.5 cm soft cornflower blue ribbon (#7f9fd4) tied flat. The ribbon is slightly creased. All packaging is blank.

## base

- **plate**: Square 1:1. An empty glossy milk-white ceramic plate (#fdfbf5) with a softly scalloped rim, on a washed linen tablecloth in clear pale butter yellow (#fbe7a2) with gentle wrinkles, three-quarter view from about 40 degrees above, plate rim partly cropped by the frame. The plate reads clearly as white and the cloth clearly as fresh light yellow. [STYLE]
- **cell**: Square 1:1, seen from directly above, perfectly straight-on with no perspective tilt. ONE empty square compartment of a rigid gift box, the frame edges coincide with the thin ivory divider walls so the compartment fills the whole picture. It is lined with a neatly folded warm white glassine paper, its slightly pleated edges visible along the four sides. Even soft light from the upper left, no light stripes and no window shadows. The paper is a clean warm white (#fbf6ea) and the picture is bright. Nothing inside. [STYLE]
- **box**: Square 1:1 product photo, three-quarter view from about 40 degrees above. [PACK] The closed box stands alone in the center on the pale butter yellow linen tablecloth. [STYLE]

## financier-butter

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO plain financiers, small rectangular gold-bar cakes with crisp deep-golden edges and a paler domed top, one leaning on the other. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One plain financier cut in half crosswise, moist fine golden crumb, thin crisp caramelised crust. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Two fingers and a thumb gently pull a plain financier in two, moist crumb stretching slightly. [HAND] [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE plain financier (golden rectangular bar), lying diagonally inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## financier-caramel

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO salted caramel financiers, rectangular gold-bar cakes with a glossy amber caramel line down the middle of the top and a few flakes of sea salt. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One salted caramel financier cut in half crosswise, a soft amber caramel pocket in the middle of the moist crumb. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Thick amber caramel being drizzled from a small spoon onto a row of three rectangular financiers, sea salt flakes catching the sun. No hands visible. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE salted caramel financier (golden rectangular bar with a glossy caramel line and salt flakes), lying diagonally inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## financier-fig

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO fig financiers, rectangular gold-bar cakes, each with one thin half-moon slice of baked dried fig pressed into the top. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One fig financier cut in half crosswise, seedy dark fig pieces inside the moist golden crumb. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Close side view of three fig financiers stacked on the plate, sunlight glowing through the edge of the baked fig slices. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE fig financier (golden rectangular bar with a thin fig slice baked into the top), lying diagonally inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## financier-earlgrey

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO earl grey financiers, rectangular gold-bar cakes with tiny dark tea flecks throughout and a thin translucent milk glaze on top. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One earl grey financier cut in half crosswise, tiny dark tea leaf flecks spread through the pale golden moist crumb. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Two earl grey financiers beside a plain milk-white cup of black tea with steam in the sunlight. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE earl grey financier (rectangular bar with tiny tea flecks and a thin milk glaze), lying diagonally inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## financier-corn

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO sweet corn financiers, rectangular gold-bar cakes with several roasted yellow corn kernels baked into the top. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One sweet corn financier cut in half crosswise, whole juicy corn kernels in the bright yellow moist crumb. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Close low view of the tops of three corn financiers, roasted corn kernels with lightly browned edges shining. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE sweet corn financier (golden rectangular bar topped with roasted corn kernels), lying diagonally inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## madeleine-lemon

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. THREE lemon madeleines, shell-shaped small cakes with ridges facing up, coated with a thin crackled translucent white lemon glaze and a little fine lemon zest. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One lemon madeleine cut in half lengthwise, tall belly bump, pale yellow airy crumb, thin white glaze edge. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. A hand dips the ridged side of a madeleine into a small bowl of thin white lemon glaze. [HAND] [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE lemon glazed madeleine (shell shape, thin white glaze, lemon zest), ridges up, narrow end pointing down inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## madeleine-honey

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. THREE honey madeleines, shell-shaped small cakes, golden brown ridges facing up with a light honey shine. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One honey madeleine cut in half lengthwise, tall belly bump, soft golden airy crumb, thin brown crust. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. A hand breaks a warm honey madeleine in half over the plate, faint steam in the sunlight. [HAND] [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE honey madeleine (golden shell shape, light honey shine), ridges up, narrow end pointing down inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## madeleine-choco

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. THREE madeleines, shell-shaped small cakes, the narrow half of each dipped in glossy dark chocolate, ridges facing up. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One chocolate-dipped madeleine cut in half lengthwise, pale golden airy crumb with a thin crisp dark chocolate shell on one end. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. A hand lifts a madeleine out of a small bowl of glossy melted dark chocolate, chocolate dripping. [HAND] [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE madeleine (golden shell shape) with its narrow half dipped in dark chocolate, ridges up, narrow end pointing down inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## madeleine-yuja

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. THREE yuja citron madeleines, shell-shaped small cakes ridges facing up, brushed with a glossy syrup and topped with thin bright yellow candied citron peel strips. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One yuja madeleine cut in half lengthwise, tiny candied citron peel pieces in the pale yellow airy crumb. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Close view of glossy yuja syrup with fine yellow citron peel being brushed with a pastry brush over the ridges of madeleines. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE yuja madeleine (golden shell shape, glossy, a few thin yellow citron peel strips on top), ridges up, narrow end pointing down inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## canele-vanilla

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO vanilla caneles, small fluted cylinders with a dark mahogany caramelised glossy crust, one standing and one lying on its side. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One vanilla canele cut in half vertically, thick dark caramelised crust, custardy pale yellow honeycomb interior with vanilla specks. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Very low close side view of a standing canele, sunlight shining on the glossy dark fluted crust. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE vanilla canele (dark mahogany fluted cylinder) standing upright, its dimpled round top seen from above inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## canele-sesame

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO black sesame caneles, small fluted cylinders with a very dark crust, topped with a small neat pool of smooth grey black-sesame glaze lightly dusted with fine ground black sesame. No whole seeds. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One black sesame canele cut in half vertically, dark crust, speckled grey custardy honeycomb interior, smooth grey glaze on top without whole seeds. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Close view of thick grey black-sesame glaze being spooned onto the top of a dark fluted canele. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE black sesame canele standing upright seen from above, round top covered with a neat pool of smooth grey sesame glaze lightly dusted with fine ground black sesame, no whole seeds, no pattern that looks like a face inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## canele-hojicha

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO hojicha caneles, small fluted cylinders with a dark reddish brown glossy crust, topped with a thin beige roasted tea glaze and a pinch of tea powder. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One hojicha canele cut in half vertically, thick dark crust, light brown custardy honeycomb interior. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Two hojicha caneles next to a small milk-white cup of roasted brown tea in the sunlight. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE hojicha canele standing upright seen from above, round top with a beige tea glaze and a pinch of brown powder inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## cookie-saltbutter

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO thick round salted butter cookies, about 7 cm wide, pale golden with browned edges, a small pat-shaped golden butter dent in the middle and sea salt flakes. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One thick salted butter cookie broken in half, short sandy layered crumb, pale golden inside. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Two hands break a thick salted butter cookie in half, crumbs falling onto the plate. [HAND] [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE thick round salted butter cookie with sea salt flakes inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## cookie-choco

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO thick round double chocolate cookies, dark cocoa brown with cracked tops and melted chocolate chunks. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One double chocolate cookie broken in half, fudgy dark inside with melted chocolate chunks. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Two hands pull a double chocolate cookie apart, melted chocolate stretching between the halves. [HAND] [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE thick round double chocolate cookie with chunks of chocolate inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## cookie-walnut

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. TWO thick round maple walnut cookies, golden brown and craggy with large toasted walnut pieces on top. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One maple walnut cookie broken in half, chewy golden inside packed with walnut pieces. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Low close view of three stacked maple walnut cookies, a thin thread of maple syrup running down. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place ONE thick round maple walnut cookie with large walnut pieces inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## cookie-sable

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. THREE round vanilla sable cookies, about 5 cm wide and 1 cm thick, pale golden, edges rolled in coarse sparkling sugar. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. Two vanilla sable cookies stacked with one broken half in front, fine sandy crumb with tiny vanilla specks, sugar crystals on the edge. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Close view of a row of round vanilla sables standing on their edges, coarse sugar crystals sparkling in the sun. No hands. [SET] [STYLE]
- **cell**: Square 1:1. Edit of the attached empty compartment photo: keep the compartment, folded glassine paper, walls, framing and light EXACTLY the same and place TWO round vanilla sable cookies with sugared edges, slightly overlapping inside, seen from directly above, centered, filling about 72 percent of the frame, with a soft contact shadow. [STYLE]

## pound-lemon

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. ONE whole small lemon pound cake loaf with a tall split top, thick white lemon icing running down the sides, one slice cut and lying in front. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One thick slice of lemon pound cake standing upright, dense moist pale yellow crumb, white icing along the top edge. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Thick white lemon icing being poured from a small jug over a small pound cake loaf on a wire rack. No hands. [SET] [STYLE]

## pound-chestnut

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. ONE whole small chestnut pound cake loaf, deep golden brown, three whole glossy candied chestnuts in a row on top, one slice cut and lying in front showing chestnut pieces. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One thick slice of chestnut pound cake standing upright, a whole candied chestnut cut through in the middle of the moist light brown crumb. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. Whole glossy candied chestnuts with syrup in a small milk-white bowl next to the pound cake loaf. No hands. [SET] [STYLE]

## pound-marble

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. ONE whole small chocolate marble pound cake loaf, half coated in thin glossy dark chocolate, one slice cut and lying in front showing vanilla and chocolate swirls. The pastry sits in the center and fills about 62 percent of the frame width; the plate rim is partly cropped by the frame. [SET] [STYLE]
- **section**: Landscape 4:3 extreme macro, straight-on. One thick slice of marble pound cake standing upright, bold chocolate and vanilla swirls in the moist crumb. The cut face fills most of the frame, crumb structure clearly visible, blurred pale butter yellow linen behind. [STYLE]
- **touch**: Landscape 4:3 close-up. [HAND] A hand holds a serrated knife slicing a chocolate marble pound cake loaf on a wooden board. [SET] [STYLE]

## set-afternoon

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. An open shallow butter yellow gift box with six compartments (three columns, two rows) lined with warm white glassine: three rectangular golden financiers in the back row and three shell-shaped madeleines in the front row. The lid leans behind it with the cornflower blue ribbon loose beside it. [PACK] Pale butter yellow linen tablecloth. [STYLE]
- **section**: Landscape 4:3 close-up from directly above of the same open six-compartment box: three financiers in the top row and three madeleines in the bottom row, each in its own warm white glassine compartment. [STYLE]
- **touch**: Landscape 4:3. [HAND] Two hands tie a flat bow of cornflower blue satin ribbon on the closed butter yellow box. [PACK] [STYLE]

## set-tea

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. An open butter yellow gift box with two halves: on the left four golden financiers in warm white glassine, on the right a plain blank round ivory tea tin. The lid leans behind it. [PACK] Pale butter yellow linen tablecloth. [STYLE]
- **section**: Landscape 4:3 close-up. Dry black tea leaves in a small milk-white dish beside the open plain blank ivory tea tin and two financiers. [SET] [STYLE]
- **touch**: Landscape 4:3. Black tea being poured from a simple milk-white teapot into a matching cup, two financiers on the plate beside it. No hands visible except the edge of the teapot handle. [SET] [STYLE]

## set-canele

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. An open shallow butter yellow gift box with six compartments (three columns, two rows) lined with warm white glassine, one dark glossy fluted canele standing in each: two vanilla, two with grey black-sesame glaze, two with beige tea glaze. The lid leans behind it. [PACK] Pale butter yellow linen tablecloth. [STYLE]
- **section**: Landscape 4:3 macro. Three caneles cut in half vertically side by side: pale yellow vanilla, speckled grey sesame, light brown roasted tea interiors, thick dark crusts. [SET] [STYLE]
- **touch**: Landscape 4:3 close-up from above of six caneles in warm white glassine compartments of the butter yellow box, glossy crusts in the sun. [STYLE]

## favor-duo

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. Five identical small flat butter yellow paper sleeves arranged in a neat fan, each holding two golden financiers in clear film visible through the open front, tied with a thin cornflower blue ribbon. All packaging blank. Pale butter yellow linen tablecloth. [STYLE]
- **section**: Landscape 4:3 close-up of one small butter yellow paper sleeve with two golden financiers half pulled out, thin cornflower blue ribbon untied beside it. Blank packaging. [STYLE]
- **touch**: Landscape 4:3. A shallow wooden tray filled with rows of about twenty identical small butter yellow paper sleeves tied with thin cornflower blue ribbon, ready for guests. Blank packaging. Sunlight across. [STYLE]

## favor-cookie

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. Four small clear cellophane bags, each with three round vanilla sable cookies stacked inside, closed on top with a folded butter yellow paper header and a tiny cornflower blue ribbon bow. All packaging blank. Pale butter yellow linen tablecloth. [STYLE]
- **section**: Landscape 4:3 close-up of one open cellophane cookie bag, three sugared vanilla sables sliding out onto the plate, blank butter yellow paper header beside it. [SET] [STYLE]
- **touch**: Landscape 4:3. A low basket lined with ivory paper filled with many small cellophane cookie bags with blank butter yellow headers and tiny cornflower blue bows. [STYLE]

## gift-box

- **cut**: Square 1:1 catalogue photo, three-quarter view from about 40 degrees above. Three closed gift boxes stacked from large to small, the largest at the bottom. [PACK] Every box has the same cornflower blue ribbon and flat bow. Pale butter yellow linen tablecloth. [STYLE]
- **wrapped-4**: Square 1:1 product photo seen from directly above. One small closed square gift box. [PACK] Plain pale butter yellow linen behind. [STYLE]
- **open**: Landscape 4:3, seen from directly above. An open butter yellow gift box with nine compartments (three by three) lined with warm white glassine, filled with a mix: financiers, madeleines, caneles and round cookies. The lid and a loose cornflower blue ribbon lie beside it. [STYLE]

## packing

- **ribbon**: Landscape 4:3. [HAND] Two hands pull tight a flat bow of cornflower blue satin ribbon on the closed butter yellow box, sunlight across the table. [PACK] [STYLE]
- **wrap**: Landscape 4:3. Six single pastries each sealed in clear film (two financiers, two madeleines, two round cookies) lined up on ivory paper beside an open empty butter yellow gift box. Blank packaging, no hands. [STYLE]
- **card**: Landscape 4:3. [HAND] One hand slides a small completely blank ivory card under the cornflower blue ribbon of the closed butter yellow box. [PACK] [STYLE]
- **bag**: Landscape 4:3. A plain blank ivory paper shopping bag with cornflower blue ribbon handles standing on a wooden chair in bright afternoon light, a butter yellow gift box visible inside. [STYLE]

## banner

- **banner-1**: Very wide 3:1 landscape photograph, full bleed. On the right 55 percent: the open butter yellow gift box with nine compartments filled with financiers, madeleines, caneles and round cookies, the lid leaning beside it with the cornflower blue ribbon, seen from about 45 degrees above, large and close. The left 45 percent is empty smooth butter yellow table surface (#f7d77c) in even light, nothing on it. The whole background is the same smooth butter yellow (#f7d77c). [STYLE]
- **banner-2**: Very wide 3:1 landscape photograph, full bleed. On the right 55 percent: a pile of freshly baked golden financiers and madeleines on the milk-white scalloped ceramic plate, large and close, seen from about 35 degrees above, bright clear light. The left 45 percent is an empty smooth pale sky blue tablecloth (#cfdff2), nothing on it. The whole background is the same smooth pale sky blue (#cfdff2). [STYLE]
- **banner-3**: Very wide 3:1 landscape photograph, full bleed. [HAND] On the right 55 percent: two hands tying a cornflower blue satin ribbon on a closed butter yellow gift box, large and close. The left 45 percent is empty smooth warm ivory cloth (#f6ecd7), nothing on it. The whole background is the same smooth warm ivory (#f6ecd7). [PACK] [STYLE]
- **banner-4**: Very wide 3:1 landscape photograph, full bleed. On the right 55 percent: a chestnut pound cake loaf with whole glossy candied chestnuts on top, two slices cut in front, on an milk-white scalloped ceramic plate, large and close. The left 45 percent is an empty smooth soft apricot tablecloth (#f3cfa6), nothing on it. The whole background is the same smooth soft apricot (#f3cfa6). [STYLE]

## season

- **newyear**: Portrait 4:5. Korean new year gift scene: two stacked butter yellow gift boxes with cornflower blue ribbon on a low light-wood table, beside them a small white porcelain vase with a branch of early plum blossom, soft winter afternoon sun. Blank packaging. [PACK] [STYLE]
- **picnic**: Portrait 4:5. Spring gift scene: the open butter yellow gift box with mixed pastries on a pale blue and white striped cloth on grass, small wild daisies, late afternoon sunlight. Blank packaging. [STYLE]
- **thanks**: Portrait 4:5. [HAND] One pair of adult hands gives a ribbon-tied butter yellow gift box to another pair of adult hands across a sunny table, knit sleeves in ivory and pale blue, faces out of frame. [PACK] [STYLE]

## brand

- **icon**: Square 1:1 app icon artwork, full bleed, no rounded corners and no border. On a flat butter yellow background (#ffdf87), ONE round thick butter cookie with a softly scalloped edge seen straight from above, centered, filling 74 percent of the frame. Two simple chocolate clock hands lie on the cookie: the short one points to the 4 o'clock position, the long one points straight up to 12. No numbers, no ticks, no text, no logo. Clean photorealistic food look, bright even light, soft contact shadow, readable at very small size.

## real-financier-butter

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO plain financiers, one leaning on the other, edges dark brown and slightly crisp, tops cracked a little. On a sheet of creased baking parchment over a worn pale wooden worktop with a trace of flour. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. [REAL]

## real-madeleine-lemon

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. THREE lemon madeleines, ridges up with nearly burnt ridge tips, a thin uneven translucent white glaze that has cracked, a little lemon zest. On a dark wire cooling rack with a few glaze drips on the parchment below. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-canele-vanilla

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO vanilla caneles, one standing and one lying down, almost black-brown crust, each flute with a different dull shine. On a plain matt white plate without any pattern, on a grey washed linen. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-cookie-saltbutter

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO thick round salted butter cookies with a shallow square dent of butter, coarse sea salt, one with a chipped edge. Directly on a pale wooden worktop with crumbs around them. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-financier-fig

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO fig financiers, each with one half-moon slice of dried fig baked into the top, the fig edge dark and a little shrivelled. On creased baking parchment on a wire rack. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-banner

- **box**: Very wide 3:1 landscape photograph. On the right 55 percent: the open box with nine compartments lined with warm white paper, holding financiers, madeleines, caneles and round butter cookies, the lid leaning beside it, seen from about 45 degrees above, close. [BOX] The left 45 percent is an empty smooth matte paper surface in butter yellow (#f7d77c), and the whole ground is that same paper with only a faint natural falloff. Keep the arrangement of the first attached banner; the pastries take their brown colour and texture from the third attached photo. [REAL]
- **plate**: Very wide 3:1 landscape photograph. On the right 55 percent: a loose pile of financiers and madeleines, some with nearly burnt edges, on a plain matt white plate without any pattern, seen from about 35 degrees above, close, a few crumbs on the table. The left 45 percent is an empty smooth matte paper surface in pale sky blue (#cfdff2), and the whole ground is that same paper with only a faint natural falloff. Keep the arrangement of the second attached banner; the pastries take their brown colour and texture from the third attached photo. [REAL]

## real-season

- **newyear**: Portrait 4:5, 50mm lens. Two stacked closed boxes on a low dark-stained wooden table beside a white paper lattice door in winter morning light, one small branch of early plum blossom in a plain grey jar, a folded coat sleeve just entering the frame at the edge. [BOX] The wood has scratches and the paper door is slightly uneven. [REAL]

## event

- **newyear**: Landscape 4:3, 50mm lens at about one metre. Two people at an apartment entrance in winter: one pair of hands gives the closed box to another pair of hands, wool coat sleeves in charcoal and oatmeal, faces out of frame, shoes and a floor mat softly out of focus below. The box is whole in the frame and sits in the centre. [BOX] [HANDS] [REAL]
- **winter**: Landscape 4:3, 100mm macro, about 30 degrees above. A dark grey matt plate with two black sesame caneles with uneven grey glaze, one roasted-tea canele with a dull beige glaze, one madeleine half dipped in dark chocolate and one slice of chestnut pound cake; one canele is cut open and shows a grey custardy inside. A cup of dark roasted tea with a little steam behind, dark walnut table. [REAL]
- **winter-m**: Portrait 4:5 version of the previous image: the same plate, pastries, table, tea and light, reframed taller with the plate in the lower two thirds and the tea cup above. [REAL]

## story

- **butter**: Landscape 4:3, 50mm lens, looking down at about 60 degrees. A small light steel saucepan with butter that has just browned: foam pushed to one side, clear amber liquid, brown specks on the bottom, one hand holding the handle with a folded cloth, the other stirring with a small whisk. A used gas ring with ordinary scratches. [HANDS] [REAL]

## real-madeleine-honey

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. THREE plain honey madeleines, ridges up with dark brown ridge tips, a thin dull honey sheen on some ridges only. On creased baking parchment over a worn pale wooden worktop. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-cookie-choco

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO thick dark chocolate cookies leaning on each other, deeply cracked matt tops, irregular dark chocolate chunks, a few melted and set again. Directly on a pale wooden worktop with dark crumbs around them. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-financier-corn

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO corn financiers side by side, brown edges, a few whole sweetcorn kernels baked into the top, some kernels slightly scorched and shrivelled. On creased baking parchment on a dark wire cooling rack. The pastry sits in the centre and fills about 60 percent of the frame width; keep the lower right corner free of detail because a round button sits there. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-canele-sesame

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO black sesame caneles standing, almost black-brown caramelised crust that is thin and mostly smooth with only a few small holes, a small pool of matt grey black-sesame glaze only in the hollow on top. On a plain matt white plate without any pattern, on a grey washed linen. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-madeleine-yuja

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. THREE yuja (Korean citron) madeleines, ridges up with dark brown ridge tips, a thin dull glaze and two or three thin strips of candied yuja peel on each. On a dark wire cooling rack that is larger than the frame, over baking parchment with a few sticky drips. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-financier-caramel

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO caramel financiers side by side, brown edges, one uneven line of amber salted caramel along the middle of each with a few salt crystals. On creased baking parchment over a worn pale wooden worktop, one small caramel drip. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-financier-earlgrey

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO earl grey financiers side by side, brown edges, fine dark tea specks through the crumb, a very thin dull glaze. On creased baking parchment over a worn pale wooden worktop with a pinch of loose black tea leaves. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-madeleine-choco

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. THREE madeleines, ridges up with dark brown ridge tips, the narrow half of each dipped in dark chocolate that has set matt with an uneven edge. On a dark wire cooling rack that is larger than the frame, over baking parchment with two small chocolate drips. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-canele-hojicha

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO roasted green tea caneles standing, almost black-brown crust, a dull beige-brown hojicha glaze over the top running a little into the flutes. On a plain matt white plate without any pattern, on a grey washed linen. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-cookie-walnut

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. TWO thick walnut cookies leaning on each other, craggy brown tops with darker edges, rough walnut pieces baked in. Directly on a pale wooden worktop with crumbs and one broken walnut piece. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-cookie-sable

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. THREE round vanilla sable cookies overlapping, flat pale brown tops with tiny vanilla specks, brown sugared edges, one edge slightly chipped. On creased baking parchment over a worn pale wooden worktop. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-pound-lemon

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. ONE small lemon pound cake loaf, deep brown crust, cracked top under a thin uneven white glaze that drips down the sides, with ONE slice cut and lying in front. On creased baking parchment over a worn pale wooden worktop with crumbs. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-pound-chestnut

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. ONE small chestnut pound cake loaf, deep brown crust, three whole candied chestnuts on top, with ONE slice cut and lying in front showing chestnut pieces. On creased baking parchment over a worn pale wooden worktop with crumbs. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]

## real-pound-marble

- **cut**: Square 1:1 catalogue photo, 100mm macro, about 35 degrees above the surface. ONE small marble pound cake loaf, half covered in matt dark chocolate, the cut face showing an irregular chocolate and vanilla swirl, with ONE slice cut and lying in front. On creased baking parchment over a worn pale wooden worktop with crumbs. The pastry sits in the centre and fills about 60 percent of the frame width; keep the pastry itself out of the lower right corner. Everything else stays physically complete and sharp there: a plate shows its whole rim, a rack, a cloth or a sheet of paper continues with crisp lines until the frame edge. Nothing fades, dissolves or blurs into haze. The first attached photo shows WHICH pastry it is: keep the kind, count, shape and topping, but do not copy its plate, its yellow cloth, its light or its smooth look. The second attached photo is the look to match: same window, same shadows, same brownness, same distance. [REAL]
