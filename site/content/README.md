# Editing ELEVATE-DM

[Open the preview](https://elixirestonia.github.io/elevate/) · [Edit the homepage](https://github.com/ELIXIREstonia/elevate/edit/preview/site/content/pages/home.yaml) · [Upload photos](https://github.com/ELIXIREstonia/elevate/upload/preview/site/content/images) · [Check the latest build](https://github.com/ELIXIREstonia/elevate/actions?query=branch%3Apreview)

**Use the `preview` branch.** The preview and its source files are public. Use only material suitable for sharing, including names, contact details and photographs. Changes here leave the official site unchanged.

## Edit a page in your browser

1. Sign in to GitHub. Open the preview and click **Edit page** in the **Work in progress** banner. You can also open a file from the table below and click the pencil.
2. Check that the branch says **preview**. For the homepage, try editing the sentence after `intro:`. In a Markdown story, the article text starts below the second line of three hyphens.
3. Keep the field names and indentation. Use quotes around a value containing a colon followed by a space. For example, write `title: "Workshop: Sharing data"`.
4. Choose **Commit changes…**, write a short description and commit directly to **preview**. There is no need to merge into `main`.
5. Watch [the latest preview run](https://github.com/ELIXIREstonia/elevate/actions?query=branch%3Apreview). Refresh the preview after the green check appears. The GitHub Markdown tab only shows the text formatting.

If a build fails, the last successful preview stays online. Open the failed job and check the file and field named in the error. Common fixes include restoring indentation, quoting a title or correcting the spelling of an image filename. Save the correction on `preview` to rebuild.

## Change a photo

1. [Upload the picture](https://github.com/ELIXIREstonia/elevate/upload/preview/site/content/images) to `site/content/images/` and commit to **preview**. Use a short name such as `tartu-meeting.jpg`. A new filename lets you change a photo in one place without changing other pages.
2. Open the article or profile. Replace its picture field with the matching line below. Paths are case-sensitive.

| Picture | Field in the file |
| --- | --- |
| Article card or event | `image: ../images/tartu-meeting.jpg` |
| Larger photo at the top of an article | `hero: ../images/tartu-meeting.jpg` |
| Second photo in an article | `inset: ../images/tartu-meeting.jpg` |
| Portrait in a [profile](people/) | `photo: ../images/first-last.jpg` |

3. Update `alt` for the main image and `caption` for an inset. Commit the file to **preview**. Check the picture on the page and its card after the build.

To replace a photo everywhere it appears, upload the replacement with the same filename and extension. Check the [image credits](../docs/imagery.md) when adding photographs.

## Where to make changes

| Change | Edit |
| --- | --- |
| Tagline, footer description, project years, contact address and official channels | [site.yaml](site.yaml) |
| Headline, introduction and text beside the columns | [pages/](pages/) |
| Homepage call to action | [pages/home.yaml](pages/home.yaml) under `callout` |
| The three project themes and partnership introduction | [pages/about.yaml](pages/about.yaml) |
| The aims, leads, duration and tasks of a work package | [work-packages/](work-packages/) |
| Team member, board member or trainer | [people/](people/) |
| Committee descriptions | [pages/people.yaml](pages/people.yaml) |
| Article or announcement | [news/](news/) |
| Conference, meeting or other event | [events/](events/) |
| Course, learning outcomes, trainers and registration | [training/](training/) |
| Publication, report or course materials | [outputs/](outputs/) |
| Introduction to the diagram | [pages/outputs.yaml](pages/outputs.yaml) under `diagram` |
| Pictures | [images/](images/) and the file that refers to each picture |

For an intentional line break in a page title, use the `title: |-` format shown in [Outputs](pages/outputs.yaml). A regular one-line title wraps automatically. The short lines on the column illustrations come from the `motto` list.

## Review status

- `draft` is work in progress. This is the default.
- `example` is fictional material for design review. The illustrated team members and events in the first preview are examples.
- `approved` means the project team has checked the entry and cleared everything in it for publication.

The public preview includes all three statuses. **A draft is visible to anyone with the link.** A future release build requires the site settings, main pages and all work packages to be approved, with a confirmed project email and signed grant number. Other entries stay out of the release until approved. A course shown in the release must reference approved trainers. Changing a status only updates the preview.

## Add a news story

[Create a file in News](https://github.com/ELIXIREstonia/elevate/new/preview/site/content/news). Name it `your-story-name.md` and copy the example below. A filename in lowercase with hyphens becomes the last part of the address. Keep existing filenames stable once they are linked.

```markdown
---
status: draft
title: A workshop on documenting datasets
date: "2027-03-15"
category: Training
author: ELEVATE-DM team
tags: [Training, Data stewardship]
summary: Researchers tried out a checklist for handing over data to a colleague.
---

Write the opening paragraph here.

## What the group learned

Add another paragraph, a list or a [link](https://ut.ee/en).
```

The two lines of three hyphens enclose the information used on the card and at the top of the article. The rest is Markdown. Keep indentation consistent with two spaces, use straight quotes for dates, and quote any value containing a colon followed by a space. The homepage selects the two most recent stories by date. The news and events page shows three. Dates determine order and do not schedule publication.

For a byline, use the team name as shown above or link the author's [profile](people/) with the following format. The site uses the profile's name, role, organisation and portrait. The author must be approved before the story can be included in a release.

```yaml
author:
  profile: first-last
```

To add a photo, upload an image such as `images/workshop-march.jpg`, then add `image: ../images/workshop-march.jpg` inside the header. Add `alt` to describe the main image. A separate `hero` can override the article's large image while `image` stays on the card. The [kick-off example](news/project-kick-off.md) also demonstrates a captioned image, pull quote and second section. Omit optional fields you do not need.

## People, courses and events

- Copy an existing profile and give the file a stable name such as `people/first-last.yaml`. Choose `team`, `steering` or `advisory` as its group. The `partner` codes are `EE` for the University of Tartu, `FI` for CSC and `NL` for Health-RI. For an external adviser, enter `organisation`. Use a smaller `order` number to show a profile earlier.
- Use only a person's approved photo and contact details. Omitting `photo` gives a neutral icon. Use full HTTPS addresses for LinkedIn, ORCID and GitHub. Enter email addresses without a prefix. Unlinked icons on example profiles illustrate the intended layout.
- [The course example](training/introduction-to-rdm.md) refers to trainers by profile filename without `.yaml`. Its `outcomes` list supplies the learning objectives. Courses appear in the event calendar automatically.
- Copy [the conference example](events/fellowship-of-the-data.md) for a meeting. Use `date` for the first day and `end` for the last day of a multi-day event. Include a time zone when listing the start time. Use `In person`, `Online` or `Hybrid` for the format. The optional `website` field points to the organiser’s page.
- Set `registration` to the verified HTTPS registration page and `deadline` to the final day. Example entries never open registration. Expired registrations disappear on the next build. Past activities remain in the archive.

## Results and photographs

Each result has a `package` such as `wp2` and an optional `links` list. Use `label` and `url` for each DOI, report, repository or other destination. Only add the Zenodo community and project GitHub URLs to [site.yaml](site.yaml) once confirmed.

Use clear landscape photos for articles and courses, keeping the main subject near the centre for the curved crop. Square portraits work best with a little headroom. Use a new filename when changing an image that is used by multiple entries. Check the [image record](../docs/imagery.md) and update [public credits](../src/pages/credits.astro) when required. Pictures in the current preview include generated illustrations. They are unsuitable as evidence of actual meetings or as photographs of real staff.
