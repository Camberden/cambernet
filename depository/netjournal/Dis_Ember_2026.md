---
title: Dis Ember 2026
location: Hillsborough, NC
time: 2026-11-26T05:55:00
tags: []
audio: []
photos: []
draft: true
---

# Diss Ember 2026

_Some Navy threads, dev info, and looking forward into Diss Ember._

## Navy Links

* _You're still a potential, oKaY!_
* Recent OCS Applicant Ramblings: [Here!](https://www.reddit.com/r/newtothenavy/comments/1ycpzsv/navy_ocs_application_timeline_what_happens_after/)

## Concerning my Silly Devstuff
_Been doing server-side stuff, some static in the mix._

### Putting a Cap on the Site
#### Ten List Items?
_This limits the site to ten directories, consistent with the rule of five:_
1. Cloudspace
2. Workspace
3. Expeditions & Travel
4. Music
5. Blog Posts
6. Djvu Journal Archive
7. Books Viewer
8. Studies inc. Refs & Lang
9. Recipes Viewer (Food & Craft)
10. Calendar & Lifecraft

#### Monicker Acronym ?
_I could limit the site to nine directories, each starting with a corresponding letter in the site name. I have many of them already, but would have to rework the titling of some to make them conform. This would add a smidgen of depth to the name:_
* C
* A
* M
* B
* E
* R
* D
* E
* N

### ON Server-Side IO
* Refresh the daggone **Node Server**, silly.
* DELETE the unused, named .html files.

### ON Static Site IO
* Github Pages uses Jekyll on the backend, which implicitly forces the html extension on any files with md extensions.
* Somehow you just ought to reference the static files 
* The daggone index triggerings:
```
  <!-- Fetch the .md file directly -->
  <button hx-get="./content/about.md" hx-target="#content" hx-swap="innerHTML">
    Load About
  </button>

  <div id="content"></div>

  <script>
    document.body.addEventListener('htmx:beforeSwap', function(evt) {
      // Check if the requested path ends with .md
      const url = evt.detail.pathInfo.requestPath;
      if (url && url.endsWith('.md')) {
        // Parse raw Markdown into HTML before htmx injects it
        evt.detail.serverResponse = marked.parse(evt.detail.serverResponse);
      }
    });
  </script>
```

#### Nifty Vids to Check out

1. [Wolf Story](https://youtu.be/CvU1-LuxLIY?si=oo8NRBOVp9Jha7i-)
2. [Some Airbender thing on Stop Running from Masc](https://youtu.be/O-rxUn0GB1Y?si=jezOq8Aaj1spmzJ1)
3. [Don't Eat the Neighbours, so it's called, this Renardloup](https://youtu.be/lLBiVMlDR7Y?si=phBGgB3DMUuJ5DKj)
  4. [Some Ayes Emarr Reference](https://youtu.be/UE8Xr3coMZY?si=-DU3i-zx_nylI3wV)
5. 

##### Lived EXP Tips

1. If an important movement happens in the moment, remember it better by **muttering it out loud** and muttering it softly a few times afterwards. Reinforce the mind's retention of it through these means. Once the important movement is completed, repeat the muttering processes.