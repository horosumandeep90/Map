let map;
let liveLocationMarker, homeMarker, schoolMarker;
let accuracyCircle;

// 1. मैप शुरू करने का फंक्शन
function initMap() {
    const defaultLocation = { lat: 23.33, lng: 86.36 }; // पुरुलिया का डिफ़ॉल्ट स्थान
    const homeLocation = { lat: 28.6139, lng: 77.2090 };
    const schoolLocation = { lat: 28.6150, lng: 77.2100 };

    map = new google.maps.Map(document.getElementById("map"), {
        center: defaultLocation,
        zoom: 12,
        // --- बदलाव: ज़ूम कंट्रोल को चालू किया गया ---
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false
    });

    // --- नया बदलाव: लाइव लोकेशन के लिए एक खास मार्कर और दायरा ---
    liveLocationMarker = new google.maps.Marker({
        map: map,
        title: "Current Location",
        icon: { // नीला गोलाकार मार्कर
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#4285F4",
            fillOpacity: 1,
            strokeColor: "white",
            strokeWeight: 2,
        },
    });

    accuracyCircle = new google.maps.Circle({
        map: map,
        radius: 0,
        fillColor: '#4285F4',
        fillOpacity: 0.15,
        strokeColor: '#4285F4',
        strokeOpacity: 0.5,
        strokeWeight: 1,
    });

    // घर और स्कूल के मार्कर
    homeMarker = new google.maps.Marker({ position: homeLocation, map: map, title: "Home", icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' });
    schoolMarker = new google.maps.Marker({ position: schoolLocation, map: map, title: "School", icon: 'http://maps.google.com/mapfiles/ms/icons/purple-dot.png' });
    
    // लाइव लोकेशन पाएं
    fetchAndShowLiveLocation();
    
    // रिफ्रेश बटन पर क्लिक इवेंट
    document.getElementById('refresh-btn').addEventListener('click', fetchAndShowLiveLocation);
}

// 2. लाइव लोकेशन पाने और मैप पर दिखाने का फंक्शन
function fetchAndShowLiveLocation() {
    document.getElementById('map-loader').style.display = 'flex'; // लोडर दिखाएं

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const liveLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                
                // मैप को लाइव लोकेशन पर सेंटर करें
                map.setCenter(liveLocation);
                map.setZoom(16);
                
                // लाइव मार्कर और दायरे को अपडेट करें
                liveLocationMarker.setPosition(liveLocation);
                accuracyCircle.setCenter(liveLocation);
                accuracyCircle.setRadius(position.coords.accuracy);

                // UI अपडेट करें
                document.getElementById('location-title').textContent = "Your Current Location";
                document.getElementById('location-subtitle').textContent = `Updated Just Now`;
                document.getElementById('map-loader').style.display = 'none'; // लोडर छिपाएं

            },
            handleLocationError // एरर हैंडलिंग के लिए फंक्शन पास करें
        );
    } else {
        alert("Sorry, your browser does not support geolocation.");
        document.getElementById('map-loader').style.display = 'none';
    }
}

// 3. लोकेशन एरर को हैंडल करने का फंक्शन
function handleLocationError(error) {
    let errorMessage = "An unknown error occurred.";
    if (error.message.includes("secure origins")) {
        errorMessage = "GPS is blocked on non-HTTPS sites. Please use a secure (https://) connection to enable live location.";
    } else {
        switch (error.code) {
            case error.PERMISSION_DENIED:
                errorMessage = "You denied the request for Geolocation.";
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage = "Location information is unavailable.";
                break;
            case error.TIMEOUT:
                errorMessage = "The request to get user location timed out.";
                break;
        }
    }
    alert("Error: " + errorMessage);
    document.getElementById('map-loader').style.display = 'none';
}

// 4. UI इवेंट्स को हैंडल करें (शेयर मेनू)
document.addEventListener('DOMContentLoaded', () => {
    const shareBtn = document.getElementById('share-location-btn');
    const modal = document.getElementById('share-modal');
    const overlay = document.getElementById('modal-overlay');

    shareBtn.addEventListener('click', () => {
        modal.classList.add('visible');
        overlay.classList.add('visible');
    });
    
    overlay.addEventListener('click', () => {
        modal.classList.remove('visible');
        overlay.classList.remove('visible');
    });

    modal.querySelectorAll('li').forEach(li => {
        li.addEventListener('click', () => {
            const duration = li.getAttribute('data-duration');
            showSnackbar(`Location shared for ${duration}`);
            modal.classList.remove('visible');
            overlay.classList.remove('visible');
        });
    });
});

// 5. स्नैकबार दिखाने का फंक्शन
function showSnackbar(message) {
    const snackbar = document.getElementById('snackbar');
    snackbar.textContent = message;
    snackbar.classList.add('visible');
    setTimeout(() => {
        snackbar.classList.remove('visible');
    }, 3000);
}
