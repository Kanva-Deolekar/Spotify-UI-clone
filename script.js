//array for library song list
const librarySongs = [
    { filename: 'Kilye.mp3', title: 'Kilye Kilye', artist: 'S. Janaki, Ilaiyaraaja & The Independeners', coverPath: 'Assets/kilye.jpg', artists: ['S. Janaki', 'Ilaiyaraaja', 'The Independeners'] },
    { filename: 'powerhouse.mp3', title: 'Powerhouse', artist: 'Arivu', coverPath: 'Assets/powerhouse.jpg', artists: ['Arivu'] },
    { filename: 'sahiba.mp3', title: 'Sahiba', artist: "Aditya Rikhari", coverPath: 'Assets/sahiba.jpg', artists: ['Aditya Rikhari'] }
];

//array for trending song list
const trendingSongs = [
    { filename: 'Chikiri chikiri.mp3', title: 'Chikiri Chikiri', artist: 'A.R. Rahman, Mohit Chauhan, Balaji', coverPath: 'Assets/chikiri.jpeg', artists: ['A.R. Rahman,', ' Mohit Chauhan,', ' Balaji'] },
    { filename: 'Thalapathey Kacheri.mp3', title: 'Thalapathy Kacheri', artist: 'Anirudh Ravichander, Thalapathy Vijay, Arivu', coverPath: 'Assets/Thalapathey.jpeg', artists: ['Anirudh Ravichander,', ' Thalapathy Vijay,', ' Arivu'] },
    { filename: 'findingher.mp3', title: 'Finding Her', artist: 'Kushagra, Bharath, Saaheal', coverPath: 'Assets/FindingHer.jpeg', artists: ['Kushagra,', ' Bharath,', ' Saaheal'] },
    { filename: 'Khayal.mp3', title: 'Khayaal', artist: 'Talwiinder, NDS', coverPath: 'Assets/khayal.jpeg', artists: ['Talwiinder,', '  NDS'] },
    {filename: 'GlobeTrotter.mp3', title: 'GlobeTrotter', artist:'Shruti Haseen, Kaala Bhairava & M. M. Keeravani', coverPath: 'Assets/globetrotter.jpeg', artists: ['Shruti Haseen,' , 'Kaala Bhairava & ', 'M. M. Keeravani']},
    { filename: 'Jhoom Sharabhi.mp3', title: 'Jhoom Sharaabi', artist: 'Yo Yo Honey Singh, Athar Hayat, Sameer Hayat', coverPath: 'Assets/jhoom.jpg', artists: ['Yo Yo Honey Singh,', ' Athar Hayat,', 'Sameer Hayat'] }
];

//combine both the song array
const allSongs = [...librarySongs, ...trendingSongs];
//initialize songIndex 1
let songIndex = -1;
let librarySongCount = librarySongs.length;

//retrieve all the element
const audioPlayer = document.getElementById('audioPlayer');
const play_btn = document.getElementById('masterPlayPause');
const mySeekbar = document.getElementById('mySeekbar');
const playerTitle = document.getElementById('player-title');
const playerArtist = document.getElementById('player-artist');
const playerArt = document.getElementById('player-art');
const songListContainer = document.querySelector('.song-list-container');
const trendingContainer = document.getElementById("trendingContainer");
const nextButton = document.getElementById('next');
const previousButton = document.getElementById('previous');
const currentTimeElement = document.getElementById("currentTime");
const totalTime = document.getElementById("totalTime");
const volume = document.getElementById("volume");

/**
 * Convert seconds into a formatted MM:SS string.
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const formattedSeconds = secs < 10 ? '0' + secs : secs;
    return `${minutes}:${formattedSeconds}`;
}

//loading function
function loadSong(index) {
    if (index < 0 || index >= allSongs.length) return;
    songIndex = index;

    //updating playbar
    const song = allSongs[songIndex];
    audioPlayer.src = `./songs/${song.filename}`;
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    playerArt.src = song.coverPath;
    playerArt.style.display = 'block';

    //reset time
    currentTimeElement.textContent = "0:00";
    totalTime.textContent = "0:00";
    mySeekbar.value = 0;

    document.querySelectorAll(".library-song-item, .song-card").forEach(el => el.classList.remove("playing"));

    //highlight the current playing song
    document.querySelector(`.library-song-item[data-index="${index}"`)?.classList.add("playing");
    document.querySelector(`.song-card[data-index="${index}"`)?.classList.add("playing");
}

//function for play and pause
function togglePlayPause() {
    if (songIndex === -1) {
        alert("Please select a song from the first!");
        return;
    }
    if (audioPlayer.paused || audioPlayer.currentTime <= 0) {
        audioPlayer.play();
        play_btn.textContent = '⏸';
    }
    else {
        audioPlayer.pause();
        play_btn.textContent = '▶';
    }
}

//function for next song play
function playNext() {
    songIndex = (songIndex + 1) % allSongs.length; //logic
    loadSong(songIndex);
    audioPlayer.play();
    play_btn.textContent = '⏸';
}

//function for previous song play
function playPrevious() {
    songIndex = (songIndex - 1 + allSongs.length) % allSongs.length;//logic
    loadSong(songIndex);
    audioPlayer.play();
    play_btn.textContent = '⏸';
}

const populateSongList = () => {
    let libraryHtml = "";
    let trendingHtml = "";
    let globalIndex = 0;

    librarySongs.forEach((song) => {
        //html for library song card
        libraryHtml += `
            <div class="library-song-item" data-index="${globalIndex}">
                <img src="${song.coverPath}">
                <div class="song-info">
                    <div class="song-title">${song.title}</div>
                    <div class="song-artist">${song.artist}</div>
                </div>
            </div>`;
        globalIndex++;
    });
    trendingSongs.forEach((song) => {
        const artistLinks = song.artists.map(artist => `<a href="#">${artist}</a>`).join("", "");
        //html for trending song card
        trendingHtml += `
        <div class="song-card" data-index="${globalIndex}">
            <img src="${song.coverPath}" id="card-img">
            <button class="play">
                <i class="fa-solid fa-play"></i>
            </button>
            <h2>${song.title}</h2>
            <span class="card-artist">${artistLinks}</span>
        </div> `;
        globalIndex++;
    });
    songListContainer.innerHTML = libraryHtml;
    trendingContainer.innerHTML = trendingHtml;

    document.querySelectorAll('.library-song-item, .song-card').forEach(item => {
        item.addEventListener('click', (e) => {
            if (e.target.tagName === 'A') {
                return;
            }
            const index = parseInt(item.getAttribute('data-index'));
            if (index !== songIndex || audioPlayer.paused) {
                audioPlayer.pause();
                loadSong(index);
                audioPlayer.load();
                audioPlayer.play();
                play_btn.textContent = '⏸';
            }
        });
    });
};

populateSongList();

//control button event handling
play_btn.addEventListener('click', togglePlayPause);
nextButton.addEventListener('click', playNext);
previousButton.addEventListener('click', playPrevious);

//logic for volume
volume.addEventListener("input", (e) => {
    audioPlayer.volume = e.target.value / 100;
})

//update seekbar
audioPlayer.addEventListener('timeupdate', () => {
    if (audioPlayer.duration) {
        let progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        mySeekbar.value = progress;
        currentTimeElement.textContent = formatTime(audioPlayer.currentTime);
    }
});

audioPlayer.addEventListener("loadedmetadata", () => {
    totalTime.textContent = formatTime(audioPlayer.duration);
})

//to change seekbar
mySeekbar.addEventListener('change', () => {
    if (audioPlayer.duration) {
        audioPlayer.currentTime = (mySeekbar.value / 100) * audioPlayer.duration;
    }
});

//after song over play next song
audioPlayer.addEventListener('ended', playNext);
