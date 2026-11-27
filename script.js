(() => {
    'use strict';

    const $ = (selector, root = document) => root.querySelector(selector);
    const audio = $('#audioPlayer');
    const content = $('#viewContent');
    const searchInput = $('#searchInput');
    const dialog = $('#appDialog');
    const dialogContent = $('#dialogContent');
    const storageKeys = {
        liked: 'orbit-liked',
        playlists: 'orbit-playlists',
        recent: 'orbit-recent',
        volume: 'orbit-volume'
    };

    const readStored = (key, fallback) => {
        const value = localStorage.getItem(key);
        if (value === null) return fallback;
        try {
            return JSON.parse(value);
        } catch (error) {
            console.warn(`Ignoring invalid saved data for ${key}.`, error);
            return fallback;
        }
    };

    const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const songById = id => songs.find(song => song.id === id);
    const allPlaylists = () => [...curatedPlaylists, ...moodPlaylists, ...userPlaylists];
    let likedSongs = readStored(storageKeys.liked, []);
    let userPlaylists = readStored(storageKeys.playlists, []);
    let recentlyPlayed = readStored(storageKeys.recent, []);
    let volumeValue = Number(localStorage.getItem(storageKeys.volume) || 65);
    let currentSong = null;
    let playbackList = [];
    let upcomingQueue = [];
    let shuffleOn = false;
    let repeatMode = 0;
    let currentView = 'home';
    let currentFilter = 'all';
    let history = ['home'];
    let historyPosition = 0;
    let toastTimer;

    const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);

    function toast(message) {
        const target = $('#toast');
        target.textContent = message;
        target.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => target.classList.remove('visible'), 2800);
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
        return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    }

    function setView(view, options = {}) {
        if (!options.keepHistory) {
            history = history.slice(0, historyPosition + 1);
            history.push(view);
            historyPosition = history.length - 1;
        }
        updateHistoryButtons();
        currentView = view;
        $('#browseFilters').hidden = view !== 'home';
        document.querySelectorAll('[data-view]').forEach(button => {
            button.classList.toggle('active', button.dataset.view === view);
        });
        if (view === 'home') renderHome();
        else if (view === 'search') renderSearch(searchInput.value.trim());
        else if (view === 'liked') renderSongCollection('Liked songs', likedSongs, 'Your favorite tracks, all in one place.', 'liked');
        else if (view === 'library') renderLibrary();
        else if (view.startsWith('playlist:')) renderPlaylist(view.slice(9));
        else if (view.startsWith('album:')) renderAlbum(decodeURIComponent(view.slice(6)));
        else if (view.startsWith('artist:')) renderArtist(decodeURIComponent(view.slice(7)));
        if (view !== 'search') content.focus({ preventScroll: true });
    }

    function updateHistoryButtons() {
        $('#backButton').disabled = historyPosition <= 0;
        $('#forwardButton').disabled = historyPosition >= history.length - 1;
    }

    function renderPlaylistNavigation() {
        const nav = $('#playlistNav');
        nav.replaceChildren();
        userPlaylists.forEach(playlist => {
            const button = document.createElement('button');
            button.className = 'playlist-nav-item';
            button.dataset.view = `playlist:${playlist.id}`;
            button.textContent = playlist.name;
            nav.append(button);
        });
        $('#likedCount').textContent = `${likedSongs.length} ${likedSongs.length === 1 ? 'song' : 'songs'}`;
    }

    function songRow(song, index, options = {}) {
        const liked = likedSongs.includes(song.id);
        return `<div class="track-row${currentSong?.id === song.id ? ' is-playing' : ''}" data-song="${escapeHtml(song.id)}">
            <span class="track-index">${index + 1}</span>
            <button class="track-art-button" data-action="play-song" aria-label="Play ${escapeHtml(song.title)}"><img src="${escapeHtml(song.cover)}" alt=""></button>
            <div class="track-info"><button class="track-title" data-action="play-song">${escapeHtml(song.title)}</button><button class="track-artist" data-action="artist" data-name="${escapeHtml(song.artist)}">${escapeHtml(song.artist)}</button></div>
            ${options.album ? `<button class="track-album" data-action="album" data-name="${escapeHtml(song.album)}">${escapeHtml(song.album)}</button>` : '<span class="track-album-placeholder"></span>'}
            <button class="icon-button row-like${liked ? ' liked' : ''}" data-action="like" aria-label="${liked ? 'Unlike' : 'Like'} ${escapeHtml(song.title)}"><i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i></button>
            <span class="track-duration">${formatTime(song.duration)}</span>
            <button class="icon-button row-more" data-action="more" aria-label="More options for ${escapeHtml(song.title)}"><i class="fa-solid fa-ellipsis"></i></button>
        </div>`;
    }

    function songTable(songIds, options = {}) {
        const tracks = songIds.map(songById).filter(Boolean);
        return `<div class="track-table"><div class="track-header"><span class="heading-number">#</span><span class="heading-title">Title</span><span class="heading-album">${options.album ? 'Album' : ''}</span><span class="heading-duration"><i class="fa-regular fa-clock"></i></span><span class="heading-actions"></span></div>
            ${tracks.length ? tracks.map((song, index) => songRow(song, index, options)).join('') : '<p class="empty-note">No songs here yet. Add a few favorites to get started.</p>'}
        </div>`;
    }

    function songCard(song) {
        return `<article class="music-card" data-card-song="${escapeHtml(song.id)}">
            <button class="card-art-button" data-action="play-song" aria-label="Play ${escapeHtml(song.title)}"><img src="${escapeHtml(song.cover)}" alt="" loading="lazy"><span class="card-play"><i class="fa-solid fa-play"></i></span></button>
            <button class="card-title" data-action="play-song">${escapeHtml(song.title)}</button>
            <button class="card-subtitle" data-action="artist" data-name="${escapeHtml(song.artist)}">${escapeHtml(song.artist)}</button>
        </article>`;
    }

    function collectionCard(item, type) {
        const title = type === 'playlist' ? item.name : item.title;
        const subtitle = type === 'artist' ? 'Artist' : type === 'album' ? `${item.artist} · ${item.year}` : item.description;
        const action = type === 'playlist' ? `playlist:${item.id || `curated-${encodeURIComponent(item.name)}`}` : `${type}:${encodeURIComponent(item.name || item.title)}`;
        const image = item.image || item.cover || songById(item.songIds?.[0])?.cover || songs[0].cover;
        return `<article class="music-card collection-card">
            <button class="card-art-button ${type === 'artist' ? 'circle-art' : ''}" data-card-view="${escapeHtml(action)}" aria-label="Open ${escapeHtml(title)}"><img src="${escapeHtml(image)}" alt="" loading="lazy"><span class="card-play"><i class="fa-solid fa-play"></i></span></button>
            <button class="card-title" data-card-view="${escapeHtml(action)}">${escapeHtml(title)}</button>
            <span class="card-subtitle">${escapeHtml(subtitle)}</span>
        </article>`;
    }

    function section(title, items, type, linkLabel = '') {
        if (!items.length) return '';
        const cards = type === 'song'
            ? items.map(songCard).join('')
            : items.map(item => collectionCard(item, type)).join('');
        return `<section class="content-section"><div class="section-heading"><h2>${escapeHtml(title)}</h2>${linkLabel ? `<button class="section-link" data-view="library">${escapeHtml(linkLabel)}</button>` : ''}</div><div class="card-row">${cards}</div></section>`;
    }

    function renderHome() {
        const recent = recentlyPlayed.map(songById).filter(Boolean);
        const trending = songs.slice(0, 9);
        const newReleases = songs.filter(song => song.year >= 2024).slice(0, 8);
        const globalHits = ['blinding-lights', 'shape-of-you', 'as-it-was', 'flowers', 'espresso', 'levitating', 'die-with-a-smile', 'birds-of-a-feather'].map(songById);
        const indianHits = ['kesariya', 'apna-bana-le', 'chaleya', 'channa-mereya', 'vaathi-coming', 'arabic-kuthu', 'pasoori', 'tauba-tauba'].map(songById);
        const englishPop = ['espresso', 'flowers', 'cruel-summer', 'levitating', 'blinding-lights', 'as-it-was', 'birds-of-a-feather', 'dynamite'].map(songById);
        content.innerHTML = `
            <section class="hero">
                <div class="hero-copy"><span class="eyebrow">YOUR SOUNDTRACK STARTS HERE</span><h1>A little more<br><em>you</em> in every day.</h1><p>Find the songs, artists and moments you love.</p><button class="primary-button" data-action="play-featured"><i class="fa-solid fa-play"></i> Play something good</button></div>
                <div class="hero-art" aria-hidden="true"><img src="Assets/globetrotter.jpeg" alt=""></div>
            </section>
            <section class="quick-picks" aria-label="Quick picks">
                <button data-view="liked"><span class="quick-liked"><i class="fa-solid fa-heart"></i></span><strong>Liked songs</strong><i class="fa-solid fa-play quick-play"></i></button>
                ${curatedPlaylists.slice(0, 5).map(list => `<button data-card-view="playlist:curated-${encodeURIComponent(list.name)}"><img src="${escapeHtml(songById(list.songIds[0]).cover)}" alt="" loading="lazy"><strong>${escapeHtml(list.name)}</strong><i class="fa-solid fa-play quick-play"></i></button>`).join('')}
            </section>
            ${recent.length ? section('Recently played', recent.slice(0, 8), 'song') : ''}
            ${section('Trending songs', trending, 'song')}
            ${section('Popular artists', artists.slice(0, 10), 'artist')}
            ${section('Made for you', moodPlaylists.slice(0, 5), 'playlist')}
            ${section('New releases', newReleases, 'song')}
            ${section('Global hits', globalHits, 'song')}
            ${section('Bollywood & Indian hits', indianHits, 'song')}
            ${section('English pop hits', englishPop, 'song')}
            ${section('Albums you might like', albums.slice(0, 8), 'album')}
            ${section('Made for your mood', moodPlaylists.slice(5), 'playlist')}
            ${section('Curated for every moment', curatedPlaylists.slice(5), 'playlist')}
            <footer class="content-footer">A music library for curious ears. Audio availability depends on the files included with this app.</footer>`;
        applyFilter();
    }

    function renderSearch(query) {
        $('#browseFilters').hidden = true;
        if (!query) {
            content.innerHTML = `<section class="page-intro"><span class="eyebrow">FIND YOUR NEXT FAVORITE</span><h1>Search</h1><p>Explore songs, artists, albums and playlists.</p></section>
                ${section('Browse all', curatedPlaylists.slice(0, 8), 'playlist')}
                ${section('Popular artists', artists.slice(0, 8), 'artist')}`;
            return;
        }
        const matches = text => text.toLocaleLowerCase().includes(query.toLocaleLowerCase());
        const matchedSongs = songs.filter(song => matches(`${song.title} ${song.artist} ${song.album} ${song.genre}`));
        const matchedArtists = artists.filter(artist => matches(artist.name));
        const matchedAlbums = albums.filter(album => matches(`${album.title} ${album.artist}`));
        const matchedPlaylists = allPlaylists().filter(playlist => matches(`${playlist.name} ${playlist.description}`));
        if (![matchedSongs, matchedArtists, matchedAlbums, matchedPlaylists].some(list => list.length)) {
            content.innerHTML = `<div class="empty-state"><span class="empty-symbol"><i class="fa-solid fa-magnifying-glass"></i></span><h2>No results for “${escapeHtml(query)}”</h2><p>Try a different song, artist, album or playlist.</p></div>`;
            return;
        }
        content.innerHTML = `<div class="search-results-heading"><span class="eyebrow">SEARCH RESULTS</span><h1>${escapeHtml(query)}</h1></div>
            ${matchedSongs.length ? `<section class="content-section"><div class="section-heading"><h2>Songs</h2></div>${songTable(matchedSongs.map(song => song.id))}</section>` : ''}
            ${section('Artists', matchedArtists, 'artist')}
            ${section('Albums', matchedAlbums, 'album')}
            ${section('Playlists', matchedPlaylists, 'playlist')}`;
    }

    function renderLibrary() {
        content.innerHTML = `<section class="page-intro"><span class="eyebrow">YOUR COLLECTION</span><h1>Your library</h1><p>Your playlists and saved music, all together.</p></section>
            <div class="library-tiles"><button class="library-tile liked-tile" data-view="liked"><span><i class="fa-solid fa-heart"></i></span><strong>Liked songs</strong><small>${likedSongs.length} songs</small></button>
            ${userPlaylists.map(list => `<button class="library-tile" data-view="playlist:${escapeHtml(list.id)}"><span><i class="fa-solid fa-music"></i></span><strong>${escapeHtml(list.name)}</strong><small>${list.songIds.length} songs</small></button>`).join('')}
            <button class="library-tile create-tile" id="createPlaylistTile"><span><i class="fa-solid fa-plus"></i></span><strong>Create playlist</strong><small>Make it yours</small></button></div>
            ${section('Albums', albums.slice(0, 10), 'album')}`;
    }

    function playlistById(id) {
        if (id.startsWith('curated-')) return allPlaylists().find(list => list.name === decodeURIComponent(id.slice(8)));
        return userPlaylists.find(list => list.id === id) || allPlaylists().find(list => list.id === id);
    }

    function renderPlaylist(id) {
        if (id === 'liked') {
            renderSongCollection('Liked songs', likedSongs, 'Your favorite tracks, all in one place.', 'liked');
            return;
        }
        const playlist = playlistById(id);
        if (!playlist) {
            content.innerHTML = '<div class="empty-state"><h2>Playlist not found</h2><p>It may have been removed from your library.</p></div>';
            return;
        }
        const tracks = playlist.songIds.map(songById).filter(Boolean);
        content.innerHTML = `<section class="playlist-hero"><img src="${escapeHtml(songById(playlist.songIds[0])?.cover || artwork[0])}" alt="" class="playlist-cover"><div><span class="eyebrow">${playlist.id ? 'YOUR PLAYLIST' : 'CURATED PLAYLIST'}</span><h1>${escapeHtml(playlist.name)}</h1><p>${escapeHtml(playlist.description || `${tracks.length} songs · Created by you`)}</p><span class="playlist-meta">${tracks.length} songs</span></div></section>
            <div class="collection-toolbar"><button class="primary-button" data-action="play-list" data-list="${escapeHtml(id)}"><i class="fa-solid fa-play"></i> Play all</button>
            ${playlist.id ? `<button class="subtle-button" data-action="add-song" data-list="${escapeHtml(id)}"><i class="fa-solid fa-plus"></i> Add songs</button><button class="subtle-button danger" data-action="delete-list" data-list="${escapeHtml(id)}"><i class="fa-regular fa-trash-can"></i> Delete playlist</button>` : ''}</div>
            ${songTable(playlist.songIds, { album: true, playlistId: playlist.id })}`;
    }

    function renderSongCollection(title, songIds, description, id) {
        const tracks = songIds.map(songById).filter(Boolean);
        content.innerHTML = `<section class="playlist-hero liked-hero"><div class="liked-large"><i class="fa-solid fa-heart"></i></div><div><span class="eyebrow">YOUR COLLECTION</span><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p><span class="playlist-meta">${tracks.length} songs</span></div></section>
            <div class="collection-toolbar"><button class="primary-button" data-action="play-list" data-list="${escapeHtml(id)}"><i class="fa-solid fa-play"></i> Play all</button></div>
            ${songTable(songIds, { album: true })}`;
    }

    function renderAlbum(name) {
        const album = albums.find(item => item.title === name) || songs.find(song => song.album === name);
        if (!album) {
            content.innerHTML = '<div class="empty-state"><h2>Album not found</h2></div>';
            return;
        }
        const songIds = album.songIds || songs.filter(song => song.album === album.album).map(song => song.id);
        content.innerHTML = `<section class="playlist-hero"><img class="playlist-cover" src="${escapeHtml(album.cover)}" alt=""><div><span class="eyebrow">ALBUM · ${escapeHtml(String(album.year || ''))}</span><h1>${escapeHtml(album.title || album.album)}</h1><p>${escapeHtml(album.artist)}</p></div></section>
            <div class="collection-toolbar"><button class="primary-button" data-action="play-list" data-list="album-${encodeURIComponent(album.title || album.album)}"><i class="fa-solid fa-play"></i> Play album</button></div>${songTable(songIds, { album: true })}`;
    }

    function renderArtist(name) {
        const artist = artists.find(item => item.name === name);
        const tracks = artist ? artist.songIds.map(songById).filter(Boolean) : songs.filter(song => song.artist.toLocaleLowerCase().includes(name.toLocaleLowerCase()));
        content.innerHTML = `<section class="artist-hero"><img src="${escapeHtml(artist?.image || tracks[0]?.cover || artwork[0])}" alt=""><div><span class="eyebrow">ARTIST</span><h1>${escapeHtml(name)}</h1><p>${tracks.length} songs in your library</p></div></section>
            ${tracks.length ? `<div class="collection-toolbar"><button class="primary-button" data-action="play-list" data-list="artist-${encodeURIComponent(name)}"><i class="fa-solid fa-play"></i> Play artist</button></div>${songTable(tracks.map(song => song.id))}` : '<p class="empty-note">No songs from this artist are in the catalog yet.</p>'}`;
    }

    function applyFilter() {
        if (currentView !== 'home' || currentFilter === 'all') return;
        document.querySelectorAll('.content-section').forEach(sectionEl => {
            const title = $('.section-heading h2', sectionEl)?.textContent.toLowerCase() || '';
            const isPlaylist = title.includes('mood') || title.includes('curated') || title.includes('made for you');
            sectionEl.hidden = (currentFilter === 'playlists') !== isPlaylist;
        });
        document.querySelector('.hero').hidden = currentFilter === 'playlists';
        document.querySelector('.quick-picks').hidden = currentFilter === 'playlists';
    }

    function refreshCurrentView() {
        renderPlaylistNavigation();
        if (currentView === 'home') renderHome();
        else if (currentView === 'search') renderSearch(searchInput.value.trim());
        else if (currentView === 'liked') renderSongCollection('Liked songs', likedSongs, 'Your favorite tracks, all in one place.', 'liked');
        else if (currentView === 'library') renderLibrary();
        else if (currentView.startsWith('playlist:')) renderPlaylist(currentView.slice(9));
    }

    function setPlayButton(playing) {
        const button = $('#playButton');
        button.innerHTML = `<i class="fa-solid fa-${playing ? 'pause' : 'play'}"></i>`;
        button.setAttribute('aria-label', playing ? 'Pause' : 'Play');
        button.title = playing ? 'Pause' : 'Play';
    }

    function syncPlayer() {
        if (!currentSong) return;
        $('#playerTitle').textContent = currentSong.title;
        $('#playerArtist').textContent = currentSong.artist;
        const art = $('#playerArt');
        art.src = currentSong.cover;
        art.alt = `${currentSong.album} artwork`;
        art.hidden = false;
        $('#likeCurrent').hidden = false;
        const liked = likedSongs.includes(currentSong.id);
        $('#likeCurrent').classList.toggle('liked', liked);
        $('#likeCurrent').innerHTML = `<i class="${liked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
        $('#currentTime').textContent = formatTime(audio.currentTime);
        $('#totalTime').textContent = formatTime(Number.isFinite(audio.duration) ? audio.duration : currentSong.duration);
        $('#seekBar').value = audio.duration ? Math.round((audio.currentTime / audio.duration) * 1000) : 0;
        setPlayButton(!audio.paused);
    }

    function rememberSong(song) {
        recentlyPlayed = [song.id, ...recentlyPlayed.filter(id => id !== song.id)].slice(0, 20);
        save(storageKeys.recent, recentlyPlayed);
        if (currentView === 'home') renderHome();
    }

    function playSong(id, context = null, preserveQueue = false) {
        const song = songById(id);
        if (!song) {
            toast('That song is not in the library.');
            return;
        }
        if (!song.audioSrc) {
            currentSong = song;
            audio.pause();
            audio.removeAttribute('src');
            setPlayButton(false);
            syncPlayer();
            toast('Audio for this track is not included in the project.');
            return;
        }
        currentSong = song;
        if (context) {
            playbackList = [...context];
            const index = playbackList.indexOf(id);
            const rest = playbackList.slice(index + 1);
            upcomingQueue = shuffleOn ? shuffled(rest) : rest;
        } else if (!preserveQueue) {
            const index = playbackList.indexOf(id);
            if (index >= 0) {
                const rest = playbackList.slice(index + 1);
                upcomingQueue = shuffleOn ? shuffled(rest) : rest;
            } else {
                playbackList = [id];
                upcomingQueue = [];
            }
        }
        audio.src = song.audioSrc;
        audio.load();
        audio.play().then(() => setPlayButton(true)).catch(error => {
            if (error.name === 'AbortError') return;
            setPlayButton(false);
            console.error('Unable to start audio playback.', error);
            toast('Could not play this audio file. Check that the supplied file is accessible.');
        });
        rememberSong(song);
        syncPlayer();
        renderQueue();
    }

    function shuffled(items) {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    function playCollection(ids) {
        const valid = ids.filter(id => songById(id));
        const firstPlayable = valid.find(id => songById(id).audioSrc);
        if (!firstPlayable) {
            toast('This collection has no playable audio files included.');
            return;
        }
        const ordered = shuffleOn ? [firstPlayable, ...shuffled(valid.filter(id => id !== firstPlayable))] : valid;
        playbackList = ordered;
        upcomingQueue = ordered.slice(ordered.indexOf(firstPlayable) + 1);
        playSong(firstPlayable, ordered);
    }

    function playNext() {
        if (!currentSong) {
            const first = songs.find(song => song.audioSrc);
            if (first) playSong(first.id);
            return;
        }
        if (repeatMode === 2) {
            audio.currentTime = 0;
            audio.play().catch(error => console.error('Unable to replay audio.', error));
            return;
        }
        let nextId = upcomingQueue.shift();
        while (nextId && !songById(nextId)?.audioSrc) nextId = upcomingQueue.shift();
        if (!nextId && repeatMode === 1 && playbackList.length) {
            upcomingQueue = [...playbackList];
            nextId = upcomingQueue.shift();
        }
        if (!nextId) {
            audio.pause();
            audio.currentTime = 0;
            setPlayButton(false);
            renderQueue();
            return;
        }
        if (!playbackList.includes(nextId)) {
            const currentIndex = playbackList.indexOf(currentSong.id);
            playbackList.splice(currentIndex + 1, 0, nextId);
        }
        playSong(nextId, null, true);
    }

    function playPrevious() {
        if (audio.currentTime > 3) {
            audio.currentTime = 0;
            return;
        }
        const index = playbackList.indexOf(currentSong?.id);
        const previousId = index > 0
            ? playbackList.slice(0, index).reverse().find(id => songById(id)?.audioSrc)
            : currentSong?.id;
        if (previousId && songById(previousId)?.audioSrc) playSong(previousId, playbackList);
        else if (currentSong?.audioSrc) {
            audio.currentTime = 0;
            audio.play().catch(error => console.error('Unable to replay audio.', error));
        }
    }

    function togglePlayback() {
        if (!currentSong) {
            const first = songs.find(song => song.audioSrc);
            if (first) playSong(first.id);
            return;
        }
        if (!currentSong.audioSrc) {
            toast('Choose a track with included audio to start playback.');
            return;
        }
        if (audio.paused) audio.play().catch(error => {
            if (error.name === 'AbortError') return;
            console.error('Unable to resume audio playback.', error);
            toast('Could not resume this audio file.');
        });
        else audio.pause();
    }

    function toggleLike(id) {
        if (likedSongs.includes(id)) likedSongs = likedSongs.filter(songId => songId !== id);
        else likedSongs = [id, ...likedSongs];
        save(storageKeys.liked, likedSongs);
        refreshCurrentView();
        syncPlayer();
    }

    function openDialog(contentHtml, mode = '') {
        dialog.dataset.mode = mode;
        dialogContent.innerHTML = contentHtml;
        dialog.showModal();
        const firstInput = $('input, select, button[data-action]', dialogContent);
        if (firstInput) firstInput.focus();
    }

    function createPlaylistDialog() {
        openDialog(`<span class="eyebrow">MAKE IT YOURS</span><h2>Create a playlist</h2><p>Give your collection a name. You can add songs any time.</p><label class="dialog-label" for="playlistName">Playlist name</label><input id="playlistName" class="dialog-input" maxlength="60" placeholder="My playlist" required><div class="dialog-actions"><button type="button" class="subtle-button" data-action="close-dialog">Cancel</button><button type="submit" class="primary-button">Create playlist</button></div>`, 'create');
    }

    function showSongActions(id) {
        const song = songById(id);
        if (!song) return;
        const activePlaylistId = currentView.startsWith('playlist:') ? currentView.slice(9) : '';
        const activePlaylist = userPlaylists.find(list => list.id === activePlaylistId);
        const options = userPlaylists.map(list => `<option value="${escapeHtml(list.id)}">${escapeHtml(list.name)}</option>`).join('');
        openDialog(`<span class="eyebrow">TRACK OPTIONS</span><h2>${escapeHtml(song.title)}</h2><p>${escapeHtml(song.artist)}</p>
            <div class="dialog-actions stacked">
                <button type="button" class="subtle-button" data-action="play-song" data-song="${escapeHtml(id)}"><i class="fa-solid fa-play"></i> Play now</button>
                <button type="button" class="subtle-button" data-action="play-next" data-song="${escapeHtml(id)}"><i class="fa-solid fa-list-ol"></i> Play next</button>
                <button type="button" class="subtle-button" data-action="like" data-song="${escapeHtml(id)}"><i class="fa-regular fa-heart"></i> ${likedSongs.includes(id) ? 'Remove from Liked Songs' : 'Add to Liked Songs'}</button>
                ${activePlaylist?.songIds.includes(id) ? `<button type="button" class="subtle-button danger" data-action="remove-from-playlist" data-song="${escapeHtml(id)}" data-list="${escapeHtml(activePlaylist.id)}"><i class="fa-regular fa-trash-can"></i> Remove from this playlist</button>` : ''}
                ${userPlaylists.length ? `<label class="dialog-label" for="addToPlaylist">Add to playlist</label><select class="dialog-input" id="addToPlaylist">${options}</select><button type="button" class="subtle-button" data-action="add-to-selected" data-song="${escapeHtml(id)}">Add song</button>` : '<button type="button" class="subtle-button" data-action="create-playlist">Create a playlist first</button>'}
            </div>`, 'song-options');
    }

    function addToPlaylist(songId, playlistId) {
        const playlist = userPlaylists.find(list => list.id === playlistId);
        if (!playlist) return;
        if (playlist.songIds.includes(songId)) {
            toast('That song is already in this playlist.');
            return;
        }
        playlist.songIds.push(songId);
        save(storageKeys.playlists, userPlaylists);
        refreshCurrentView();
        toast('Added to your playlist.');
    }

    function renderQueue() {
        const current = $('#queueCurrent');
        const upcoming = $('#queueList');
        current.innerHTML = currentSong ? `<div class="queue-track active"><img src="${escapeHtml(currentSong.cover)}" alt=""><span><strong>${escapeHtml(currentSong.title)}</strong><small>${escapeHtml(currentSong.artist)}</small></span></div>` : '<p class="empty-note">Nothing is playing.</p>';
        upcoming.innerHTML = upcomingQueue.length ? upcomingQueue.map((id, index) => {
            const song = songById(id);
            return song ? `<div class="queue-track"><img src="${escapeHtml(song.cover)}" alt=""><span><strong>${escapeHtml(song.title)}</strong><small>${escapeHtml(song.artist)}</small></span><button class="icon-button" data-action="remove-queue" data-index="${index}" aria-label="Remove ${escapeHtml(song.title)} from queue"><i class="fa-solid fa-xmark"></i></button></div>` : '';
        }).join('') : '<p class="empty-note">Your upcoming queue is empty.</p>';
    }

    function handleAction(action, target) {
        const songId = target.dataset.song || target.closest('[data-song]')?.dataset.song || target.closest('[data-card-song]')?.dataset.cardSong;
        if (action === 'play-song' && songId) playSong(songId);
        else if (action === 'artist') setView(`artist:${encodeURIComponent(target.dataset.name)}`);
        else if (action === 'album') setView(`album:${encodeURIComponent(target.dataset.name)}`);
        else if (action === 'like' && songId) {
            toggleLike(songId);
            if (target.closest('dialog')) dialog.close();
        }
        else if (action === 'more' && songId) showSongActions(songId);
        else if (action === 'play-list') {
            const id = target.dataset.list;
            let ids = [];
            if (id === 'liked') ids = [...likedSongs];
            else if (id.startsWith('album-')) {
                const name = decodeURIComponent(id.slice(6));
                const album = albums.find(item => item.title === name);
                ids = album?.songIds || songs.filter(song => song.album === name).map(song => song.id);
            } else if (id.startsWith('artist-')) {
                const name = decodeURIComponent(id.slice(7));
                ids = artists.find(item => item.name === name)?.songIds || songs.filter(song => song.artist.includes(name)).map(song => song.id);
            } else ids = playlistById(id)?.songIds || [];
            playCollection(ids);
        } else if (action === 'add-song') openDialog(`<span class="eyebrow">ADD TO PLAYLIST</span><h2>Choose a song</h2><p>Pick a track to add to this playlist.</p><div class="dialog-song-list">${songs.map(song => `<button type="button" class="subtle-button" data-action="add-specific" data-song="${escapeHtml(song.id)}" data-list="${escapeHtml(target.dataset.list)}">${escapeHtml(song.title)} <span>${escapeHtml(song.artist)}</span></button>`).join('')}</div>`, 'add-song');
        else if (action === 'add-specific' && songId) {
            const playlist = userPlaylists.find(list => list.id === target.dataset.list);
            if (playlist && !playlist.songIds.includes(songId)) {
                playlist.songIds.push(songId);
                save(storageKeys.playlists, userPlaylists);
                refreshCurrentView();
                toast('Added to your playlist.');
            } else toast('That song is already in this playlist.');
            dialog.close();
        } else if (action === 'play-next' && songId) {
            if (!songById(songId)?.audioSrc) toast('Audio for this track is not included in the project.');
            else if (!currentSong) playSong(songId);
            else {
                upcomingQueue.unshift(songId);
                renderQueue();
                toast('Added to play next.');
            }
            dialog.close();
        } else if (action === 'add-to-selected' && songId) {
            addToPlaylist(songId, $('#addToPlaylist').value);
            dialog.close();
        } else if (action === 'remove-from-playlist' && songId) {
            const playlist = userPlaylists.find(list => list.id === target.dataset.list);
            if (playlist) {
                playlist.songIds = playlist.songIds.filter(id => id !== songId);
                save(storageKeys.playlists, userPlaylists);
                refreshCurrentView();
                toast('Removed from your playlist.');
            }
            dialog.close();
        } else if (action === 'delete-list') {
            const playlist = userPlaylists.find(list => list.id === target.dataset.list);
            if (playlist && confirm(`Delete “${playlist.name}”?`)) {
                userPlaylists = userPlaylists.filter(list => list.id !== playlist.id);
                save(storageKeys.playlists, userPlaylists);
                setView('library');
                toast('Playlist deleted.');
            }
        } else if (action === 'create-playlist') {
            dialog.close();
            createPlaylistDialog();
        }
        else if (action === 'close-dialog') dialog.close();
        else if (action === 'play-featured') playSong('chikiri');
        else if (action === 'remove-queue') {
            upcomingQueue.splice(Number(target.dataset.index), 1);
            renderQueue();
        }
    }

    document.addEventListener('click', event => {
        const viewButton = event.target.closest('[data-view]');
        if (viewButton) {
            setView(viewButton.dataset.view);
            return;
        }
        const cardView = event.target.closest('[data-card-view]');
        if (cardView) {
            setView(cardView.dataset.cardView);
            return;
        }
        const actionButton = event.target.closest('[data-action]');
        if (actionButton) handleAction(actionButton.dataset.action, actionButton);
    });

    $('#createPlaylist').addEventListener('click', createPlaylistDialog);
    $('#likedShortcut').addEventListener('click', () => setView('liked'));
    $('#playButton').addEventListener('click', togglePlayback);
    $('#nextButton').addEventListener('click', playNext);
    $('#previousButton').addEventListener('click', playPrevious);
    $('#likeCurrent').addEventListener('click', () => {
        if (currentSong) toggleLike(currentSong.id);
    });

    $('#shuffleButton').addEventListener('click', event => {
        shuffleOn = !shuffleOn;
        event.currentTarget.classList.toggle('active', shuffleOn);
        if (shuffleOn) upcomingQueue = shuffled(upcomingQueue);
        else if (currentSong && playbackList.length) upcomingQueue = playbackList.slice(playbackList.indexOf(currentSong.id) + 1);
        renderQueue();
        toast(shuffleOn ? 'Shuffle is on.' : 'Shuffle is off.');
    });

    $('#repeatButton').addEventListener('click', event => {
        repeatMode = (repeatMode + 1) % 3;
        const button = event.currentTarget;
        button.classList.toggle('active', repeatMode > 0);
        button.innerHTML = `<i class="fa-solid fa-repeat"></i>${repeatMode === 2 ? '<span class="repeat-one">1</span>' : ''}`;
        button.title = ['Repeat off', 'Repeat all', 'Repeat one'][repeatMode];
        button.setAttribute('aria-label', button.title);
        toast(button.title);
    });

    $('#seekBar').addEventListener('input', event => {
        if (audio.duration) {
            audio.currentTime = (Number(event.target.value) / 1000) * audio.duration;
            $('#currentTime').textContent = formatTime(audio.currentTime);
        }
    });

    const volumeSlider = $('#volumeSlider');
    volumeSlider.value = String(Math.max(0, Math.min(100, volumeValue)));
    audio.volume = Number(volumeSlider.value) / 100;
    volumeSlider.addEventListener('input', event => {
        volumeValue = Number(event.target.value);
        audio.muted = false;
        audio.volume = volumeValue / 100;
        localStorage.setItem(storageKeys.volume, String(volumeValue));
        updateVolumeIcon();
    });

    function updateVolumeIcon() {
        const icon = $('#muteButton i');
        icon.className = `fa-solid ${audio.muted || audio.volume === 0 ? 'fa-volume-xmark' : audio.volume < 0.5 ? 'fa-volume-low' : 'fa-volume-high'}`;
        $('#muteButton').setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
    }
    $('#muteButton').addEventListener('click', () => {
        audio.muted = !audio.muted;
        updateVolumeIcon();
    });

    audio.addEventListener('timeupdate', syncPlayer);
    audio.addEventListener('loadedmetadata', syncPlayer);
    audio.addEventListener('play', () => setPlayButton(true));
    audio.addEventListener('pause', () => setPlayButton(false));
    audio.addEventListener('ended', playNext);
    audio.addEventListener('error', () => {
        if (currentSong?.audioSrc) toast('This audio file could not be loaded.');
    });

    searchInput.addEventListener('focus', () => {
        $('#searchBox').classList.add('focused');
        if (currentView !== 'search') setView('search');
    });
    searchInput.addEventListener('input', () => {
        if (currentView !== 'search') setView('search');
        else renderSearch(searchInput.value.trim());
        $('#clearSearch').hidden = !searchInput.value;
    });
    $('#clearSearch').addEventListener('click', () => {
        searchInput.value = '';
        $('#clearSearch').hidden = true;
        renderSearch('');
        searchInput.focus();
    });
    searchInput.addEventListener('blur', () => $('#searchBox').classList.remove('focused'));

    document.querySelectorAll('.filter-chip').forEach(button => button.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.toggle('selected', chip === button));
        currentFilter = button.dataset.filter;
        if (currentFilter === 'music') {
            document.querySelectorAll('.content-section').forEach(sectionEl => {
                const title = $('.section-heading h2', sectionEl)?.textContent.toLowerCase() || '';
                sectionEl.hidden = title.includes('mood') || title.includes('curated') || title.includes('made for you');
            });
        } else applyFilter();
    }));

    $('#backButton').addEventListener('click', () => {
        if (historyPosition > 0) {
            historyPosition--;
            setView(history[historyPosition], { keepHistory: true });
        }
    });
    $('#forwardButton').addEventListener('click', () => {
        if (historyPosition < history.length - 1) {
            historyPosition++;
            setView(history[historyPosition], { keepHistory: true });
        }
    });

    $('#queueButton').addEventListener('click', () => {
        $('#queueDrawer').hidden = false;
        renderQueue();
    });
    $('#closeQueue').addEventListener('click', () => $('#queueDrawer').hidden = true);
    $('#clearQueue').addEventListener('click', () => {
        upcomingQueue = [];
        renderQueue();
        toast('Upcoming queue cleared.');
    });

    $('#profileButton').addEventListener('click', () => {
        const menu = $('#profileMenu');
        menu.hidden = !menu.hidden;
    });
    $('#profileMenu').addEventListener('click', event => {
        const action = event.target.closest('[data-profile-action]')?.dataset.profileAction;
        if (!action) return;
        $('#profileMenu').hidden = true;
        const messages = {
            account: 'You’re listening in your local Orbit library.',
            settings: 'Playback volume and your library are saved on this device.',
            about: 'Orbit is a personal music player built with the audio supplied in this project.'
        };
        toast(messages[action]);
    });
    $('#premiumButton').addEventListener('click', () => toast('You’re exploring Orbit’s full library experience.'));

    $('#dialogForm').addEventListener('submit', event => {
        event.preventDefault();
        if (dialog.dataset.mode !== 'create') {
            dialog.close();
            return;
        }
        const name = $('#playlistName').value.trim();
        if (!name) {
            $('#playlistName').focus();
            toast('Give your playlist a name first.');
            return;
        }
        userPlaylists.push({ id: `playlist-${Date.now()}`, name, description: 'Created by you', songIds: [] });
        save(storageKeys.playlists, userPlaylists);
        renderPlaylistNavigation();
        dialog.close();
        setView(`playlist:${userPlaylists[userPlaylists.length - 1].id}`);
        toast('Playlist created.');
    });

    document.addEventListener('click', event => {
        if (event.target.closest('#createPlaylistTile')) createPlaylistDialog();
        if (!event.target.closest('.top-actions')) $('#profileMenu').hidden = true;
    });

    document.addEventListener('keydown', event => {
        const editable = event.target.matches('input, textarea, select, [contenteditable="true"]');
        if (editable) return;
        if (event.code === 'Space') {
            event.preventDefault();
            togglePlayback();
        } else if (event.key === 'ArrowRight' && audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        else if (event.key === 'ArrowLeft' && audio.duration) audio.currentTime = Math.max(0, audio.currentTime - 5);
        else if (event.key.toLowerCase() === 'n') playNext();
        else if (event.key.toLowerCase() === 'p') playPrevious();
        else if (event.key.toLowerCase() === 'm') $('#muteButton').click();
    });

    renderPlaylistNavigation();
    updateHistoryButtons();
    renderHome();
    renderQueue();
    updateVolumeIcon();
})();
