let worldMap = null
let activeMarker = null
const mapMarkers = new Map()

const mapModal = document.getElementById('map-modal')
const openMapBtn = document.getElementById('open-map-btn')
const closeMapBtn = document.getElementById('close-map-btn')
const issBtn = document.getElementById('iss-btn')
const mapSubtitle = document.getElementById('map-subtitle')

openMapBtn.addEventListener('click', () => {
    closeSidebar()
    mapModal.classList.remove('hidden')

    if (!worldMap) {
        initWorldMap()
    } 
    else {
        setTimeout(() => worldMap.invalidateSize(), 50)
    }
    syncActiveMapPin()
})

function closeMapModal() {
    mapModal.classList.add('hidden')
}

closeMapBtn.addEventListener('click', closeMapModal)
mapModal.addEventListener('click', (e) => {
    if (e.target === mapModal) closeMapModal()
})
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mapModal.classList.contains('hidden')) closeMapModal()
})

issBtn.addEventListener('click', () => {
    selectCity(allCitiesList.find(city => city.name === 'ISS, Earth Orbit'))
    syncActiveMapPin()
    closeMapModal()
})

function createTooltipContent(city) {
    const content = document.createElement('span')
    content.append(`${city.emoji} `)
    const cityName = document.createElement('strong')
    cityName.textContent = city.name
    content.append(cityName)
    return content
}

function initWorldMap() {
    worldMap = L.map('world-map', {
        center: [25, 10],
        zoom: 2,
        minZoom: 2,
        maxZoom: 10,
        worldCopyJump: true
    })

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri'
    }).addTo(worldMap)

    allCitiesList.forEach(city => {
        if (city.timezone === 'Etc/UTC') return

        const pinIcon = L.divIcon({
            className: '',
            html: `<div class="cam-pin"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        })

        const marker = L.marker([city.lat, city.lon], { icon: pinIcon }).addTo(worldMap)

        marker.bindTooltip(createTooltipContent(city), {
            direction: 'top',
            offset: [0, -8],
            className: 'dark-cam-tooltip'
        })

        marker.on('click', () => {
            selectCity(city)
            syncActiveMapPin()
            closeMapModal()
        })

        mapMarkers.set(city.name, marker)
    })
}

function syncActiveMapPin() {
    activeMarker?.getElement()?.querySelector('.cam-pin')?.classList.remove('active-pin')
    activeMarker = mapMarkers.get(activeCity.name) || null
    activeMarker?.getElement()?.querySelector('.cam-pin')?.classList.add('active-pin')

    issBtn?.classList.toggle('active-pin', activeCity.timezone === 'Etc/UTC')

    mapSubtitle.textContent = `${allCitiesList.length} Locations`
}