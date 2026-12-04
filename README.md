# Camberden - Chrispy's Site
<img src="images/cmbr-sig.svg" alt="camberden-sig" width="100"/>

Personal webpage including an assortment of visualizers and tools for personal use. Created July 20th, 2020.  

## Tools
* Expense Management
* Salary Plan Browser
* Certified Public Accountant Prerequisite Progress
* Pension Calculator
* Coding Workspace
* Blog integrating External Map API (Leaflet)
* Travel Log integrating External Map API (Leaflet)
* Language Study Page
* Accounting Study Page
* Life Events Calendar
* Typing Page
* Notes & Anki Depository
* Fantasyworld Info Browser
* Original Music Player

## Standards as of 2024  

*04/21/2024*  
*Chapel Hill, NC*  
*0500HRS*  

* Double quotations ("") shall be used for HTML values.
* Meta from styles.css will be inherited in all subsequent css documents.
* Original Background SVG is #EEEFF0 and Background Color is #F4F5F6.

###### Gratitude
* Special thanks to Luna for being my coding mentor.
I'm proud to say that this has become an enjoyable hobby.

##### HTMX NOTIFIER
* 250ms AT BUTTON: settle to #alter; AT#ALTER  
  * @htmx:before-swap="notice = event.detail.serverResponse; @htmx:after-swap="$store.notifier.toggle()"
* 500ms
* 750ms AT #ALTER: hx-trigger="htmx:before-settle" hx-swap="innerHTML settle:750ms" SETTING NOTICE AT #NOTIFIER
* 1s
* 1250ms

#### X-AUTOGRAPH PATTERN
_Custom AlpineJS Directive for lazy-loading a resource, replacing the loader on success._
* The x-autograph directive writes the user's name into the innerHTML of its div upon successful validation, removing the svg loader img element gracefully.
```
<div x-autograph>
	<img width="100%" height="100%" src="../images/squares-fade.svg" alt="loading..." cmbr-loading />
</div>
```