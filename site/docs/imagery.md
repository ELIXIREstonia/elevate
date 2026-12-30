# Images and provenance

The built-in imagegen tool created the 16 fictional sample portraits and four editorial illustrations for local review. The sheets were split into individual WebP files in `content/images/`. Replace the portraits and sample photographs with approved material before giving the corresponding entries approved status. No real person is depicted intentionally.

## Portrait sheet, exported to sample-01.webp through sample-16.webp

Use case: photorealistic-natural. Asset type: a single perfectly regular contact sheet of sixteen fictional faculty headshots for design placeholders. Square output, exactly FOUR equal columns by FOUR equal rows, 16 equal squares, edge-to-edge portraits with NO border, gaps, margins, rounded corners, typography, captions, logos, or interface. Each individual cell is a separate professional photographic head-and-shoulders portrait of one unique, fully invented adult research professional, looking at the camera. Center each head, leave a little headroom and visible shoulders in every square. Never cut any face across the edges. Consistent clean soft window light and warm pale gray, ivory or cool light blue studio backgrounds, understated clothing in navy, white, earth and teal, academic, friendly, understated and natural, not glamour. Varied realistic faces of men and women with varied skin tones, hairstyles, a few glasses, different ages 28-62. Row 1: a smiling young brown-haired woman, a man with dark curls and short beard, a blonde woman with bob, an East Asian man with glasses. Row 2: dark-skinned woman with tied up hair, a Nordic man with blond hair, a middle-aged woman with glasses, a South Asian man in navy shirt. Row 3: short-haired woman, senior man with salt-and-pepper hair, a middle-aged woman with auburn hair, a middle-aged man bald with glasses. Row 4: a dark-haired woman in navy, a Black man with short hair, a blonde woman with glasses, a man with brown hair. This is a precisely regular, seamless 4x4 grid of 16 portraits. No words anywhere.

## Editorial sheet, exported to audience.webp, stationery.webp, workshop.webp and laptop.webp

Use case: photorealistic-natural. Asset type: a single stock photo sheet, a precisely regular 2 by 2 composition with exactly FOUR landscape photos edge-to-edge. Wide 3:2 output, no lines, margins, separation, labels or watermarks. Each quadrant a single different photograph with its own coherent photographic perspective. These will be used individually as sample editorial photos on a European university research website. Factual, calm, high end editorial photography with navy and natural bright warm wood colors and soft sun. Top left quarter: seated audience at a scientific meeting seen from BEHIND, rows of backs of heads in sharp focus and bright but blurred cobalt-blue auditorium stage with a single standing speaker far in background. Top right quarter: close-up of cream paper project folder and white notebook cover resting diagonally on a light oak desk, with a precise dark navy "ELEVATE-DM" title in a clean bold sans serif centered horizontally on its cover, small simple orange curved accent at bottom edge, slim black pen next to it, blank white margin around the title, refined brand stationery. Bottom left quarter: wide candid shot of four adult international researchers, women and men, working together around a table with laptops and sticky notes, bright university seminar room, daylight, people engaged in conversation, warm and not posed. Bottom right quarter: a laptop with a dark navy screen and two short lines in crisp white sans serif reading "Better data." and "Brighter research." on a table beside an ivory mug, notebook and a window softly lit with warm morning light. Clean, no other writing or text. All four landscape pictures are equally sized, horizontally and vertically perfectly aligned. No interface or borders.

## Photographs

* [University of Tartu Estonia](https://commons.wikimedia.org/wiki/File:University_of_Tartu_Estonia.jpg), Tõnu Mauring, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The 1,280 px Wikimedia version is saved as tartu.jpg.
* [Heart of Tartu](https://commons.wikimedia.org/wiki/File:Heart_of_Tartu.jpg), Loode-Boreaallane, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The original is saved as tartu-skyline.jpg.
* [St Stephans Vienna from Hoch Haus – 5](https://commons.wikimedia.org/wiki/File:St_Stephans_Vienna_from_Hoch_Haus_-_5_(11254909016).jpg), Andrew Nash, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The 1,280 px Wikimedia version is saved as vienna.jpg.

The site resizes, compresses and crops these images to fit each layout. Keep the public credits with the files. Each photograph and its resized and cropped versions retain the indicated licence.

## Identity

The following files in `public/identity/` come directly from partner sites. The site serves them locally. Confirm each partner's approval before publication.

| Partner | Colour artwork | On dark backgrounds |
| --- | --- | --- |
| [University of Tartu](https://sisu.ut.ee/cvi/en/logod/logo-tuubid/) | [English stacked PNG](https://sisu.ut.ee/wp-content/uploads/sites/963/inglisekeelne_kompaktlogo_lk8_0.png) | [English compact SVG from the university's mobile header](https://sisu.ut.ee/wp-content/themes/tu/public/images/ut-logo-eng-comp.f2f79f.svg) |
| [CSC](https://csc.fi/en/image-bank/) | [No tagline SVG](https://csc.fi/app/uploads/2023/09/CSC_logo_no_tagline.svg) | [Negative PNG](https://csc.fi/app/uploads/2024/01/CSC_logo_no-tagline_nega.png) |
| [Health-RI](https://www.health-ri.nl/en) | [Full colour SVG](https://www.health-ri.nl/themes/custom/health_ri/assets/images/logo.svg) | [White lettering and gold dots SVG](https://www.health-ri.nl/themes/custom/health_ri/assets/images/logo-dia.svg) |

The concept includes a purple flower for Health-RI. I could not verify it with the partner. The website uses the organisation's own blue and gold identity.

The footer uses the original file `funded_EN/horizontal/RGB/PNG/EN_FundedbytheEU_RGB_WHITE Outline.png` from the [European Commission download centre](https://ec.europa.eu/regional_policy/information-sources/logo-download-center_en) ([English ZIP](https://ec.europa.eu/regional_policy/sources/information-sources/logo-download-center/funded_en.zip)). The small EU flag on About uses the existing project emblem in `../logos/`.

The ELEVATE-DM mark, pillars and diagrams are web vectors based on Heleri’s December brief. Treat the project mark as provisional until approved artwork arrives. Regenerate the map from Natural Earth data via world-atlas with `npm run map`. The built site includes the map licence in `graphics/map-licence.txt`.
