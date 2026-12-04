// |==========| BLOG VARIABLES |====================> //
/* |==========| VALUES BY SECTION |====================> */

// ===> BLOG POSTS ===>
/**
 * @type {Number}
 */
let currentlyReadingNumber = 0;
let currentYear;
const listedYears = [];
const titles = [];
const tags = [];

// ===> BLOG MAP ===>
let activeBlogPostCoordinates = [35.71951016932923, -79.18136391788723];
const blogPostTitle = document.getElementById("blog-post-title");
const blogMap = L.map("blog-map");
let blogMapMarker;

/* |==========| BLOG MAP |====================> */
/* |==========| LEAFLET API BLOG MAP FUNCTIONS AND VALUES |====================> */
/**
 * 
 * @param {Array[number]} location in coordinates
 */
function initBlogMap(latLng) {

	blogMap.setView(latLng, 7);

	L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
		maxZoom: 19,
		attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
	}).addTo(blogMap);
	blogMapMarker = L.marker(latLng).addTo(blogMap);

	// const leafletBottom = document.querySelectorAll(".leaflet-bottom");
	// leafletBottom.forEach(bottom => { bottom.setAttribute("z-index", "0"); bottom.removeAttribute("bottom");});
	// const fixAttrControl = document.querySelector(".leaflet-control-attribution");
	// fixAttrControl.setAttribute("height", "4");
	// fixAttrControl.setAttribute("line-height", "0.5");
	// const fixControl = document.querySelector(".leaflet-control");
	// fixControl.setAttribute("height", "4");
	// const fixAttrFlag = document.querySelector(".leaflet-attribution-flag");
	// fixAttrFlag.setAttribute("height", "4");
	// fixAttrFlag.setAttribute("viewBox", "0 0 12 2");
};
/**
 * 
 * @param {Array[number]} latLng 
 */
function changeCoordinates(latLng) {
	blogMap.flyTo(latLng);
	blogMapMarker.remove();
	blogMapMarker = L.marker(latLng).addTo(blogMap);
};

/* |==========| MAIN |====================> */
/* |==========| RUNNER |====================> */
(console.log("|=====| START |=====|=====>"), async () => {

	initBlogMap(activeBlogPostCoordinates);
	// initBlogData(blogData);
	// enableBlogButtons();
	// enableBlogSelect();
	// console.log("https://www.youtube.com/watch?v=6uNkTqNSulY".split("v=")[1]);
	// collectJSconfigs(canSupportIndexedDB());

})(console.log("|=====| END |=====|"));